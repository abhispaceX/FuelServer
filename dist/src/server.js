"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = void 0;
/**
 * Module dependencies.
 */
const express_1 = __importDefault(require("express"));
const monitors_1 = require("./monitors");
const prisma_1 = require("./data/prisma");
const body_parser_1 = __importDefault(require("body-parser"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const mw_response_1 = require("./middleware/communication/mw-response");
const requestResponseLogger_1 = __importDefault(require("./middleware/logger/requestResponseLogger"));
const path_1 = __importDefault(require("path"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const readline_1 = __importDefault(require("readline"));
const serverLogger_1 = require("./middleware/logger/serverLogger");
const index_1 = __importDefault(require("./routes/index"));
dotenv_1.default.config();
/**
 * Start the server
 * @return {Application} Express application instance
 */
function startServer() {
    const port = process.env.PORT || 3001;
    const ocppPort = process.env.OCPPPORT || 3080;
    /**
     * Rate Limiter Configuration
     */
    const limiter = (0, express_rate_limit_1.default)({
        windowMs: 15 * 60 * 1000,
        max: 1000,
    });
    // Initialize express application
    const server = (0, express_1.default)();
    server.listen(port, () => serverLogger_1.serverLogger.info(`Worker Process started on Port: ${port} || PID: ${process.pid}`));
    /**
     * Middlewares
     */
    server.use(express_1.default.static(path_1.default.join(__dirname, "../logs")));
    server.use((0, compression_1.default)());
    server.use((0, cookie_parser_1.default)());
    server.use((0, cors_1.default)());
    server.use(limiter);
    server.use(express_1.default.json());
    server.use(body_parser_1.default.json());
    server.use(body_parser_1.default.urlencoded({ extended: true }));
    server.use(mw_response_1.extendResponseJSON);
    server.use(requestResponseLogger_1.default);
    /**
     * CORS Configuration
     */
    server.use((req, res, next) => {
        res.header("Access-Control-Allow-Origin", "*");
        res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
        res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
        next();
    });
    //Initiate Routers
    (0, index_1.default)(server);
    //Database Initialization
    if (prisma_1.mongo && prisma_1.postgres) {
        serverLogger_1.serverLogger.info("Database Connectors Instantiated and Connected");
    }
    else {
        serverLogger_1.serverLogger.error("Database Connectors Could not be Instantiated");
    }
    // OCPP Server Initialization
    // let socketServer = server.listen(ocppPort | 3080, () => {
    // 	serverLogger.info(`Socket Server started on port ${ocppPort}`);
    // });
    // socketServer.on(
    // 	"upgrade",
    // 	function upgrade(request: Request, socket: any, head: Buffer) {
    // 		let url = new URL(request.url);
    // 		let pathname = url.pathname;
    // 		let pathnames = Object.keys(ocpp.wssDict);
    // 		serverLogger.info(pathname + " is trying to connect to the server.");
    // 		//wsrateLimit(socket) //!Needs to be Reviewed before Production
    // 		if (pathnames.includes(pathname)) {
    // 			ocpp.wssDict[pathname].handleUpgrade(
    // 				request,
    // 				socket,
    // 				head,
    // 				function done(ws) {
    // 					if (ocpp.wssDict[pathname].clients.size > 2) {
    // 						serverLogger.info(
    // 							pathname +
    // 								" connection is not unauthorized, multiple logger connections tried to be established."
    // 						);
    // 						ws.send(
    // 							pathname +
    // 								" connection is not unauthorized, multiple logger connections tried to be established."
    // 						);
    // 						ws.close();
    // 					} else {
    // 						ocpp.wssDict[pathname].emit("connection", ws, request);
    // 					}
    // 				}
    // 			);
    // 		} else {
    // 			socket.destroy();
    // 			serverLogger.info(
    // 				pathname +
    // 					" connection is not valid or unauthorized, socket connection destroyed."
    // 			);
    // 		}
    // 	}
    // );
    // ocpp.initiateOCPPServers();
    /**
     * Server Monitoring
     */
    (0, monitors_1.handleMonitors)(server);
    setInterval(monitors_1.logServerHealth, 60000);
    /**
     * Exit Handlers
     */
    process.on("exit", (signal) => {
        serverLogger_1.serverLogger.error(`Worked PID: ${process.pid}, exited on signal: ${signal}`);
        // Cleanup logic can be placed here
    });
    if (process.platform === "win32") {
        const rl = readline_1.default.createInterface({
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
exports.startServer = startServer;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3NlcnZlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQUViOztHQUVHO0FBQ0gsc0RBQWdGO0FBQ2hGLHlDQUE2RDtBQUM3RCwwQ0FBZ0Q7QUFFaEQsOERBQXFDO0FBQ3JDLDhEQUFzQztBQUN0QyxrRUFBeUM7QUFDekMsZ0RBQXdCO0FBQ3hCLG9EQUE0QjtBQUM1Qix3RUFBMEU7QUFDMUUsc0dBQStFO0FBRS9FLGdEQUF3QjtBQUN4Qiw0RUFBMkM7QUFDM0Msd0RBQWdDO0FBQ2hDLG1FQUFnRTtBQUNoRSwyREFBdUM7QUFFdkMsZ0JBQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQjs7O0dBR0c7QUFDSCxTQUFnQixXQUFXO0lBQzFCLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztJQUN0QyxNQUFNLFFBQVEsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxJQUFJLENBQUM7SUFFOUM7O09BRUc7SUFDSCxNQUFNLE9BQU8sR0FBRyxJQUFBLDRCQUFTLEVBQUM7UUFDekIsUUFBUSxFQUFFLEVBQUUsR0FBRyxFQUFFLEdBQUcsSUFBSTtRQUN4QixHQUFHLEVBQUUsSUFBSTtLQUNULENBQUMsQ0FBQztJQUVILGlDQUFpQztJQUNqQyxNQUFNLE1BQU0sR0FBRyxJQUFBLGlCQUFPLEdBQUUsQ0FBQztJQUN6QixNQUFNLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FDeEIsMkJBQVksQ0FBQyxJQUFJLENBQUMsbUNBQW1DLElBQUksWUFBWSxPQUFPLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FDbkYsQ0FBQztJQUVGOztPQUVHO0lBQ0gsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBTyxDQUFDLE1BQU0sQ0FBQyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMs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