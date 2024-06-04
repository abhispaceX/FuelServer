"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAndAwaitForResponseFromSingleProcess = exports.sendAndAwaitForResponseFromAllProcesses = exports.generateMessageId = exports.handleLogArchival = void 0;
//Initialize Context Env Variables
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
//Initialize APM Service
require('elastic-apm-node').start({
    serverUrl: process.env.HALO_APM_URL,
    secretToken: process.env.HALO_APM_SECRET,
    serviceName: `${process.env.APPLICATION_CODE}-${process.env.COMPANY_NAME}-${process.env.SERVER_NAME}`,
    environment: process.env.NODE_ENV || 'development',
    active: true,
    logLevel: 'off',
    transactionSampleRate: 0.33,
    captureHeaders: true,
    captureBody: 'errors',
    disableInstrumentations: ['http2'],
    captureExceptions: true,
    ignoreUrls: ['/health', '/static'],
    ignoreUserAgents: ['curl', 'pingdom'],
    serverTimeout: '30s'
});
//Initialize CRON Jobs
const cron = require("node-cron");
//Initialize Server Specific Packages
const path_1 = __importDefault(require("path"));
const cluster_1 = __importDefault(require("cluster"));
const uuid_1 = require("uuid");
const server_1 = require("./src/server");
const serverLogger_1 = require("./src/middleware/logger/serverLogger");
const ctrl_connection_1 = require("./src/controllers/event/ctrl-connection");
const websockets_1 = require("./src/controllers/websockets");
const archiveLogger_1 = require("./src/middleware/logger/archiveLogger");
//Initialize Global Express Types
require("./types/global");
const errorHandler_1 = require("./src/middleware/errors/errorHandler");
//Constants for Cluster
const port = process.env.PORT || 3001;
const numCPUs = 10;
//Spool Cluster Logic
if (cluster_1.default.isPrimary && process.env.NODE_ENV === "production") {
    serverLogger_1.serverLogger.trace(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`, { operation: 'CONNECT' });
    cluster_1.default.schedulingPolicy = cluster_1.default.SCHED_RR;
    // Fork workers
    for (let i = 0; i < numCPUs; i++) {
        cluster_1.default.fork();
    }
    // Listen for messages from workers
    cluster_1.default.on("message", async (worker, message) => {
        if (message.type === "request") {
            if (!message.receiverPID) {
                //? Send a message to all the processes.
                try {
                    const responsePromises = Object.values(cluster_1.default.workers)
                        .filter((e) => e && e.process.pid !== worker.process.pid)
                        .map((otherWorker) => {
                        return new Promise((resolve, reject) => {
                            let timeout = {
                                value: undefined,
                            };
                            const messageHandler = (worker, response) => {
                                if (response.id === message.id) {
                                    clearTimeout(timeout.value);
                                    cluster_1.default.off("message", messageHandler);
                                    resolve(response);
                                }
                            };
                            timeout.value = setTimeout(() => {
                                cluster_1.default.off("message", messageHandler);
                                reject({
                                    reason: "No response was received!",
                                });
                            }, 60000);
                            cluster_1.default.on("message", messageHandler);
                            otherWorker?.send(message);
                        });
                    });
                    let responses = await Promise.all(responsePromises);
                    let responseProcess = Object.values(cluster_1.default.workers).find((e) => e && e.process.pid === worker.process.pid);
                    if (responseProcess) {
                        responseProcess.send({
                            pid: process.pid,
                            topic: "response",
                            message: responses,
                            id: message.id,
                        });
                    }
                }
                catch (err) {
                    let responseProcess = Object.values(cluster_1.default.workers).find((e) => e && e.process.pid === worker.process.pid);
                    if (responseProcess) {
                        responseProcess.send({
                            pid: process.pid,
                            topic: "error",
                            message: err,
                            id: message.id,
                        });
                    }
                }
            }
            else {
                {
                    //? Send a message to a specific processes.
                    try {
                        let receiverProcess = Object.values(cluster_1.default.workers).find((e) => e && e.process.pid === message.receiverPID);
                        if (receiverProcess) {
                            const response = await new Promise((resolve, reject) => {
                                let timeout = {
                                    value: undefined,
                                };
                                const messageHandler = (worker, response) => {
                                    if (response.id === message.id && response.type === "response") {
                                        clearTimeout(timeout.value);
                                        cluster_1.default.off("message", messageHandler);
                                        resolve(response);
                                    }
                                };
                                timeout.value = setTimeout(() => {
                                    cluster_1.default.off("message", messageHandler);
                                    reject({
                                        reason: "No response was received!",
                                    });
                                }, 60000);
                                cluster_1.default.on("message", messageHandler);
                                receiverProcess.send(message);
                            });
                            let responseProcess = Object.values(cluster_1.default.workers).find((e) => e && e.process.pid === worker.process.pid);
                            if (responseProcess) {
                                responseProcess.send({
                                    pid: process.pid,
                                    topic: "response",
                                    message: response.message,
                                    id: message.id,
                                });
                            }
                        }
                        else {
                            worker.send({
                                pid: process.pid,
                                topic: "error",
                                message: "The requested process is unavailable",
                                id: message.id,
                            });
                        }
                    }
                    catch (err) {
                        let responseProcess = Object.values(cluster_1.default.workers).find((e) => e && e.process.pid === worker.process.pid);
                        if (responseProcess) {
                            responseProcess.send({
                                pid: process.pid,
                                topic: "error",
                                message: err,
                                id: message.id,
                            });
                        }
                    }
                }
            }
        }
    });
    // Track online workers
    let onlineWorkerCount = 0;
    // When a worker is online, perform post-setup tasks
    cluster_1.default.on("online", (worker) => {
        onlineWorkerCount++;
        if (onlineWorkerCount === numCPUs) {
            handleLogArchival();
            (0, ctrl_connection_1.initiateDeviceConnections)();
        }
    });
    // When a worker exits, fork a new one
    cluster_1.default.on("exit", (worker, code, signal) => {
        serverLogger_1.serverLogger.debug(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`, { operation: 'CLUSTER', context: { worker: { id: worker.id, pid: worker.process.pid }, code, signal } });
        cluster_1.default.fork();
    });
}
else {
    serverLogger_1.serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
    // Start server and perform other tasks
    (0, server_1.startServer)();
    (0, ctrl_connection_1.initiateDeviceConnections)();
    process.on("message", async (message) => {
        if (message.type === "request") {
            let response = {
                status: "failed",
            };
            if (message.topic === "websocket") {
                const wsClient = global.webSocketClients.find((e) => {
                    return e.id.toString() === message.payload.device?.id;
                });
                if (wsClient) {
                    response = {
                        status: "success",
                        response: await (0, websockets_1.sendWEBSOCKETMessage)(wsClient.ws, message.payload.message, message.payload.device),
                    };
                }
            }
            if (process.send) {
                process.send({
                    senderPID: process.pid,
                    type: "response",
                    message: response,
                    id: message.id,
                });
            }
        }
    });
}
//Global Cluster Controllers and CRON Jobs
function handleLogArchival() {
    const projectRoot = path_1.default.join(__dirname, `./logs`);
    // Schedule the task to run daily at midnight
    cron.schedule("0 0 * * *", () => {
        (0, archiveLogger_1.uploadFilesRecursivelyToS3)(projectRoot, "fus-archived-logs");
    });
}
exports.handleLogArchival = handleLogArchival;
function generateMessageId(workerId) {
    const timestamp = Date.now(); // Current timestamp in milliseconds
    const uuid = (0, uuid_1.v4)(); // Generate a UUID
    return `${workerId}-${timestamp}-${uuid}`;
}
exports.generateMessageId = generateMessageId;
async function sendAndAwaitForResponseFromAllProcesses(message) {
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
                receiverPID: null,
                type: "request",
                payload: message,
                id: msgId.value,
            });
            serverLogger_1.serverLogger.trace(`Message forwarded from Worker: ${process.pid}, to all Workers in Cluster.`, { operation: 'CLUSTER', context: { pid: process.pid } });
        });
        return await responsePromises;
    }
    else {
        throw new errorHandler_1.ServerError("Invalid worker, message tried to be sent through the master process.", errorHandler_1.ErrorCodes.INTERNAL_SERVER_ERROR);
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
            serverLogger_1.serverLogger.trace(`Message forwarded from Worker: ${process.pid}, to Workers: ${receiverPID}.`, { operation: 'CLUSTER' });
        });
        return await responsePromises;
    }
    else {
        throw new errorHandler_1.ServerError("Invalid worker, message tried to be sent through the master process.", errorHandler_1.ErrorCodes.INTERNAL_SERVER_ERROR);
    }
}
exports.sendAndAwaitForResponseFromSingleProcess = sendAndAwaitForResponseFromSingleProcess;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxrQ0FBa0M7QUFDbEMsb0RBQTRCO0FBQzVCLGdCQUFNLENBQUMsTUFBTSxFQUFFLENBQUE7QUFFZix3QkFBd0I7QUFDeEIsT0FBTyxDQUFDLGtCQUFrQixDQUFDLENBQUMsS0FBSyxDQUFDO0lBQ2pDLFNBQVMsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVk7SUFDbkMsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZTtJQUN4QyxXQUFXLEVBQUUsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLGdCQUFnQixJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsWUFBWSxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxFQUFFO0lBQ3JHLFdBQVcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsSUFBSSxhQUFhO0lBQ2xELE1BQU0sRUFBRSxJQUFJO0lBQ1osUUFBUSxFQUFFLEtBQUs7SUFDZixxQkFBcUIsRUFBRSxJQUFJO0lBQzNCLGNBQWMsRUFBRSxJQUFJO0lBQ3BCLFdBQVcsRUFBRSxRQUFRO0lBQ3JCLHVCQUF1QixFQUFFLENBQUMsT0FBTyxDQUFDO0lBQ2xDLGlCQUFpQixFQUFFLElBQUk7SUFDdkIsVUFBVSxFQUFFLENBQUMsU0FBUyxFQUFFLFNBQVMsQ0FBQztJQUNsQyxnQkFBZ0IsRUFBRSxDQUFDLE1BQU0sRUFBRSxTQUFTLENBQUM7SUFDckMsYUFBYSxFQUFFLEtBQUs7Q0FDcEIsQ0FBQyxDQUFDO0FBQ0gsc0JBQXNCO0FBQ3RCLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQztBQUVsQyxxQ0FBcUM7QUFDckMsZ0RBQXdCO0FBQ3hCLHNEQUE4QjtBQUM5QiwrQkFBb0M7QUFDcEMseUNBQTJDO0FBQzNDLHVFQUFvRTtBQUNwRSw2RUFBb0Y7QUFDcEYsNkRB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