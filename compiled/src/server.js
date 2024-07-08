"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = void 0;
/**
 * Module dependencies.
 */
const redisConnectionHandler_1 = require("./core/caching/redisConnectionHandler");
const express_1 = __importDefault(require("express"));
const monitors_1 = require("./core/monitors");
const prisma_1 = require("./core/prisma");
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const mw_response_1 = require("./core/middleware/mw-response");
const helmet_1 = __importDefault(require("helmet"));
const ctrl_connection_1 = require("./controllers/event/ctrl-connection");
const requestResponseLogger_1 = __importDefault(require("./core/utils/logger/requestResponseLogger"));
const path_1 = __importDefault(require("path"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const readline_1 = __importDefault(require("readline"));
const serverLogger_1 = require("./core/utils/logger/serverLogger");
const index_1 = __importDefault(require("./routes/index"));
const toobusy_js_1 = __importDefault(require("toobusy-js"));
const errorHandler_1 = require("./core/utils/errors/errorHandler");
const errorMiddleware_1 = require("./core/utils/errors/errorMiddleware");
/**
 * Start the server
 * @return {Application} Express application instance
 */
function startServer() {
    try {
        const port = process.env.PORT || 3001;
        /**
         * Rate Limiter Configuration
         */
        const limiter = (0, express_rate_limit_1.default)({
            windowMs: 1000,
            limit: 20,
            message: "Rate Limit Reached: You can only make 1000 requests",
            validate: {
                xForwardedForHeader: false,
                default: true,
            },
        });
        // Initialize express application
        const server = (0, express_1.default)();
        /**
         * Initialize Pre Middlewares
         */
        server.use((0, cookie_parser_1.default)());
        server.use(express_1.default.json());
        server.use(express_1.default.urlencoded({ extended: true }));
        server.use(mw_response_1.extendResponseJSON);
        server.use((0, helmet_1.default)());
        server.use(helmet_1.default.noSniff());
        server.use(helmet_1.default.xssFilter());
        server.use(helmet_1.default.frameguard());
        server.use(requestResponseLogger_1.default);
        server.use((0, compression_1.default)());
        server.use(limiter);
        server.use((0, cors_1.default)());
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
                if ((0, toobusy_js_1.default)())
                    throw new errorHandler_1.ServerError("Network Overload, please wait a few minutes since the server is experiencing a high volume of requests.", errorHandler_1.ErrorCodes.SERVICE_UNAVAILABLE);
                else
                    next();
            }
            catch (error) {
                (0, errorHandler_1.handleError)({ err: error, metadata: { ip: req.ip, url: req.url }, isFatal: true });
                next(error); // Pass the error to the error-handling middleware
            }
        });
        server.use("/docs", express_1.default.static(path_1.default.join(__dirname, "./docs")));
        /**
         * Initiate Routers
         **/
        (0, index_1.default)(server);
        /**
         * Initialize Post Middlewares
         * Error Handler
         * ? -- Must be initialized after Routers for Next Function
         */
        server.use(errorMiddleware_1.errorHandlerMiddleware);
        /**
         * Database Initialization
         **/
        (0, prisma_1.initiatePrismaConnectors)()
            .then(async ({ mongo, postgres }) => {
            if (mongo && postgres) {
                if (!redisConnectionHandler_1.redisPool)
                    throw new errorHandler_1.ServerError("Invalid Setup, No Redis Pool Connection.", errorHandler_1.ErrorCodes.REDIS_NOT_CONFIGURED);
                await redisConnectionHandler_1.redisPool.ready();
                (0, ctrl_connection_1.initiateWebsocketServer)(server);
                serverLogger_1.serverLogger.trace("Database Connectors Instantiated and Connected");
            }
            else {
                throw new errorHandler_1.ServerError("Database Connectors Unable to Instantiate", errorHandler_1.ErrorCodes.PRISMA_NOT_CONFIGURED);
            }
        })
            .catch((err) => {
            (0, errorHandler_1.handleError)({ err, isFatal: true });
        });
        /**
         * Server Monitoring
         */
        (0, monitors_1.handleMonitors)(server);
        /**
         * Listen on Port
         */
        server.listen(port, () => serverLogger_1.serverLogger.trace(`Worker Process started on Port: ${port} || PID: ${process.pid}`));
        /**
         * Global Error Handlers
         */
        process.on('unhandledRejection', (reason, promise) => {
            serverLogger_1.serverLogger.fatal(`Unhandled Rejection at: ${reason}`, { operation: 'UNHANDLED_REJECTION', promise, reason });
            // Optionally exit the process if the rejection is fatal
            process.exit(1);
        });
        process.on('uncaughtException', (error) => {
            serverLogger_1.serverLogger.fatal(`Uncaught Exception: ${error.message}`, { operation: 'UNHANDLED_EXCEPTIONS', error });
            // Optionally exit the process if the exception is fatal
            process.exit(1);
        });
        /**
         * Exit Handlers
         */
        process.on("beforeExit", async (signal) => {
            serverLogger_1.serverLogger.fatal(`Worked PID: ${process.pid}, before exited on signal: ${signal}`);
        });
        process.on("exit", (signal) => {
            (0, redisConnectionHandler_1.drainRedisPool)();
            prisma_1.mongo.$disconnect();
            prisma_1.postgres.$disconnect();
            serverLogger_1.serverLogger.fatal(`Worked PID: ${process.pid}, exited on signal: ${signal}`);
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
        process.setMaxListeners(100);
        global.server = server;
        return server;
    }
    catch (err) {
        (0, errorHandler_1.handleError)({ err, isFatal: true });
        process.exit();
    }
}
exports.startServer = startServer;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3NlcnZlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQUViOztHQUVHO0FBQ0gsa0ZBQWtGO0FBQ2xGLHNEQUErQztBQUMvQyw4Q0FBaUQ7QUFDakQsMENBQTBFO0FBQzFFLDhEQUFzQztBQUN0QyxrRUFBeUM7QUFDekMsZ0RBQXdCO0FBQ3hCLCtEQUFtRTtBQUNuRSxvREFBNEI7QUFDNUIseUVBQThFO0FBQzlFLHNHQUErRTtBQUMvRSxnREFBd0I7QUFDeEIsNEVBQTJDO0FBQzNDLHdEQUFnQztBQUNoQyxtRUFBZ0U7QUFDaEUsMkRBQXVDO0FBQ3ZDLDREQUFpQztBQUNqQyxtRUFBd0Y7QUFDeEYseUVBQTZFO0FBRTdFOzs7R0FHRztBQUNILFNBQWdCLFdBQVc7SUFDMUIsSUFBSSxDQUFDO1FBQ0osTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxJQUFJLElBQUksSUFBSSxDQUFDO1FBRXRDOztXQUVHO1FBQ0gsTUFBTSxPQUFPLEdBQUcsSUFBQSw0QkFBUyxFQUFDO1lBQ3pCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsS0FBSyxFQUFFLEVBQUU7WUFDVCxPQUFPLEVBQUUscURBQXFEO1lBQzlELFFBQVEsRUFBRTtnQkFDVCxtQkFBbUIsRUFBRSxLQUFLO2dCQUMxQixPQUFPLEVBQUUsSUFBSTthQUNiO1NBQ0QsQ0FBQyxDQUFDO1FBRUgsaUNBQWlDO1FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsaUJBQU8sR0FBRSxDQUFDO1FBRXpCOztXQUVHO1FBQ0gsTUFBTSxDQUFDLEdBQUcsQ0FBQyxJQUFBLHVCQUFZLEdBQUUsQ0FBQyxDQUFDO1FBQzNCLE1BQU0sQ0FBQyxHQUFHLENBQUMsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1FBQzNCLE1BQU0sQ0FBQyxHQUFHLENBQUMsaUJBQU8sQ0FBQyxVQUFVLENBQUMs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