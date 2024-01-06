"use strict";

/**
 * Module dependencies.
 */

import * as ocpp from "./controllers/ocpp/index";
import * as websocket from "./controllers/websockets/index";

import { AccessPolicy, Action, ActionTemplate, CommunicationPolicy, Component, ConnectionPolicy, Device, InteractionLog, Item, ItemConfigParameter, ItemType, MessagingPolicy, Notification, Parameter } from "./data/prisma/generated/mongoClient";
import { Account, Address, ApplicationRoleContext, Document, OperatingUnit, OperatingUnitType, Organization, PricingPolicy, Project, ProjectType, Role, ServiceReport, Ticket, User, Vendor } from "./data/prisma/generated/postgresClient";
import { drainRedisPool, redisPool } from "./middleware/caching/redisConnectionHandler";
import express, { Application, NextFunction, Request, Response } from "express";
import { handleMonitors, logServerHealth } from "./monitors";
import { initiateDeviceConnections, initiateWebsocketServer } from "./controllers/event/ctr-connection";
import { initiatePrismaConnectors, mongo, postgres } from "./data/prisma";

import bodyParser from "body-parser";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import { extendResponseJSON } from "./middleware/communication/mw-response";
import logRequestsAndResponse from "./middleware/logger/requestResponseLogger";
import { logger } from "wavefuel-utils";
import path from "path";
import rateLimit from "express-rate-limit";
import readline from "readline";
import { serverLogger } from "./middleware/logger/serverLogger";
import setRoutes from "./routes/index";
import url from "url";

dotenv.config();

declare global {
	namespace Express {
		interface Request {
			isCached?: Boolean;
			account?: Account & {Organization: Organization} & {Projects: Project[]} & {Role: ApplicationRoleContext} & {User: User};
			organization?: Organization & {Accounts: Account[]} & {Projects: Project[]} & {ProjectTypes: ProjectType[]} & {Roles: Role[]} & {Vendors: Vendor[]};
			device?: Device & {AccessPolicy: AccessPolicy | null} & {Components: Component[]} & {ConnectionPolicy: ConnectionPolicy | null} & {InteractionLogs: InteractionLog[]} & {Item: Item | null} & {ActionTemplates: ActionTemplate[]};
			item?: Item & { ItemType: ItemType; CommunicationPolicy: CommunicationPolicy; Devices: Device[]; ItemConfiguration: ItemConfigParameter };
			itemType: ItemType & { Parameters?: Parameter[] } & { CommunicationPolicies: CommunicationPolicy[] } & { Items: Item[] };
			parameter: Parameter & {ItemTypes: ItemType[]} & {MessagingPolicies: MessagingPolicy[]} & {ItemConfigParameters: ItemConfigParameter[]};
			project?: Project & {Accounts: Account[]} & {Address: Address | null} & {Documents: Document[]} & {OperatingUnits: OperatingUnit[]} & {OperatingUnitTypes: OperatingUnitType[]} & {Organization: Organization | null} & {ProjectType: ProjectType | null} & {ServiceReports: ServiceReport[]} & {Tickets: Ticket[]} & {PricingPolicy: PricingPolicy | null};
			auth?: any;
			action?: Action & {Notifications: Notification[]};
			communicationPolicy?: CommunicationPolicy & {ItemType: ItemType | null} & {Messages: MessagingPolicy[]} & {ConnectionPolicies: ConnectionPolicy[]} & {Items: Item[]};
			messagingPolicy: MessagingPolicy & {CommunicationPolicy: CommunicationPolicy} & {Parameters: Parameter[]};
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
		windowMs: 15 * 60 * 1000,
		max: 1000,
	});

	// Initialize express application
	const server = express();
	server.listen(port, () => serverLogger.info(`Worker Process started on Port: ${port} || PID: ${process.pid}`));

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
	/**
	 * CORS Configuration
	 */
	server.use((req, res, next) => {
		res.header("Access-Control-Allow-Origin", "*");
		res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
		res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
		next();
	});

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
				await redisPool.ready();
				initiateWebsocketServer(server);
				initiateDeviceConnections();
				serverLogger.info("Database Connectors Instantiated and Connected");
			} else {
				serverLogger.error("Database Connectors Unable to Instantiate");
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
		process.exit();
		// Cleanup logic can be placed here
	});

	process.setMaxListeners(100);
	
	return server;
}
