"use strict";

/**
 * Module dependencies.
 */
import { config } from "@/core/boot/configValidator";
import express, { Application } from "express";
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
import { gracefulShutdownQueueWorkers, initializeQueueSystem, serverAdapter } from "./core/queue/queueHandler";
import { actionWorkers, actionSequenceWorkers } from "@/core/queue/queueHandler";
import { drainRedisPool, initializeRedisPool } from "./core/caching/redisConnectionHandler";
import { configureLoadMonitoring, loadMonitoringMiddleware } from "./core/monitors/loadMonitor";
import useragent from "express-useragent";
import moment from "moment-timezone";
import acceptLanguage from "accept-language";
/**
 * Start the server
 * @return {Application} Express application instance
 */
import { initializePreliminaryDBChecks } from "@/core/boot/preflight";
import { mqttListener } from "@/core/controllers/mqtt/mqtt-listener";
export function startServer(): Application {
	try {
		const port = config.PORT || 3001;

		/**
		 * Rate Limiter Configuration
		 */
		// Lenient configuration
		const limiter = config.NODE_ENV === "production"
			? rateLimit({
				windowMs: config.SERVER.RATE_LIMIT_WINDOW_MS, // 15 minutes
				limit: config.SERVER.RATE_LIMIT, // Limit each IP to 100 requests per windowMs
				message: "Too many requests, please try again later.",
				standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
				legacyHeaders: false, // Disable the `X-RateLimit-*` headers
				handler: (req, res, next, options) => {
					serverLogger.warn(`Rate limit exceeded for IP ${req.ip}`, { operation: "RATE_LIMIT", indexPrefix: "SYSTEM" });
					res.status(options.statusCode).send(options.message);
				},
			})
			: undefined;

		// Initialize express application
		const server = express();

		server.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);

		configureLoadMonitoring();
		/**
		 * Initialize Pre Middlewares
		 */
		server.use(cookieParser());
		server.use(express.json());
		server.use(express.urlencoded({ extended: true }));
		server.use(extendResponseJSON);

		// Define allowed origins dynamically from config
		const corsOriginConfig = config.SERVER.CORS_ORIGIN;
		const allowedOrigins = corsOriginConfig
			? corsOriginConfig.split(",").map(origin => origin.trim())
			: config.NODE_ENV === "production"
				? [] // No origins allowed in production if not configured
				: ["*"]; // Allow all in development if not configured

		// CORS methods from config or defaults
		const corsMethods = config.SERVER.CORS_METHODS
			? config.SERVER.CORS_METHODS.split(",").map(method => method.trim())
			: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"];

		// CORS allowed headers from config or defaults
		const corsAllowedHeaders = config.SERVER.CORS_ALLOWED_HEADERS
			? config.SERVER.CORS_ALLOWED_HEADERS.split(",").map(header => header.trim())
			: [
				"Content-Type",
				"Accept",
				"Accept-Language",
				"Authorization",
				"X-XSRF-TOKEN",
				"X-APPLICATION-CODE",
				"X-CLIENT-ID",
				"X-ACCESS_KEY",
				"X-TIMEZONE",
				"X-Frame-Options",
			];

		// CORS configuration
		const corsOptions = {
			origin: function (origin, callback) {
				// If no origin (same-origin requests) or origin is in allowed list
				if (!origin || allowedOrigins.includes("*") || allowedOrigins.indexOf(origin) !== -1) {
					callback(null, true);
				} else {
					callback(new Error("Not allowed by CORS"));
				}
			},
			credentials: config.SERVER.CORS_CREDENTIALS,
			methods: corsMethods,
			allowedHeaders: corsAllowedHeaders,
			maxAge: config.SERVER.CORS_MAX_AGE,
		};

		server.use(cors(corsOptions));

		server.use(
			helmet({
				crossOriginResourcePolicy: { policy: "cross-origin" },
				contentSecurityPolicy: config.NODE_ENV === "production" ? {
					directives: {
						defaultSrc: ["'self'"],
						frameAncestors: ["'self'"],
						frameSrc: ["'self'"],
						connectSrc: ["'self'"],
						imgSrc: ["'self'", 'data:', 'blob:'],
						scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
						styleSrc: ["'self'", "'unsafe-inline'"],
					}
				} : false,
				frameguard: false
			})
		);
		server.use(helmet.noSniff());
		server.use(helmet.xssFilter());
		//server.use(helmet.frameguard());
		server.use(logRequestsAndResponse);
		server.use(compression());
		if (limiter) server.use(limiter);

		acceptLanguage.languages(["en"]); // Add or remove languages as needed
		server.use(loadMonitoringMiddleware);
		server.use("/routines/manager", serverAdapter.getRouter());
		server.use(useragent.express());
		server.use((req, res, next) => {
			const clientInfo: any = {};

			// Request-specific information
			clientInfo.method = req.method;
			clientInfo.url = req.originalUrl || req.url;
			clientInfo.endpoint = req.path;
			clientInfo.query = req.query;
			clientInfo.headers = req.headers;

			// IP Address
			clientInfo.ipAddress = req.ip;

			// User Agent information
			if (req.useragent) {
				clientInfo.browser = req.useragent.browser;
				clientInfo.version = req.useragent.version;
				clientInfo.os = req.useragent.os;
				clientInfo.platform = req.useragent.platform;
				clientInfo.isMobile = req.useragent.isMobile;
			}

			// Language Preferences
			clientInfo.language = acceptLanguage.get(req.headers["accept-language"] as string) || "en";

			// Referrer
			clientInfo.referrer = req.headers.referer || req.headers.referrer;

			// Do Not Track
			clientInfo.doNotTrack = req.headers.dnt === "1";

			// Time Zone (if sent from client)
			const timezone = req.header("X-Timezone");
			if (timezone && moment.tz.zone(timezone)) {
				clientInfo.timezone = timezone;
			} else {
				clientInfo.timezone = "UTC"; // Default to UTC if no valid timezone provided
			}

			// Attach to request object
			req.clientInfo = clientInfo;
			// Log the request with more context
			serverLogger.trace(`Incoming ${req.method} request to ${req.path}`, {
				operation: "RUM",
				indexPrefix: "SYSTEM",
				ref: {
					timestamp: new Date().toISOString(),
					method: req.method,
					path: req.path,
					query: req.query,
					body: req.method !== "GET" ? req.body : undefined, // Optional: log request body for non-GET requests
				},
				context: clientInfo,
			});
			res.on("finish", () => {
				serverLogger.trace(`Outgoing ${req.method} response for ${req.path} to ${req.ip}`, {
					operation: "RUM",
					indexPrefix: "SYSTEM",
					ref: {
						timestamp: new Date().toISOString(),
						statusCode: res.statusCode,
						contentLength: res.get("Content-Length"),
						contentType: res.get("Content-Type"),
						cacheHit: res.get("X-Cache") || false,
						correlationId: req.headers["x-correlation-id"],
						userAgent: req.useragent?.source,
						route: {
							path: req.route?.path,
							baseUrl: req.baseUrl,
							originalUrl: req.originalUrl,
						},
					},
				});
			});
			next();
		});
		// Auto-scaling trigger monitoring
		setInterval(() => {
			const currentLag = toobusy.lag();
			const maxLag = toobusy.maxLag();

			if (currentLag > (maxLag * config.SERVER.SCALE_ALERT_LAG_THRESHOLD)) { // If using 80% of max lag
				serverLogger.warn('High load sustained - consider scaling', {
					ref: {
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
		}, config.SERVER.SCALE_ALERT_INTERVAL); // Check every 5 minutes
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
			.then(async ({ postgres, postgresCache }) => {
				if (postgres && postgresCache) {
					await initializeRedisPool()
					await initiateWebsocketServer(server);
					await initializeQueueSystem().then(async () => {
						serverLogger.trace("Queue System Instantiated and Connected", { operation: "QUEUE", indexPrefix: "SYSTEM" });
					}).catch(err => {
						serverLogger.error(`Failed to initialize queue system: ${err?.message}`, {
							operation: "QUEUE",
							indexPrefix: "SYSTEM",
							...(err?.message ? { errorMessage: err.message } : { error: err }),
						});
						// Continue server startup even if queue initialization fails
						// The queue functions will throw appropriate errors when used
					});
					serverLogger.trace("Database Connectors Instantiated and Connected", {
						operation: "CONNECT",
						indexPrefix: "SYSTEM",
					});

					// Preliminary checks (extensible)
					await initializePreliminaryDBChecks();

					// Start MQTT Listener — replaces HTTP webhook rules
					await mqttListener.init();
				} else {
					throw new ServerError("Database Connectors Unable to Instantiate", ErrorCodes.PRISMA_NOT_CONFIGURED);
				}
			})
			.catch((err) => {
				handleError({ err, isFatal: true });
			});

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

			try {
				await Promise.all([
					gracefulShutdownQueueWorkers(),
					drainRedisPool(),
					postgres.$disconnect(),
					mqttListener.disconnect(),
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
				gracefulShutdown(`Worker ${process.pid} Shutting down...`);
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
