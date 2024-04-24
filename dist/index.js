"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const websockets_1 = require("./src/controllers/websockets");
const cluster_1 = __importDefault(require("cluster"));
const archiveLogger_1 = require("./src/middleware/logger/archiveLogger");
const ctrl_connection_1 = require("./src/controllers/event/ctrl-connection");
const serverLogger_1 = require("./src/middleware/logger/serverLogger");
const server_1 = require("./src/server");
const port = process.env.PORT || 3001;
const numCPUs = 10;
if (cluster_1.default.isPrimary && process.env.NODE_ENV === "production") {
    serverLogger_1.serverLogger.info(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`);
    cluster_1.default.schedulingPolicy = cluster_1.default.SCHED_RR;
    // Fork workers
    for (let i = 0; i < numCPUs; i++) {
        cluster_1.default.fork();
    }
    // Listen for messages from workers
    cluster_1.default.on("message", async (worker, message) => {
        if (message.type === "request") {
            if (!message.receiverPID) {
                worker.send({
                    pid: process.pid,
                    topic: "error",
                    message: "No Receiver PID was sent!",
                    id: message.id,
                });
                return; //! If you want to send to all processes from a worker, then remove the return and don't send ReceiverPID.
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
                                    serverLogger_1.serverLogger.error(`Message received from the process ${message.senderPID}. Message is ${response}`);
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
                            serverLogger_1.serverLogger.error(`Message sent to the process ${otherWorker?.process.pid}. Message is ${message}`);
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
            serverLogger_1.serverLogger.error(`Received message from worker ${worker.id}: ${message}`);
        }
    });
    // Track online workers
    let onlineWorkerCount = 0;
    // When a worker is online, perform post-setup tasks
    cluster_1.default.on("online", (worker) => {
        onlineWorkerCount++;
        if (onlineWorkerCount === numCPUs) {
            (0, archiveLogger_1.handleLogArchival)();
            (0, ctrl_connection_1.initiateDeviceConnections)();
        }
    });
    // When a worker exits, fork a new one
    cluster_1.default.on("exit", (worker, code, signal) => {
        serverLogger_1.serverLogger.info(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`);
        cluster_1.default.fork();
    });
}
else {
    // Start server and perform other tasks
    (0, server_1.startServer)();
    (0, ctrl_connection_1.initiateDeviceConnections)();
    process.on("message", async (message) => {
        if (message.type === "request") {
            serverLogger_1.serverLogger.error("message received to the worker!");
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
                serverLogger_1.serverLogger.error("Message sent to the primary!");
            }
        }
    });
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDZEQUF5RjtBQUV6RixzREFBOEI7QUFDOUIseUVBQTBFO0FBQzFFLDZFQUFvRjtBQUVwRix1RUFBb0U7QUFDcEUseUNBQTJDO0FBRTNDLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztBQUN0QyxNQUFNLE9BQU8sR0FBRyxFQUFFLENBQUM7QUFFbkIsSUFBSSxpQkFBTyxDQUFDLFNBQVMsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsS0FBSyxZQUFZLEVBQUUsQ0FBQztJQUNoRSwyQkFBWSxDQUFDLElBQUksQ0FBQyxpREFBaUQsSUFBSSxVQUFVLE9BQU8sQ0FBQyxHQUFHLFFBQVEsT0FBTyxhQUFhLENBQUMsQ0FBQztJQUMxSCxpQkFBTyxDQUFDLGdCQUFnQixHQUFHLGlCQUFPLENBQUMsUUFBUSxDQUFDO0lBQzVDLGVBQWU7SUFDZixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7UUFDbEMsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNoQixDQUFDO0lBRUQsbUNBQW1DO0lBQ25DLGlCQUFPLENBQUMsRUFBRSxDQUFDLFNBQVMsRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLE9BQU8sRUFBRSxFQUFFO1FBQy9DLElBQUksT0FBTyxDQUFDLElBQUksS0FBSyxTQUFTLEVBQUUsQ0FBQztZQUNoQyxJQUFJLENBQUMsT0FBTyxDQUFDLFdBQVcsRUFBRSxDQUFDO2dCQUMxQixNQUFPLENBQUMsSUFBSSxDQUFDO29CQUNaLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRztvQkFDaEIsS0FBSyxFQUFFLE9BQU87b0JBQ2QsT0FBTyxFQUFFLDJCQUEyQjtvQkFDcEMsRUFBRSxFQUFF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