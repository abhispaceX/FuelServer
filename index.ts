import { findWebsocketClient, sendWEBSOCKETMessage } from "./src/controllers/websockets";

import cluster from "cluster";
import { handleLogArchival } from "./src/middleware/logger/archiveLogger";
import { initiateDeviceConnections } from "./src/controllers/event/ctrl-connection";
import os from "os";
import { serverLogger } from "./src/middleware/logger/serverLogger";
import { startServer } from "./src/server";

const port = process.env.PORT || 3001;
const numCPUs = 10;

if (cluster.isPrimary && process.env.NODE_ENV === "production") {
	serverLogger.info(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`);
	cluster.schedulingPolicy = cluster.SCHED_RR;
	// Fork workers
	for (let i = 0; i < numCPUs; i++) {
		cluster.fork();
	}

	// Listen for messages from workers
	cluster.on("message", async (worker, message) => {
		if (message.type === "request") {
			if (!message.receiverPID) {
				worker!.send({
					pid: process.pid,
					topic: "error",
					message: "No Receiver PID was sent!",
					id: message.id,
				});
				return; //! If you want to send to all processes from a worker, then remove the return and don't send ReceiverPID.
				try {
					const responsePromises = Object.values(cluster.workers!)
						.filter((e) => e && e.process.pid !== worker.process.pid)
						.map((otherWorker) => {
							return new Promise((resolve, reject) => {
								let timeout: Record<string, any> = {
									value: undefined,
								};
								const messageHandler = (worker: any, response: any) => {
									if (response.id === message.id) {
										clearTimeout(timeout.value);
										cluster!.off("message", messageHandler);
										serverLogger.error(`Message received from the process ${message.senderPID}. Message is ${response}`);
										resolve(response);
									}
								};
								timeout.value = setTimeout(() => {
									cluster!.off("message", messageHandler);
									reject({
										reason: "No response was received!",
									});
								}, 60000);
								cluster!.on("message", messageHandler);
								otherWorker?.send(message);
								serverLogger.error(`Message sent to the process ${otherWorker?.process.pid}. Message is ${message}`);
							});
						});
					let responses = await Promise.all(responsePromises);
					let responseProcess = Object.values(cluster.workers!).find((e) => e && e.process.pid === worker.process.pid);
					if (responseProcess) {
						responseProcess!.send({
							pid: process.pid,
							topic: "response",
							message: responses,
							id: message.id,
						});
					}
				} catch (err) {
					let responseProcess = Object.values(cluster.workers!).find((e) => e && e.process.pid === worker.process.pid);
					if (responseProcess) {
						responseProcess!.send({
							pid: process.pid,
							topic: "error",
							message: err,
							id: message.id,
						});
					}
				}
			} else {
				try {
					let receiverProcess = Object.values(cluster.workers!).find((e) => e && e.process.pid === message.receiverPID);
					if (receiverProcess) {
						const response: any = await new Promise((resolve, reject) => {
							let timeout: Record<string, any> = {
								value: undefined,
							};
							const messageHandler = (worker: any, response: any) => {
								if (response.id === message.id && response.type === "response") {
									clearTimeout(timeout.value);
									cluster!.off("message", messageHandler);
									resolve(response);
								}
							};
							timeout.value = setTimeout(() => {
								cluster!.off("message", messageHandler);
								reject({
									reason: "No response was received!",
								});
							}, 60000);
							cluster!.on("message", messageHandler);
							receiverProcess!.send(message);
						});
						let responseProcess = Object.values(cluster.workers!).find((e) => e && e.process.pid === worker.process.pid);
						if (responseProcess) {
							responseProcess.send({
								pid: process.pid,
								topic: "response",
								message: response.message,
								id: message.id,
							});
						}
					} else {
						worker.send({
							pid: process.pid,
							topic: "error",
							message: "The requested process is unavailable",
							id: message.id,
						});
					}
				} catch (err) {
					let responseProcess = Object.values(cluster.workers!).find((e) => e && e.process.pid === worker.process.pid);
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
			serverLogger.error(`Received message from worker ${worker.id}: ${message}`);
		}
	});

	// Track online workers
	let onlineWorkerCount = 0;

	// When a worker is online, perform post-setup tasks
	cluster.on("online", (worker) => {
		onlineWorkerCount++;
		if (onlineWorkerCount === numCPUs) {
			handleLogArchival();
			initiateDeviceConnections();
		}
	});

	// When a worker exits, fork a new one
	cluster.on("exit", (worker, code, signal) => {
		serverLogger.info(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`);
		cluster.fork();
	});
} else {
	// Start server and perform other tasks
	startServer();
	initiateDeviceConnections();

	process.on("message", async (message: any) => {
		if (message.type === "request") {
			serverLogger.error("message received to the worker!");
			let response: any = {
				status: "failed",
			};
			if (message.topic === "websocket") {
				const wsClient = global.webSocketClients.find((e: any) => {
					return e.id.toString() === message.payload.device?.id;
				});
				if (wsClient) {
					response = {
						status: "success",
						response: await sendWEBSOCKETMessage(wsClient.ws, message.payload.message, message.payload.device),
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
				serverLogger.error("Message sent to the primary!");
			}
		}
	});
}
