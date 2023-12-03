"use strict";

/**
 * Module dependencies.
 */

import * as ocpp from "./controllers/ocpp/index";
import * as websocket from "./controllers/websockets/index";

import express, { Application, NextFunction, Request, Response } from "express";
import { handleMonitors, logServerHealth } from "./monitors";
import { mongo, postgres } from "./data/prisma";

import { WebSocket } from "ws";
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

/**
 * Start the server
 * @return {Application} Express application instance
 */
export function startServer(): Application {
	const port = process.env.PORT || 3001;
	const ocppPort: number = parseFloat(process.env.OCPPPORT || "3080");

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
	 * OCPP Server Initialization
	 **/
	let socketServer = server.listen(ocppPort | 3080, () => {
		serverLogger.info(`Socket Server started on port ${ocppPort}`);
	});

	socketServer.on("upgrade", function upgrade(request: Request, socket: any, head: Buffer) {
		try {
			let pathname = request.url.replace(/\/$/, '');
			serverLogger.info(pathname + " is trying to connect to the server.");
			//wsrateLimit(socket) //!Needs to be Reviewed before Production
			if (Object.keys(websocket.wssDict).includes(pathname)) {
				websocket.wssDict[pathname].handleUpgrade(request, socket, head, function done(ws: WebSocket) {
					if (websocket.wssDict[pathname].clients.size > 2) {
						serverLogger.info(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.send(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.close();
					} else {
						websocket.wssDict[pathname].emit("connection", ws, request);
					}
				});
			} else if (Object.keys(ocpp.wssOcppDict).includes(pathname)){
				ocpp.wssOcppDict[pathname].handleUpgrade(request, socket, head, function done(ws: WebSocket) {
					if (ocpp.wssOcppDict[pathname].clients.size > 2) {
						serverLogger.info(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.send(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.close();
					} else {
						ocpp.wssOcppDict[pathname].emit("connection", ws, request);
					}
				});
			}
			else {
				socket.destroy();
				serverLogger.info(pathname + " connection is not valid or unauthorized, socket connection destroyed.");
			}
		} catch (err) {
			serverLogger.error(err);
		}
	});

	/**
	 * Database Initialization
	 **/
	if (mongo && postgres) {
		// ocpp.initiateOCPPServers();
		websocket.initiateWEBSOCKETServers();
		ocpp.initiateOCPPServers();
		serverLogger.info("Database Connectors Instantiated and Connected");
	} else {
		serverLogger.error("Database Connectors Could not be Instantiated");
	}

	/**
	 * Server Monitoring
	 */
	handleMonitors(server);
	setInterval(logServerHealth, 60000);

	/**
	 * Exit Handlers
	 */
	process.on("exit", (signal) => {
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
