"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = exports.sendAndAwaitForResponseFromSingleProcess = exports.sendAndAwaitForResponseFromAllProcesses = exports.generateMessageId = void 0;
const mw_alexa_intent_1 = require("./middleware/intents/mw-alexa-intent");
const redisConnectionHandler_1 = require("./data/caching/redisConnectionHandler");
const express_1 = __importDefault(require("express"));
const monitors_1 = require("./monitors");
const prisma_1 = require("./data/prisma");
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const body_parser_1 = __importDefault(require("body-parser"));
const cluster_1 = __importDefault(require("cluster"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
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
const uuid_1 = require("uuid");
dotenv_1.default.config();
function generateMessageId(workerId) {
    const timestamp = Date.now(); // Current timestamp in milliseconds
    const uuid = (0, uuid_1.v4)(); // Generate a UUID
    return `${workerId}-${timestamp}-${uuid}`;
}
exports.generateMessageId = generateMessageId;
async function sendAndAwaitForResponseFromAllProcesses(message) {
    serverLogger_1.serverLogger.error(`The cluster is ${cluster_1.default.isPrimary ? "Primary" : "Worker"}.`);
    if (cluster_1.default.isWorker) {
        // Wait for responses from all workers
        const responsePromises = new Promise((resolve, reject) => {
            let timeout = {
                value: undefined,
            };
            let msgId = {
                value: generateMessageId(cluster_1.default.worker.id),
            };
            const messageHandler = (response) => {
                if (response.topic === "response" && response.id === msgId.value) {
                    clearTimeout(timeout.value);
                    process.off("message", messageHandler);
                    resolve(response);
                }
            };
            timeout.value = setTimeout(() => {
                process.off("message", messageHandler);
                reject({
                    reason: "No response was received!",
                });
            }, 65000);
            process.on("message", messageHandler);
            cluster_1.default.worker.send({
                senderPID: process.pid,
                topic: "websocket",
                type: "request",
                payload: message,
                id: msgId.value,
            });
            serverLogger_1.serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
        });
        return await responsePromises;
    }
    else {
        throw new Error("Is not a primary cluster!");
    }
}
exports.sendAndAwaitForResponseFromAllProcesses = sendAndAwaitForResponseFromAllProcesses;
async function sendAndAwaitForResponseFromSingleProcess(message, receiverPID) {
    if (cluster_1.default.isWorker) {
        // Wait for responses from all workers
        const responsePromises = new Promise((resolve, reject) => {
            let timeout = {
                value: undefined,
            };
            let msgId = {
                value: generateMessageId(cluster_1.default.worker.id),
            };
            const messageHandler = (response) => {
                if (response.topic === "response" && response.id === msgId.value) {
                    clearTimeout(timeout.value);
                    process.off("message", messageHandler);
                    resolve(response);
                }
            };
            timeout.value = setTimeout(() => {
                process.off("message", messageHandler);
                reject({
                    reason: "No response was received!",
                });
            }, 65000);
            process.on("message", messageHandler);
            cluster_1.default.worker.send({
                senderPID: process.pid,
                receiverPID: receiverPID,
                topic: "websocket",
                type: "request",
                payload: message,
                id: msgId.value,
            });
            serverLogger_1.serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
        });
        return await responsePromises;
    }
    else {
        serverLogger_1.serverLogger.error("Is not a primary cluster!");
        throw new Error("Is not a primary cluster!");
    }
}
exports.sendAndAwaitForResponseFromSingleProcess = sendAndAwaitForResponseFromSingleProcess;
/**
 * Start the server
 * @return {Application} Express application instance
 */
function startServer() {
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
     * Middlewares
     */
    server.use(express_1.default.static(path_1.default.join(__dirname, "../logs")));
    //! askHandler needs to be before any other parser to work properly.
    server.use(mw_alexa_intent_1.askHandler);
    server.use((0, compression_1.default)());
    server.use((0, cookie_parser_1.default)());
    server.use((0, cors_1.default)());
    server.use(limiter);
    server.use(express_1.default.json());
    server.use(body_parser_1.default.json());
    server.use(body_parser_1.default.urlencoded({ extended: true }));
    server.use(mw_response_1.extendResponseJSON);
    server.use(requestResponseLogger_1.default);
    server.use((0, helmet_1.default)());
    server.use(helmet_1.default.noSniff());
    server.use(helmet_1.default.xssFilter());
    server.use(helmet_1.default.frameguard());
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
        if ((0, toobusy_js_1.default)()) {
            res.status(503).send("Network Overload, please wait a few minutes since the server is experiencing a high volume of requests.");
        }
        else {
            next();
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
     * Database Initialization
     **/
    (0, prisma_1.initiatePrismaConnectors)()
        .then(async ({ mongo, postgres }) => {
        if (mongo && postgres) {
            if (!redisConnectionHandler_1.redisPool)
                throw new Error("Invalid Setup, No Redis Pool Connection.");
            await redisConnectionHandler_1.redisPool.ready();
            (0, ctrl_connection_1.initiateWebsocketServer)(server);
            serverLogger_1.serverLogger.info("Database Connectors Instantiated and Connected");
        }
        else {
            throw new Error("Database Connectors Unable to Instantiate");
        }
    })
        .catch((err) => {
        serverLogger_1.serverLogger.error(err);
    });
    /**
     * Server Monitoring
     */
    (0, monitors_1.handleMonitors)(server);
    setInterval(monitors_1.logServerHealth, 60000);
    /**
     * Listen on Port
     */
    server.listen(port, () => serverLogger_1.serverLogger.info(`Worker Process started on Port: ${port} || PID: ${process.pid}`));
    /**
     * Exit Handlers
     */
    process.on("beforeExit", async (signal) => {
        serverLogger_1.serverLogger.error(`Worked PID: ${process.pid}, before exited on signal: ${signal}`);
    });
    process.on("exit", (signal) => {
        (0, redisConnectionHandler_1.drainRedisPool)();
        prisma_1.mongo.$disconnect();
        prisma_1.postgres.$disconnect();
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
        serverLogger_1.serverLogger.error(err);
        process.exit();
        // Cleanup logic can be placed here
    });
    process.setMaxListeners(100);
    global.server = server;
    return server;
}
exports.startServer = startServer;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3NlcnZlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQU9iLDBFQUE4RTtBQUM5RSxrRkFBa0Y7QUFDbEYsc0RBQStDO0FBQy9DLHlDQUE2RDtBQUM3RCwwQ0FBMEU7QUFlMUUsc0RBQTBCO0FBQzFCLDhEQUFxQztBQUNyQyxzREFBOEI7QUFDOUIsOERBQXNDO0FBQ3RDLGtFQUF5QztBQUN6QyxnREFBd0I7QUFDeEIsb0RBQTRCO0FBQzVCLHdFQUE0RTtBQUM1RSxvREFBNEI7QUFDNUIseUVBQThFO0FBQzlFLHNHQUErRTtBQUMvRSxnREFBd0I7QUFDeEIsNEVBQTJDO0FBQzNDLHdEQUFnQztBQUNoQyxtRUFBZ0U7QUFDaEUsMkRBQXVDO0FBRXZDLDREQUFpQztBQUNqQywrQkFBb0M7QUFFcEMsZ0JBQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQTZCaEIsU0FBZ0IsaUJBQWlCLENBQUMsUUFBYTtJQUM5QyxNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxvQ0FBb0M7SUFDbEUsTUFBTSxJQUFJLEdBQUcsSUFBQSxTQUFNLEdBQUUsQ0FBQyxDQUFDLGtCQUFrQjtJQUN6QyxPQUFPLEdBQUcsUUFBUSxJQUFJLFNBQVMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUMzQyxDQUFDO0FBSkQsOENBSUM7QUFFTSxLQUFLLFVBQVUsdUNBQXVDLENBQUMsT0FBWTtJQUN6RSwyQkFBWSxDQUFDLEtBQUssQ0FBQyxrQkFBa0IsaUJBQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsUUFBUSxHQUFHLENBQUMsQ0FBQztJQUNsRixJQUFJLGlCQUFPLENBQUMsUUFBUSxFQUFFLENBQUM7UUFDdEIsc0NBQXNDO1FBQ3RDLE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxPQUFPLENBQUMsQ0FBQyxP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