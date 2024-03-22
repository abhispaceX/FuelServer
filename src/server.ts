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
import bodyParser from "body-parser";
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
import toobusy from "toobusy-js";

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
			itemType?: srvcItemTypeReadByIdType;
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
		message: 'Rate Limit Reached: You can only make 1000 requests',
		validate: {
			xForwardedForHeader: false,
			default: true,
		}
	});

	// Initialize express application
	const server = express();
	/**
	 * Middlewares
	 */
	server.use(express.static(path.join(__dirname, "../logs")));
	server.use(compression());
	server.use(cookieParser());
	server.use(cors());
	server.use(limiter);
	server.use(express.json());
	server.use(bodyParser.json());
	server.use(bodyParser.urlencoded({ extended: true }));
	server.use(extendResponseJSON);
	server.use(logRequestsAndResponse);
	server.use(helmet());
	server.use(helmet.noSniff());
	server.use(helmet.xssFilter());
	server.use(helmet.frameguard());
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
