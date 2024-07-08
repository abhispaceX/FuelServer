"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAndAwaitForResponseFromSingleProcess = exports.sendAndAwaitForResponseFromAllProcesses = exports.generateMessageId = void 0;
//Initialize Context Env Variables
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
//Initialize APM Service
require('elastic-apm-node').start({
    serverUrl: process.env.HALO_APM_URL,
    secretToken: process.env.HALO_APM_SECRET,
    serviceName: `${process.env.APPLICATION_CODE}-${process.env.ORGANIZATION_NAME}-${process.env.SERVER_NAME}`,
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
//Initialize Server Specific Packages
const index_1 = require("./src/core/integrity/index");
const cluster_1 = __importDefault(require("cluster"));
const uuid_1 = require("uuid");
const server_1 = require("./src/server");
const serverLogger_1 = require("./src/core/utils/logger/serverLogger");
const ctrl_connection_1 = require("./src/controllers/event/ctrl-connection");
const websockets_1 = require("./src/controllers/websockets");
//Initialize Global Express Types
require("./types/global");
const errorHandler_1 = require("./src/core/utils/errors/errorHandler");
const logArchiver_1 = require("./src/core/cron/logArchiver");
const validateLicense_1 = require("./src/core/cron/validateLicense");
const os_1 = __importDefault(require("os"));
//Constants for Cluster
const port = process.env.PORT || 3001;
const numCPUs = os_1.default.cpus().length;
try {
    //Spool Cluster Logic
    if (cluster_1.default.isPrimary && process.env.NODE_ENV === "production") {
        serverLogger_1.serverLogger.trace(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`, { operation: 'CONNECT' });
        cluster_1.default.schedulingPolicy = cluster_1.default.SCHED_RR;
        // Fork workers
        (0, index_1.validateIntegrity)().then(() => {
            if (process.env.ORGANIZATION) {
                for (let i = 0; i < numCPUs; i++) {
                    cluster_1.default.fork();
                }
            }
        }).catch(() => {
            serverLogger_1.serverLogger.fatal('Integrity compromised, you will be hearing from Wavefuel Legal Team soon.');
        });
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
                (0, validateLicense_1.handleLicenseValidation)();
                (0, logArchiver_1.handleLogArchival)();
                (0, ctrl_connection_1.initiateDeviceConnections)();
            }
        });
        // When a worker exits, fork a new one
        cluster_1.default.on("exit", (worker, code, signal) => {
            serverLogger_1.serverLogger.debug(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`, { operation: 'CLUSTER', context: { worker: { id: worker.id, pid: worker.process.pid }, code, signal } });
            (0, index_1.validateIntegrity)().then(() => {
                if (process.env.ORGANIZATION) {
                    cluster_1.default.fork();
                }
            }).catch(() => {
                serverLogger_1.serverLogger.fatal('Integrity compromised, you will be hearing from Wavefuel Legal Team soon.');
            });
        });
        cluster_1.default.on('error', (error) => {
            serverLogger_1.serverLogger.fatal(`Cluster Error: ${error}`);
        });
    }
    else {
        serverLogger_1.serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
        // Start server and perform other tasks
        (0, server_1.startServer)();
        if (process.env.NODE_ENV === 'development')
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
}
catch (err) {
    serverLogger_1.serverLogger.fatal('Process Exited, due to an unknown error.');
}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxrQ0FBa0M7QUFDbEMsb0RBQTRCO0FBQzVCLGdCQUFNLENBQUMsTUFBTSxFQUFFLENBQUE7QUFFZix3QkFBd0I7QUFDeEIsT0FBTyxDQUFDLGtCQUFrQixDQUFDLENBQUMsS0FBSyxDQUFDO0lBQ2pDLFNBQVMsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVk7SUFDbkMsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsZUFBZTtJQUN4QyxXQUFXLEVBQUUsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLGdCQUFnQixJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsaUJBQWlCLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUU7SUFDMUcsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxJQUFJLGFBQWE7SUFDbEQsTUFBTSxFQUFFLElBQUk7SUFDWixRQUFRLEVBQUUsS0FBSztJQUNmLHFCQUFxQixFQUFFLElBQUk7SUFDM0IsY0FBYyxFQUFFLElBQUk7SUFDcEIsV0FBVyxFQUFFLFFBQVE7SUFDckIsdUJBQXVCLEVBQUUsQ0FBQyxPQUFPLENBQUM7SUFDbEMsaUJBQWlCLEVBQUUsSUFBSTtJQUN2QixVQUFVLEVBQUUsQ0FBQyxTQUFTLEVBQUUsU0FBUyxDQUFDO0lBQ2xDLGdCQUFnQixFQUFFLENBQUMsTUFBTSxFQUFFLFNBQVMsQ0FBQztJQUNyQyxhQUFhLEVBQUUsS0FBSztDQUNwQixDQUFDLENBQUM7QUFFSCxxQ0FBcUM7QUFDckMsc0RBQStEO0FBQy9ELHNEQUE4QjtBQUM5QiwrQkFBb0M7QUFDcEMseUNBQTJDO0FBQzNDLHVFQUFvRTtBQUNwRSw2RUFBb0Y7QUFDcEYsNkRBQW9FO0FBR3BFLGlDQUFpQztBQUNqQywwQkFBdUI7QUFDdkIsdUVBQStFO0FBQy9FLDZEQUFnRTtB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