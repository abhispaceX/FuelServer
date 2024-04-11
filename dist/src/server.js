"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = exports.sendAndAwaitForResponseFromSingleProcess = exports.sendAndAwaitForResponseFromAllProcesses = exports.generateMessageId = void 0;
const redisConnectionHandler_1 = require("./data/caching/redisConnectionHandler");
const express_1 = __importDefault(require("express"));
const monitors_1 = require("./monitors");
const prisma_1 = require("./data/prisma");
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const body_parser_1 = __importDefault(require("body-parser"));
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
const cluster_1 = __importDefault(require("cluster"));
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VydmVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3NlcnZlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQU9iLGtGQUFrRjtBQUNsRixzREFBK0M7QUFDL0MseUNBQTZEO0FBQzdELDBDQUEwRTtBQWUxRSxzREFBMEI7QUFDMUIsOERBQXFDO0FBQ3JDLDhEQUFzQztBQUN0QyxrRUFBeUM7QUFDekMsZ0RBQXdCO0FBQ3hCLG9EQUE0QjtBQUM1Qix3RUFBNEU7QUFDNUUsb0RBQTRCO0FBQzVCLHlFQUE4RTtBQUM5RSxzR0FBK0U7QUFDL0UsZ0RBQXdCO0FBQ3hCLDRFQUEyQztBQUMzQyx3REFBZ0M7QUFDaEMsbUVBQWdFO0FBQ2hFLDJEQUF1QztBQUN2Qyw0REFBaUM7QUFDakMsc0RBQThCO0FBQzlCLCtCQUFvQztBQUdwQyxnQkFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBNkJoQixTQUFnQixpQkFBaUIsQ0FBQyxRQUFhO0lBQzlDLE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLG9DQUFvQztJQUNsRSxNQUFNLElBQUksR0FBRyxJQUFBLFNBQU0sR0FBRSxDQUFDLENBQUMsa0JBQWtCO0lBQ3pDLE9BQU8sR0FBRyxRQUFRLElBQUksU0FBUyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQzNDLENBQUM7QUFKRCw4Q0FJQztBQUVNLEtBQUssVUFBVSx1Q0FBdUMsQ0FBQyxPQUFZO0lBQ3pFLDJCQUFZLENBQUMsS0FBSyxDQUFDLGtCQUFrQixpQkFBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxDQUFDO0lBQ2xGLElBQUksaUJBQU8sQ0FBQyxRQUFRLEVBQUUsQ0FBQztRQUN0QixzQ0FBc0M7UUFDdEMsTUFBTSxnQkFBZ0IsR0FBRyxJQUFJLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtZQUN4RCxJQUFJLE9BQU8sR0FBd0I7Z0JBQ2xDLEtBQUssRUFBRSxTQUFTO2FBQ2hCLENBQUM7WUFDRixJQUFJLEtBQUssR0FBd0I7Z0JBQ2hDLEtBQUssRUFBRSxpQkFBaUIsQ0FBQyxpQkFBTyxDQUFDLE1BQU8sQ0FBQyxFQUFFLENBQUM7YUFDNUMsQ0FBQztZQUNGLE1BQU0sY0FBYyxHQUFHLENBQUMsUUFBYSxFQUFFLEVBQUU7Z0JBQ3hDLElBQUksUUFBUSxDQUFDLEtBQUssS0FBSyxVQUFVLElBQUksUUFBUSxDQUFDLEVBQUUsS0FBSyxLQUFLLENBQUMsS0FBSyxFQUFFLENBQUM7b0JBQ2xFLFlBQVksQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUM7b0JBQzVCLE9BQVEsQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLGNBQWMsQ0FBQyxDQUFDO29CQUN4QyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUM7Z0JBQ25CLENBQUM7WUFDRixDQUFDLENBQUM7WUFDRixPQUFPLENBQUMsS0FBSyxHQUFHLFVBQVUsQ0FBQyxHQUFHLEVBQUU7Z0JBQy9CLE9BQVEsQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLGNBQWMsQ0FBQyxDQUFDO2dCQUN4QyxNQUFNLENBQUM7b0JBQ04sTUFBTSxFQUFFLDJCQUEyQjtpQkFDbkMsQ0FBQyxDQUFDO1lBQ0osQ0FBQyxFQUFFLEtBQUssQ0FBQyxDQUFDO1lBQ1YsT0FBUSxDQUFDLEVBQUUsQ0FBQyxTQUFTLEVBQUUsY0FBYyxDQUFDLENBQUM7WUFDdkMsaUJBQU8sQ0FBQyxNQUFPLENBQUMsSUFBSSxDQUFDO2dCQUNwQixTQUFTLEVBQUUsT0FBTyxDQUFDLEdBQUc7Z0JBQ3RCLEtBQUssRUFBRSxXQUFXO2dCQUNsQixJQUFJLEVBQUUsU0FBUztnQkFDZixPQUFPLEVBQUUsT0FBTztnQkFDaEIsRUFBRSxFQUFFLEtBQUssQ0FBQyxLQUFLO2FBQ2YsQ0FBQyxDQUFDO1lBQ0gsMkJBQVksQ0FBQyxLQUFLLENBQUMsK0JBQStCLE9BQU8sQ0FBQyxHQUFHLGdCQUFnQixPQUFPLEVBQUUsQ0FBQyxDQUFDO1FBQ3pGLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxNQUFNLGdCQUFnQixDQUFDO0lBQy9CLENBQUM7U0FBTSxDQUFDO1FBQ1AsTUFBTSxJQUFJLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxDQUFDO0lBQzlDLENBQUM7QUFDRixDQUFDO0FBdkNELDBGQXVDQztBQUVNLEtBQUssVUFBVSx3Q0FBd0MsQ0FBQyxPQUFZLEVBQUUsV0FBZ0I7SUFDNUYsSUFBSSxpQkFBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1FBQ3RCLHNDQUFzQztRQUN0QyxNQUFNLGdCQUFnQixHQUFHLElBQUksT0FBTyxDQUFDLENBQUMsT0FBTyxFQUFFLE1BQU0sRUFBRSxFQUFFO1lBQ3hELElBQUksT0FBTyxHQUF3QjtnQkFDbEMsS0FBSyxFQUFFLFNBQVM7YUFDaEIsQ0FBQztZQUNGLElBQUksS0FBSyxHQUF3QjtnQkFDaEMsS0FBSyxFQUFFLGlCQUFpQixDQUFDLGlCQUFPLENBQUMsTUFBTyxDQUFDLEVBQUUsQ0FBQzthQUM1QyxDQUFDO1lBQ0YsTUFBTSxjQUFjLEdBQUcsQ0FBQyxRQUFhLEVBQUUsRUFBRTtnQkFDeEMsSUFBSSxRQUFRLENBQUMsS0FBSyxLQUFLLFVBQVUsSUFBSSxRQUFRLENBQUMsRUFBRSxLQUFLLEtBQUssQ0FBQyxLQUFLLEVBQUUsQ0FBQztvQkFDbEUsWUFBWSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDNUIsT0FBUSxDQUFDLEdBQUcsQ0FBQyxTQUFTLEVBQUUsY0FBYyxDQUFDLENBQUM7b0JBQ3hDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQztnQkFDbkIsQ0FBQztZQUNGLENBQUMsQ0FBQztZQUNGLE9BQU8sQ0FBQyxLQUFLLEdBQUcsVUFBVSxDQUFDLEdBQUcsRUFBRTtnQkFDL0IsT0FBUSxDQUFDLEdBQUcsQ0FBQyxTQUFTLEVBQUUsY0FBYyxDQUFDLENBQUM7Z0JBQ3hDLE1BQU0sQ0FBQztvQkFDTixNQUFNLEVBQUUsMkJBQTJCO2lCQUNuQyxDQUFDLENBQUM7WUFDSixDQUFDLEVBQUUsS0FBSyxDQUFDLENBQUM7WUFDVixPQUFRLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxjQUFjLENBQUMsQ0FBQztZQUN2QyxpQkFBTyxDQUFDLE1BQU8sQ0FBQyxJQUFJLENBQUM7Z0JBQ3BCLFNBQVMsRUFBRSxPQUFPLENBQUMsR0FBRztnQkFDdEIsV0FBVyxFQUFFLFdBQVc7Z0JBQ3hCLEtBQUssRUFBRSxXQUFXO2dCQUNsQixJQUFJLEVBQUUsU0FBUztnQkFDZixPQUFPLEVBQUUsT0FBTztnQkFDaEIsRUFBRSxFQUFFLEtBQUssQ0FBQyxLQUFLO2FBQ2YsQ0FBQyxDQUFDO1lBQ0gsMkJBQVksQ0FBQyxLQUFLLENBQUMsK0JBQStCLE9BQU8sQ0FBQyxHQUFHLGdCQUFnQixPQUFPLEVBQUUsQ0FBQyxDQUFDO1FBQ3pGLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxNQUFNLGdCQUFnQixDQUFDO0lBQy9CLENBQUM7U0FBTSxDQUFDO1FBQ1AsTUFBTSxJQUFJLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxDQUFDO0lBQzlDLENBQUM7QUFDRixDQUFDO0FBdkNELDRGQXVDQztBQUVEOzs7R0FHRztBQUNILFNBQWdCLFdBQVc7SUFDMUIsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxJQUFJLElBQUksSUFBSSxDQUFDO0lBRXRDOztPQUVHO0lBQ0gsTUFBTSxPQUFPLEdBQUcsSUFBQSw0QkFBUyxFQUFDO1FBQ3pCLFFBQVEsRUFBRSxJQUFJO1FBQ2QsS0FBSyxFQUFFLEVBQUU7UUFDVCxPQUFPLEVBQUUscURBQXFEO1FBQzlELFFBQVEsRUFBRTtZQUNULG1CQUFtQixFQUFFLEtBQUs7WUFDMUIsT0FBTyxFQUFFLElBQUk7U0FDYjtLQUNELENBQUMsQ0FBQztJQUVILGlDQUFpQztJQUNqQyxNQUFNLE1BQU0sR0FBRyxJQUFBLGlCQUFPLEdBQUUsQ0FBQztJQUN6Qjs7T0FFRztJQUNILE1BQU0sQ0FBQyxHQUFHLENBQUMsaUJBQU8sQ0FBQyxNQUFNLENBQUMsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQzVELE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBQSxxQkFBVyxHQUFFLENBQUMsQ0FBQztJQUMxQixNQUFNLENBQUMsR0FBRyxDQUFDLElBQUEsdUJBQVksR0FBRSxDQUFDLENBQUM7SUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxJQUFBLGNBQUksR0FBRSxDQUFDLENBQUM7SUFDbkIsTUFBTSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUNwQixNQUFNLENBQUMsR0FBRyxDQUFDLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztJQUMzQixNQUFNLENBQUMsR0FBRyxDQUFDLHFCQUFVLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztJQUM5QixNQUFNLENBQUMsR0FBRyxDQUFDLHFCQUFVLENBQUMsVUFBVSxDQUFDLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN0RCxNQUFNLENBQUMsR0FBRyxDQUFDLGdDQUFrQixDQUFDLENBQUM7SUFDL0IsTUFBTSxDQUFDLEdBQUcsQ0FBQywrQkFBc0IsQ0FBQyxDQUFDO0lBQ25DLE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBQSxnQkFBTSxHQUFFLENBQUMsQ0FBQztJQUNyQixNQUFNLENBQUMsR0FBRyxDQUFDLGdCQUFNLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQztJQUM3QixNQUFNLENBQUMsR0FBRyxDQUFDLGdCQUFNLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FBQztJQUMvQixNQUFNLENBQUMsR0FBRyxDQUFDLGdCQUFNLENBQUMsVUFBVSxFQUFFLENBQUMsQ0FBQztJQUNoQzs7T0FFRztJQUNILE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO1FBQzdCLEdBQUcsQ0FBQyxNQUFNLENBQUMsNkJBQTZCLEVBQUUsR0FBRyxDQUFDLENBQUM7UUFDL0MsR0FBRyxDQUFDLE1BQU0sQ0FBQyw4QkFBOEIsRUFBRSw4Q0FBOEMsQ0FBQyxDQUFDO1FBQzNGLEdBQUcsQ0FBQyxNQUFNLENBQUMsOEJBQThCLEVBQUUsd0NBQXdDLENBQUMsQ0FBQztRQUNyRixJQUFJLEVBQUUsQ0FBQztJQUNSLENBQUMsQ0FBQyxDQUFDO0lBRUgsTUFBTSxDQUFDLEdBQUcsQ0FBQyxVQUFVLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSTtRQUNsQyxJQUFJLElBQUEsb0JBQU8sR0FBRSxFQUFFLENBQUM7WUFDZixHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyx5R0FBeUcsQ0FBQyxDQUFDO1FBQ2pJLENBQUM7YUFBTSxDQUFDO1lBQ1AsSUFBSSxFQUFFLENBQUM7UUFDUixDQUFDO0lBQ0YsQ0FBQyxDQUFDLENBQUM7SUFFSCxNQUFNLENBQUMsR0FBRyxDQUFDLE9BQU8sRUFBRSxpQkFBTyxDQUFDLE1BQU0sQ0FBQyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFFcEU7O1NBRUs7SUFDTCxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVksRUFBRSxDQUFDO1FBQzNDLGlCQUFHLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQztZQUNqQixXQUFXLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxpQkFBaUI7WUFDMUMsZUFBZSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMscUJBQXFCO1lBQ2xELE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtTQUN0QyxDQUFDLENBQUM7SUFDSixDQUFDO0lBRUQ7O1FBRUk7SUFDSixJQUFBLGVBQVMsRUFBQyxNQUFNLENBQUMsQ0FBQztJQUVsQjs7UUFFSTtJQUNKLElBQUEsaUNBQXdCLEdBQUU7U0FDeEIsSUFBSSxDQUFDLEtBQUssRUFBRSxFQUFFLEtBQUssRUFBRSxRQUFRLEVBQUUsRUFBRSxFQUFFO1FBQ25DLElBQUksS0FBSyxJQUFJLFFBQVEsRUFBRSxDQUFDO1lBQ3ZCLElBQUksQ0FBQyxrQ0FBUztnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDBDQUEwQyxDQUFDLENBQUM7WUFDNUUsTUFBTSxrQ0FBUyxDQUFDLEtBQUssRUFBRSxDQUFDO1lBQ3hCLElBQUEseUNBQXVCLEVBQUMsTUFBTSxDQUFDLENBQUM7WUFDaEMsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0RBQWdELENBQUMsQ0FBQztRQUNyRSxDQUFDO2FBQU0sQ0FBQztZQUNQLE1BQU0sSUFBSSxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUM5RCxDQUFDO0lBQ0YsQ0FBQyxDQUFDO1NBQ0QsS0FBSyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUN6QixDQUFDLENBQUMsQ0FBQztJQUVKOztPQUVHO0lBQ0gsSUFBQSx5QkFBYyxFQUFDLE1BQU0sQ0FBQyxDQUFDO0lBQ3ZCLFdBQVcsQ0FBQywwQkFBZSxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBRXBDOztPQUVHO0lBRUgsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsMkJBQVksQ0FBQyxJQUFJLENBQUMsbUNBQW1DLElBQUksWUFBWSxPQUFPLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBRS9HOztPQUVHO0lBRUgsT0FBTyxDQUFDLEVBQUUsQ0FBQyxZQUFZLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxFQUFFO1FBQ3pDLDJCQUFZLENBQUMsS0FBSyxDQUFDLGVBQWUsT0FBTyxDQUFDLEdBQUcsOEJBQThCLE1BQU0sRUFBRSxDQUFDLENBQUM7SUFDdEYsQ0FBQyxDQUFDLENBQUM7SUFDSCxPQUFPLENBQUMsRUFBRSxDQUFDLE1BQU0sRUFBRSxDQUFDLE1BQU0sRUFBRSxFQUFFO1FBQzdCLElBQUEsdUNBQWMsR0FBRSxDQUFDO1FBQ2pCLGNBQUssQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUNwQixpQkFBUSxDQUFDLFdBQVcsRUFBRSxDQUFDO1FBQ3ZCLDJCQUFZLENBQUMsS0FBSyxDQUFDLGVBQWUsT0FBTyxDQUFDLEdBQUcsdUJBQXVCLE1BQU0sRUFBRSxDQUFDLENBQUM7UUFDOUUsbUNBQW1DO0lBQ3BDLENBQUMsQ0FBQyxDQUFDO0lBRUgsSUFBSSxPQUFPLENBQUMsUUFBUSxLQUFLLE9BQU8sRUFBRSxDQUFDO1FBQ2xDLE1BQU0sRUFBRSxHQUFHLGtCQUFRLENBQUMsZUFBZSxDQUFDO1lBQ25DLEtBQUssRUFBRSxPQUFPLENBQUMsS0FBSztZQUNwQixNQUFNLEVBQUUsT0FBTyxDQUFDLE1BQU07U0FDdEIsQ0FBQyxDQUFDO1FBRUgsRUFBRSxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsR0FBRyxFQUFFO1lBQ3BCLE9BQU8sQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7WUFDdkIsbUNBQW1DO1FBQ3BDLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUVELE9BQU8sQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLEdBQUcsRUFBRTtRQUN6QixPQUFPLENBQUMsSUFBSSxFQUFFLENBQUM7UUFDZixtQ0FBbUM7SUFDcEMsQ0FBQyxDQUFDLENBQUM7SUFFSCxPQUFPLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxHQUFHLEVBQUU7UUFDMUIsT0FBTyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQ2YsbUNBQW1DO0lBQ3BDLENBQUMsQ0FBQyxDQUFDO0lBRUgsT0FBTyxDQUFDLEVBQUUsQ0FBQyxtQkFBbUIsRUFBRSxDQUFDLEdBQUcsRUFBRSxFQUFFO1FBQ3ZDLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLE9BQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztRQUNmLG1DQUFtQztJQUNwQyxDQUFDLENBQUMsQ0FBQztJQUVILE9BQU8sQ0FBQyxlQUFlLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDN0IsTUFBTSxDQUFDLE1BQU0sR0FBRyxNQUFNLENBQUM7SUFDdkIsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBbkpELGtDQW1KQyJ9