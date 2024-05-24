const cron = require("node-cron");

import { initiateDeviceConnections } from "./src/controllers/event/ctrl-connection";
import cluster from "cluster";
import { serverLogger } from "./src/middleware/logger/serverLogger";
import { startServer } from "./src/server";
import { sendWEBSOCKETMessage } from "./src/controllers/websockets";
import { v4 as uuidv4 } from "uuid";
import "./types/global"
import path from "path";
import { uploadFilesRecursivelyToS3 } from "./src/middleware/logger/archiveLogger";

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
				//? Send a message to all the processes.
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
				{
					//? Send a message to a specific processes.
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
			}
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
			}
		}
	});
}

export function handleLogArchival() {
	const projectRoot = path.join(__dirname, `./logs`);
	// Schedule the task to run daily at midnight
	cron.schedule("0 0 * * *", () => {
		uploadFilesRecursivelyToS3(projectRoot, "fus-archived-logs");
	});
}

export function generateMessageId(workerId: any) {
	const timestamp = Date.now(); // Current timestamp in milliseconds
	const uuid = uuidv4(); // Generate a UUID
	return `${workerId}-${timestamp}-${uuid}`;
}

export async function sendAndAwaitForResponseFromAllProcesses(message: any) {
	serverLogger.error(`The cluster is ${cluster.isPrimary ? "Primary" : "Worker"}.`);
	if (cluster.isWorker) {
		// Wait for responses from all workers
		const responsePromises = new Promise((resolve, reject) => {
			let timeout: Record<string, any> = {
				value: undefined,
			};
			let msgId: Record<string, any> = {
				value: generateMessageId(cluster.worker!.id),
			};
			const messageHandler = (response: any) => {
				if (response.topic === "response" && response.id === msgId.value) {
					clearTimeout(timeout.value);
					process!.off("message", messageHandler);
					resolve(response);
				}
			};
			timeout.value = setTimeout(() => {
				process!.off("message", messageHandler);
				reject({
					reason: "No response was received!",
				});
			}, 65000);
			process!.on("message", messageHandler);
			cluster.worker!.send({
				senderPID: process.pid,
				topic: "websocket",
				receiverPID: null,
				type: "request",
				payload: message,
				id: msgId.value,
			});
			serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
		});

		return await responsePromises;
	} else {
		throw new Error("Is not a primary cluster!");
	}
}

export async function sendAndAwaitForResponseFromSingleProcess(message: any, receiverPID: any) {
	if (cluster.isWorker) {
		// Wait for responses from all workers
		const responsePromises = new Promise((resolve, reject) => {
			let timeout: Record<string, any> = {
				value: undefined,
			};
			let msgId: Record<string, any> = {
				value: generateMessageId(cluster.worker!.id),
			};
			const messageHandler = (response: any) => {
				if (response.topic === "response" && response.id === msgId.value) {
					clearTimeout(timeout.value);
					process!.off("message", messageHandler);
					resolve(response);
				}
			};
			timeout.value = setTimeout(() => {
				process!.off("message", messageHandler);
				reject({
					reason: "No response was received!",
				});
			}, 65000);
			process!.on("message", messageHandler);
			cluster.worker!.send({
				senderPID: process.pid,
				receiverPID: receiverPID,
				topic: "websocket",
				type: "request",
				payload: message,
				id: msgId.value,
			});
			serverLogger.error(`Message sent to the process ${process.pid}. Message is ${message}`);
		});

		return await responsePromises;
	} else {
		serverLogger.error("Is not a primary cluster!");
		throw new Error("Is not a primary cluster!");
	}
}
