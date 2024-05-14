"use strict";

/**
 * Module dependencies.
 */

import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "./data/prisma/generated/postgresClient";
import { drainRedisPool, redisPool } from "./data/caching/redisConnectionHandler";
import express, { Application } from "express";
import { handleMonitors, logServerHealth } from "./monitors";
import { initiatePrismaConnectors, mongo, postgres } from "./data/prisma";
import {
	srvcAccountReadByIdType,
	srvcActionReadByIdType,
	srvcCommunicationPolicyReadByIdType,
	srvcDeviceReadByIdType,
	srvcItemReadByIdType,
	srvcItemTypeReadByIdType,
	srvcMessagingPolicyReadByIdType,
	srvcOrganizationReadByIdType,
	srvcParameterReadByIdType,
	srvcProjectReadByIdType,
	srvcVendorReadByIdType,
} from "./data/services";

import AWS from "aws-sdk";
import cluster from "cluster";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import { extendResponseJSON } from "./middleware/communication/mw-response";
import helmet from "helmet";
import { initiateWebsocketServer } from "./controllers/event/ctrl-connection";
import logRequestsAndResponse from "./middleware/logger/requestResponseLogger";
import path from "path";
import rateLimit from "express-rate-limit";
import readline from "readline";
import { serverLogger } from "./middleware/logger/serverLogger";
import setRoutes from "./routes/index";
import { srvcGatewayReadByIdType } from "./data/services/srvc-gateway";
import toobusy from "toobusy-js";
import { v4 as uuidv4 } from "uuid";
import { srvcActionTemplateReadByIdType } from "./data/services/srvc-actionTemplate";
import { srvcActionTemplateParameterReadByIdType } from "./data/services/srvc-actionTemplateParameter";

dotenv.config();
declare global {
	var wssDict: Record<string, any>;
	var webSocketClients: any[];
	var server: any;
	namespace Express {
		interface Request {
			isCached?: Boolean;
			account?: srvcAccountReadByIdType;
			vendor?: srvcVendorReadByIdType;
			organization?: srvcOrganizationReadByIdType & { VendorIds: string[]; AccountIds: string[]; ProjectIds: string[] };
			device?: srvcDeviceReadByIdType;
			item?: srvcItemReadByIdType;
			actionTemplate?: srvcActionTemplateReadByIdType;
			actionTemplateParameter?: srvcActionTemplateParameterReadByIdType;
			itemType?: srvcItemTypeReadByIdType;
			gateway?: srvcGatewayReadByIdType;
			parameter?: srvcParameterReadByIdType;
			project?: srvcProjectReadByIdType;
			auth?: ApplicationAccessContext & {
				FUS: AccessContext;
				Account: Account & { Organization: Organization; Role: Role; Projects: Project[] };
			};
			action?: srvcActionReadByIdType;
			communicationPolicy?: srvcCommunicationPolicyReadByIdType;
			messagingPolicy?: srvcMessagingPolicyReadByIdType;
			sessionConfig?: any;
		}
	}
}

export function generateMessageId(workerId: any) {
	const timestamp = Date.now(); // Current timestamp in milliseconds
	const uuid = uuidv4(); // Generate a UUID
	return `${workerId}-${timestamp}-${uuid}`;
}

export async function sendAndAwaitForResponseFromAllProcesses(message: any) {
	serverLogger.error(`The cluster is ${cluster.isPrimary ? "Primary" : "Worker"}.`);
	if (cluster.isWorker) {
		// Wait for responses from all workers
		const responsePromises = new Promise((resolve, reject) => {
			let timeout: Record<string, any> = {
				value: undefined,
			};
			let msgId: Record<string, any> = {
				value: generateMessageId(cluster.worker!.id),
			};
			const messageHandler = (response: any) => {
				if (response.topic === "response" && response.id === msgId.value) {
					clearTimeout(timeout.value);
					process!.off("message", messageHandler);
					resolve(response);
				}
			};
			timeout.value = setTimeout(() => {
				process!.off("message", messageHandler);
				reject({
					reason: "No response was received!",
				});
			}, 65000);
			process!.on("message", messageHandler);
			cluster.worker!.send({
				senderPID: process.pid,
				topic: "websocket",
				type: "request",
				payload: message,
				id: msgId.value,
			});
			serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
		});

		return await responsePromises;
	} else {
		throw new Error("Is not a primary cluster!");
	}
}

export async function sendAndAwaitForResponseFromSingleProcess(message: any, receiverPID: any) {
	if (cluster.isWorker) {
		// Wait for responses from all workers
		const responsePromises = new Promise((resolve, reject) => {
			let timeout: Record<string, any> = {
				value: undefined,
			};
			let msgId: Record<string, any> = {
				value: generateMessageId(cluster.worker!.id),
			};
			const messageHandler = (response: any) => {
				if (response.topic === "response" && response.id === msgId.value) {
					clearTimeout(timeout.value);
					process!.off("message", messageHandler);
					resolve(response);
				}
			};
			timeout.value = setTimeout(() => {
				process!.off("message", messageHandler);
				reject({
					reason: "No response was received!",
				});
			}, 65000);
			process!.on("message", messageHandler);
			cluster.worker!.send({
				senderPID: process.pid,
				receiverPID: receiverPID,
				topic: "websocket",
				type: "request",
				payload: message,
				id: msgId.value,
			});
			serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
		});

		return await responsePromises;
	} else {
		serverLogger.error("Is not a primary cluster!");
		throw new Error("Is not a primary cluster!");
	}
}

/**
 * Start the server
 * @return {Application} Express application instance
 */
export function startServer(): Application {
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
	 * Middlewares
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
		if (toobusy()) {
			res.status(503).send("Network Overload, please wait a few minutes since the server is experiencing a high volume of requests.");
		} else {
			next();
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
	 * Database Initialization
	 **/
	initiatePrismaConnectors()
		.then(async ({ mongo, postgres }) => {
			if (mongo && postgres) {
				if (!redisPool) throw new Error("Invalid Setup, No Redis Pool Connection.");
				await redisPool.ready();
				initiateWebsocketServer(server);
				serverLogger.info("Database Connectors Instantiated and Connected");
			} else {
				throw new Error("Database Connectors Unable to Instantiate");
			}
		})
		.catch((err) => {
			serverLogger.error(err);
		});

	/**
	 * Server Monitoring
	 */
	handleMonitors(server);
	setInterval(logServerHealth, 60000);

	/**
	 * Listen on Port
	 */

	server.listen(port, () => serverLogger.info(`Worker Process started on Port: ${port} || PID: ${process.pid}`));

	/**
	 * Exit Handlers
	 */

	process.on("beforeExit", async (signal) => {
		serverLogger.error(`Worked PID: ${process.pid}, before exited on signal: ${signal}`);
	});
	process.on("exit", (signal) => {
		drainRedisPool();
		mongo.$disconnect();
		postgres.$disconnect();
		serverLogger.error(`Worked PID: ${process.pid}, exited on signal: ${signal}`);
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

	process.on("uncaughtException", (err) => {
		serverLogger.error(err);
		process.exit();
		// Cleanup logic can be placed here
	});

	process.setMaxListeners(100);
	global.server = server;
	return server;
}
