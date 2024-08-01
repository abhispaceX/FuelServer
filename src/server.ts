"use strict";

/**
 * Module dependencies.
 */
import { drainRedisPool, redisPool } from "./core/caching/redisConnectionHandler";
import express, { Application } from "express";
import { handleMonitors } from "./core/monitors";
import { initiatePrismaConnectors, mongo, postgres } from "./core/prisma";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import { extendResponseJSON } from "./core/middleware/mw-response";
import helmet from "helmet";
import { initiateWebsocketServer } from "./controllers/event/ctrl-connection";
import logRequestsAndResponse from "./core/utils/logger/requestResponseLogger";
import path from "path";
import rateLimit from "express-rate-limit";
import readline from "readline";
import { serverLogger } from "./core/utils/logger/serverLogger";
import setRoutes from "./routes/index";
import toobusy from "toobusy-js";
import { ErrorCodes, ServerError, handleError } from "./core/utils/errors/errorHandler";
import { errorHandlerMiddleware } from "./core/middleware/mw-errorHandler";
import { Queue, Worker } from "bullmq";
import { handleActionSequenceTrigger } from "./controllers/api/ctrl-actionSequence";
import { createBullBoard } from "@bull-board/api";
const { BullAdapter } = require("@bull-board/api/bullAdapter");
import { ExpressAdapter } from "@bull-board/express";

/**
 * Start the server
 * @return {Application} Express application instance
 */
export function startServer(): Application | any {
	try {
		const port = process.env.PORT || 3001;

		/**
		 * Rate Limiter Configuration
		 */
		const limiter = rateLimit({
			windowMs: 1000,
			limit: 20,
			message: "Rate Limit Reached: You can only make 1000 requests",
			validate: {
				xForwardedForHeader: false,
				default: true,
			},
		});

		// Initialize express application
		const server = express();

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

		/**
		 * CORS Configuration
		 */
		server.use((req, res, next) => {
			res.header("Access-Control-Allow-Origin", "*");
			res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
			res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
			next();
		});

		server.use(function (req, res, next) {
			try {
				if (toobusy())
					throw new ServerError(
						"Network Overload, please wait a few minutes since the server is experiencing a high volume of requests.",
						ErrorCodes.SERVICE_UNAVAILABLE
					);
				else next();
			} catch (error) {
				handleError({ err: error, metadata: { ip: req.ip, url: req.url }, isFatal: true });
				next(error); // Pass the error to the error-handling middleware
			}
		});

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
			.then(async ({ mongo, postgres }) => {
				if (mongo && postgres) {
					if (!redisPool) throw new ServerError("Invalid Setup, No Redis Pool Connection.", ErrorCodes.REDIS_NOT_CONFIGURED);
					await redisPool.ready();
					initiateWebsocketServer(server);
					serverLogger.trace("Database Connectors Instantiated and Connected");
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
		server.listen(port, () => serverLogger.trace(`Worker Process started on Port: ${port} || PID: ${process.pid}`));

		/**
		 * Global Error Handlers
		 */
		process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
			serverLogger.fatal(`Unhandled Rejection at: ${reason}`, { operation: "UNHANDLED_REJECTION", promise, reason });
			// Optionally exit the process if the rejection is fatal
			process.exit(1);
		});

		process.on("uncaughtException", (error: Error) => {
			serverLogger.fatal(`Uncaught Exception: ${error.message}`, { operation: "UNHANDLED_EXCEPTIONS", error });
			// Optionally exit the process if the exception is fatal
			process.exit(1);
		});

		/**
		 * Exit Handlers
		 */
		process.on("beforeExit", async (signal) => {
			serverLogger.fatal(`Worked PID: ${process.pid}, before exited on signal: ${signal}`);
		});
		process.on("exit", (signal) => {
			drainRedisPool();
			mongo.$disconnect();
			postgres.$disconnect();
			serverLogger.fatal(`Worked PID: ${process.pid}, exited on signal: ${signal}`);
			// Cleanup logic can be placed here
		});

		if (process.platform === "win32") {
			const rl = readline.createInterface({
				input: process.stdin,
				output: process.stdout,
			});

			rl.on("SIGINT", () => {
				process.emit("SIGINT");
				// Cleanup logic can be placed here
			});
		}

		process.on("SIGINT", () => {
			process.exit();
			// Cleanup logic can be placed here
		});

		process.on("SIGTERM", () => {
			process.exit();
			// Cleanup logic can be placed here
		});

		process.setMaxListeners(100);
		global.server = server;

		const scheduleQueue = new Queue("ScheduleQueue", {
			connection: {
				host: process.env.REDIS_HOST,
				port: process.env.REDIS_PORT ? +process.env.REDIS_PORT : undefined,
			},
		});

		new Worker(
			"ScheduleQueue",
			async (job) => {
				handleActionSequenceTrigger(job.data.actionSequenceId);
			},
			{
				connection: {
					host: process.env.REDIS_HOST,
					port: process.env.REDIS_PORT ? +process.env.REDIS_PORT : undefined,
				},
				concurrency: 50,
			}
		);

		// Set up bull-board
		const serverAdapter = new ExpressAdapter();
		serverAdapter.setBasePath("/admin/queues");

		createBullBoard({
			queues: [new BullAdapter(scheduleQueue)],
			serverAdapter: serverAdapter,
		});

		// Use the bull-board router
		server.use("/admin/queues", serverAdapter.getRouter());

		return server;
	} catch (err) {
		handleError({ err, isFatal: true });
		process.exit();
	}
}
