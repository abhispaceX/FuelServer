"use strict";

/**
 * Module dependencies.
 */

import { drainRedisPool, redisPool } from "./data/caching/redisConnectionHandler";
import express, { Application } from "express";
import { handleMonitors } from "./monitors";
import { initiatePrismaConnectors, mongo, postgres } from "./data/prisma";

import AWS from "aws-sdk";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import { extendResponseJSON } from "./middleware/communication/mw-response";
import helmet from "helmet";
import { initiateWebsocketServer } from "./controllers/event/ctrl-connection";
import logRequestsAndResponse from "./middleware/logger/requestResponseLogger";
import path from "path";
import rateLimit from "express-rate-limit";
import readline from "readline";
import { serverLogger } from "./middleware/logger/serverLogger";
import setRoutes from "./routes/index";
import toobusy from "toobusy-js";
import { ErrorCodes, ServerError, handleError } from "./middleware/errors/errorHandler";
import { errorHandlerMiddleware } from "./middleware/errors/errorMiddleware";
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

		server.use(express.static(path.join(__dirname, "../logs")));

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
				if (toobusy()) throw new ServerError("Network Overload, please wait a few minutes since the server is experiencing a high volume of requests.", ErrorCodes.SERVICE_UNAVAILABLE);
				else next();
			}
			catch (error) {
				handleError({ err: error, metadata: { ip: req.ip, url: req.url }, isFatal: true });
				next(error); // Pass the error to the error-handling middleware
			}
		});

		server.use("/docs", express.static(path.join(__dirname, "./docs")));
		/**
		 *  Configure AWS SDK using environment variables if production mode.
		 * */
		if (process.env.NODE_ENV === "production") {
			AWS.config.update({
				accessKeyId: process.env.AWS_ACCESS_KEY_ID,
				secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
				region: process.env.AWS_DEFAULT_REGION,
			});
		}

		/**
		 * Initiate Routers
		 **/
		setRoutes(server);

		/**
		 * Initialize Post Middlewares
		 * Error Handler
		 * ? -- Must be initialized after Routers for Next Function
		 */
		server.use(errorHandlerMiddleware)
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
					throw new ServerError("Database Connectors Unable to Instantiate", ErrorCodes.PRISMA_NOT_CONFIGURED,);
				}
			})
			.catch((err) => {
				handleError({ err, isFatal: true })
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
		process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
			serverLogger.fatal('Unhandled Rejection at:', { operation: 'UNHANDLED_REJECTION', promise, reason });
			// Optionally exit the process if the rejection is fatal
			process.exit(1);
		});

		process.on('uncaughtException', (error: Error) => {
			serverLogger.fatal('Uncaught Exception:', { operation: 'UNHANDLED_EXCEPTIONS', error });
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
		return server;
	}
	catch (err) {
		handleError({ err, isFatal: true })
		process.exit();
	}
}
