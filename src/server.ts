"use strict";

/**
 * Module dependencies.
 */
import express, { Application } from "express";
import { handleMonitors } from "./core/monitors";
import { initiatePrismaConnectors, postgres } from "./core/prisma";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import { extendResponseJSON } from "./core/middleware/mw-response";
import helmet from "helmet";
import { initiateDeviceConnections, initiateWebsocketServer } from "./core/controllers/event/ctrl-connection";
import logRequestsAndResponse from "./core/utils/logger/requestResponseLogger";
import path from "path";
import rateLimit from "express-rate-limit";
import readline from "readline";
import { serverLogger } from "./core/utils/logger/serverLogger";
import setRoutes from "./routes/index";
import toobusy from "toobusy-js";
import { ErrorCodes, ServerError, handleError } from "./core/utils/errors/errorHandler";
import { errorHandlerMiddleware } from "./core/middleware/mw-errorHandler";
import { gracefulShutdownQueueWorkers, serverAdapter } from "./core/queue/queueHandler";
import { initializeActionWorkers, actionWorkers, actionSequenceWorkers } from "@/core/queue/queueHandler";
import { drainRedisPool, initializeRedisPool } from "./core/caching/redisConnectionHandler";
import { configureLoadMonitoring, loadMonitoringMiddleware } from "./core/loadMonitor";
/**
 * Start the server
 * @return {Application} Express application instance
 */
export function startServer(): Application {
	try {
		const port = process.env.PORT || 3001;

		/**
		 * Rate Limiter Configuration
		 */
		// Lenient configuration
		const limiter = rateLimit({
			windowMs: 60 * 1000, // 1 minute
			limit: 5000, // 5000 requests per minute
			message: "Rate limit reached: Too many requests, please try again later.",
			validate: {
				xForwardedForHeader: false,
				default: true,
			},
		});

		// Initialize express application
		const server = express();
		configureLoadMonitoring();
		/**
		 * Initialize Pre Middlewares
		 */
		server.use(cookieParser());
		server.use(express.json());
		server.use(express.urlencoded({ extended: true }));
		server.use(extendResponseJSON);
		server.use(helmet());
		server.use(helmet.noSniff());
		server.use(helmet.xssFilter());
		server.use(helmet.frameguard());
		server.use(logRequestsAndResponse);
		server.use(compression());
		server.use(limiter);
		server.use(cors());
		// Add load monitoring here, after basic middleware but before routes
		server.use(loadMonitoringMiddleware);
		server.use("/routines/manager", serverAdapter.getRouter());
		/**
		 * CORS Configuration
		 */
		server.use((req, res, next) => {
			res.header("Access-Control-Allow-Origin", "*");
			res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
			res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
			next();
		});
		// Auto-scaling trigger monitoring
		setInterval(() => {
			const currentLag = toobusy.lag();
			const maxLag = toobusy.maxLag();

			if (currentLag > (maxLag * 0.8)) { // If using 80% of max lag
				serverLogger.warn('High load sustained - consider scaling', {
					metrics: {
						currentLag,
						maxLag,
						connectedDevices: global.connectedDevicesCount,
						memoryUsage: process.memoryUsage(),
						cpuUsage: process.cpuUsage()
					},
					operation: 'SCALE_ALERT',
					indexPrefix: 'SYSTEM'
				});
			}
		}, 5 * 60 * 1000); // Check every 5 minutes
		server.use("/docs", express.static(path.join(process.cwd(), "./src/docs")));

		/**
		 * Initiate Routers
		 **/
		setRoutes(server);

		/**
		 * Initialize Post Middlewares
		 * Error Handler
		 * ? -- Must be initialized after Routers for Next Function
		 */
		server.use(errorHandlerMiddleware);

		/**
		 * Database Initialization
		 **/

		initiatePrismaConnectors()
			.then(async ({ postgres }) => {
				if (postgres) {
					await initializeRedisPool()
					await initiateWebsocketServer(server);
					await initializeActionWorkers();
					serverLogger.trace("Database Connectors Instantiated and Connected", {
						operation: "CONNECT",
						indexPrefix: "SYSTEM",
					});
				} else {
					throw new ServerError("Database Connectors Unable to Instantiate", ErrorCodes.PRISMA_NOT_CONFIGURED);
				}
			})
			.catch((err) => {
				handleError({ err, isFatal: true });
			});

		/**
		 * Server Monitoring
		 */
		handleMonitors(server);

		/**
		 * Listen on Port
		 */
		server.listen(port, () => {
			serverLogger.trace(`Worker Process started on Port: ${port} || PID: ${process.pid}`, {
				operation: "LISTEN",
				indexPrefix: "SYSTEM",
			});
		});

		const gracefulShutdown = async (signal: string) => {
			let isShuttingDown = true;

			// Stop accepting new connections
			server.on("close", () => {
				serverLogger.info(`Worker ${process.pid} stopped accepting connections`, {
					indexPrefix: "SYSTEM",
					operation: "SHUTDOWN"
				});
			});

			try {
				await Promise.all([
					gracefulShutdownQueueWorkers(),
					drainRedisPool(),
					postgres.$disconnect()
				]);

				serverLogger.info(`Worker ${process.pid} cleanup completed`, {
					indexPrefix: "SYSTEM",
					operation: "SHUTDOWN"
				});

				process.exit(0);
			} catch (error) {
				serverLogger.error(`Worker ${process.pid} shutdown error: ${error}`, {
					indexPrefix: "SYSTEM",
					operation: "SHUTDOWN"
				});
				process.exit(1);
			}
		};

		// Add handler for shutdown message from primary
		process.on('message', (msg: any) => {
			if (msg.type === 'shutdown') {
				gracefulShutdown('shutdown message');
			}
		});

		/**
		 * Global Error Handlers
		 */
		process.on("unhandledRejection", async (reason: any, promise: Promise<any>) => {
			serverLogger.fatal(`Unhandled Rejection at: ${reason.message} -- ${reason.stack}`, { operation: "UNHANDLED_REJECTION", promise, reason, indexPrefix: "SYSTEM" });
			await gracefulShutdown("unhandledRejection");
			process.exit(1);
		});

		process.on("uncaughtException", async (error: Error) => {
			serverLogger.fatal(`Uncaught Exception:`, { operation: "UNHANDLED_EXCEPTIONS", error, indexPrefix: "SYSTEM" });
			await gracefulShutdown("uncaughtException");
			process.exit(1);
		});

		/**
		 * Exit Handlers
		 */
		process.on("beforeExit", async (code) => {
			await gracefulShutdown(`beforeExit with code: ${code}`);
		});

		process.on("exit", (code) => {
			console.log(`Process exited with code: ${code}`);
		});

		if (process.platform === "win32") {
			const rl = readline.createInterface({
				input: process.stdin,
				output: process.stdout,
			});

			rl.on("SIGINT", async () => {
				await gracefulShutdown("SIGINT (Windows)");
				process.exit();
			});
		}

		process.on("SIGINT", async () => {
			await gracefulShutdown("SIGINT");
			process.exit();
		});

		process.on("SIGTERM", async () => {
			await gracefulShutdown("SIGTERM");
			process.exit();
		});

		process.setMaxListeners(0);
		global.server = server;

		return server;
	} catch (err) {
		handleError({ err, isFatal: true });
		process.exit();
	}
}
