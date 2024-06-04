"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = void 0;
/**
 * Module dependencies.
 */
const redisConnectionHandler_1 = require("./data/caching/redisConnectionHandler");
const express_1 = __importDefault(require("express"));
const monitors_1 = require("./monitors");
const prisma_1 = require("./data/prisma");
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const mw_response_1 = require("./middleware/communication/mw-response");
const helmet_1 = __importDefault(require("helmet"));
const ctrl_connection_1 = require("./controllers/event/ctrl-connection");
const requestResponseLogger_1 = __importDefault(require("./middleware/logger/requestResponseLogger"));
const path_1 = __importDefault(require("path"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const readline_1 = __importDefault(require("readline"));
const serverLogger_1 = require("./middleware/logger/serverLogger");
const index_1 = __importDefault(require("./routes/index"));
const toobusy_js_1 = __importDefault(require("toobusy-js"));
const errorHandler_1 = require("./middleware/errors/errorHandler");
const errorMiddleware_1 = require("./middleware/errors/errorMiddleware");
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
        server.use(express_1.default.static(path_1.default.join(__dirname, "../logs")));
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
         *  Configure AWS SDK using environment variables if production mode.
         * */
        if (process.env.NODE_ENV === "production") {
            aws_sdk_1.default.config.update({
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
                region: process.env.AWS_DEFAULT_REGION,
            });
        }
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
            serverLogger_1.serverLogger.fatal('Unhandled Rejection at:', { operation: 'UNHANDLED_REJECTION', promise, reason });
            // Optionally exit the process if the rejection is fatal
            process.exit(1);
        });
        process.on('uncaughtException', (error) => {
            serverLogger_1.serverLogger.fatal('Uncaught Exception:', { operation: 'UNHANDLED_EXCEPTIONS', error });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3NlcnZlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQUViOztHQUVHO0FBRUgsa0ZBQWtGO0FBQ2xGLHNEQUErQztBQUMvQyx5Q0FBNEM7QUFDNUMsMENBQTBFO0FBRTFFLHNEQUEwQjtBQUMxQiw4REFBc0M7QUFDdEMsa0VBQXlDO0FBQ3pDLGdEQUF3QjtBQUN4Qix3RUFBNEU7QUFDNUUsb0RBQTRCO0FBQzVCLHlFQUE4RTtBQUM5RSxzR0FBK0U7QUFDL0UsZ0RBQXdCO0FBQ3hCLDRFQUEyQztBQUMzQyx3REFBZ0M7QUFDaEMsbUVBQWdFO0FBQ2hFLDJEQUF1QztBQUN2Qyw0REFBaUM7QUFDakMsbUVBQXdGO0FBQ3hGLHlFQUE2RTtBQUM3RTs7O0dBR0c7QUFDSCxTQUFnQixXQUFXO0lBQzFCLElBQUksQ0FBQztRQUNKLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztRQUV0Qzs7V0FFRztRQUNILE1BQU0sT0FBTyxHQUFHLElBQUEsNEJBQVMsRUFBQztZQUN6QixRQUFRLEVBQUUsSUFBSTtZQUNkLEtBQUssRUFBRSxFQUFFO1lBQ1QsT0FBTyxFQUFFLHFEQUFxRDtZQUM5RCxRQUFRLEVBQUU7Z0JBQ1QsbUJBQW1CLEVBQUUsS0FBSztnQkFDMUIsT0FBTyxFQUFFLElBQUk7YUFDYjtTQUNELENBQUMsQ0FBQztRQUVILGlDQUFpQztRQUNqQyxNQUFNLE1BQU0sR0FBRyxJQUFBLGlCQUFPLEdBQUUsQ0FBQztRQUV6Qjs7V0FFRztRQUNILE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBQSx1QkFBWSxHQUFFLENBQUMsQ0FBQztRQUMzQixNQUFNLENBQUMsR0FBRyxDQUFDLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUMzQixNQUFNLENBQUMsR0FBRyxDQUFDLGlCQUFPLENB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