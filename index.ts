import "@/core/elastic/apm";

//Initialize Server Specific Packages
import cluster from "cluster";
import { v4 as uuidv4 } from "uuid";
import { startServer } from "./src/server";
import { serverLogger } from "./src/core/utils/logger/serverLogger";
import { deActivateDeviceConnections, initiateDeviceConnections } from "./src/core/controllers/event/ctrl-connection";
import { sendWEBSOCKETMessage } from "./src/core/controllers/websockets";

//Initialize Global Express Types
import "./types/global";
import { ErrorCodes, ServerError } from "./src/core/utils/errors/errorHandler";
import { handleLogArchival } from "./src/core/cron/logArchiver";
import { handleLicenseValidation } from "./src/core/cron/validateLicense";
import os from "os";
import { bootLoader } from "@/core/boot";
import path from "path";
import { generateManifest } from "./src/core/manifest";
import { drainRedisPool, initializeRedisPool } from "@/core/caching/redisConnectionHandler";
import { Application } from "express";
import { createIoTRuleWithHttpAction, getIoTRule } from "@/core/controllers/mqtt/ctrl-iot-rule";

//Constants for Cluster
const port = process.env.PORT || 3001;
const numCPUs = os.cpus().length;
const outputPath = path.resolve(__dirname, "./config", "apiRouteManifest.json");
let server: Application;

try {
	//Spool Cluster Logic
	if (process.env.NODE_ENV === "production") {
		// Track online workers
		let onlineWorkerCount = 0;
		if (cluster.isPrimary) {
			cluster.schedulingPolicy = cluster.SCHED_RR;
			// Fork workers
			bootLoader(true)
				.then(async () => {
					if (process.env.ORGANIZATION) {
						serverLogger.trace(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`, {
							operation: "CONNECT",
						});

						for (let i = 0; i < numCPUs; i++) {
							cluster.fork();
						}
					} else {
						serverLogger.fatal("Something went wrong during initialization of the application, could not Authenticate Organization.");
						process.exit(1);
					}
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help: ${err.message}`);
					process.exit(1);
				})
				.finally(async () => {
					initializeRedisPool()
						.then(() => {
							initiateDeviceConnections();
						})
						.catch((err) => {
							serverLogger.fatal(`Error initializing Redis Pool: ${err}`);
							process.exit(1);
						});
					let httpsRule = await getIoTRule("https_handle_publish_rule");
					if (!httpsRule) {
						await createIoTRuleWithHttpAction({
							ruleType: "url",
							ruleName: `https_handle_publish_rule`,
							sql: `SELECT topic() as topicName, * FROM '#'`,
							url: process.env.FUELSERVERURL + "/hooks/aws/rule/process",
							confirmationUrl: process.env.FUELSERVERURL + "/hooks/aws/rule/process",
							roleArn: "",
							description: "IOT Rule which the devices send message to.",
							targetTopic: undefined,
						});
					}
				});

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
				} else if (message.type === "boot_complete") {
					onlineWorkerCount++;
					if (onlineWorkerCount === 1) {
						worker.send({
							type: "generateManifest",
						});
					}
					if (onlineWorkerCount === numCPUs) {
						handleLicenseValidation();
						handleLogArchival();
						serverLogger.info(`Fuel-Server has been initialized on PORT:${port} with ${onlineWorkerCount} Workers on ${numCPUs} cores.`);
					}
				}
			});
			// When a worker exits, fork a new one
			cluster.on("exit", (worker, code, signal) => {
				onlineWorkerCount--;
				serverLogger.debug(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`, {
					operation: "CLUSTER",
					context: { worker: { id: worker.id, pid: worker.process.pid }, code, signal },
				});
				bootLoader(false)
					.then(() => {
						if (process.env.ORGANIZATION) {
							cluster.fork();
						}
					})
					.catch(() => {
						serverLogger.fatal("Integrity compromised, process failed, contact Wavefuel Solutions for further help.");
					});
			});
			//when a worker has an error, log it
			cluster.on("error", (error) => {
				serverLogger.fatal(`Cluster Error: ${error}`);
			});
		} else {
			bootLoader(false)
				.then(() => {
					serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
					// Start server and perform other tasks
					cluster["server"] = startServer();
					cluster.worker!.send({
						type: "boot_complete",
					});
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`);
				});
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
				} else if (message.type === "generateManifest") {
					generateManifest(cluster["server"], outputPath);
				}
			});
		}
	} else {
		bootLoader(true)
			.then(() => {
				serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
				// Start server and perform other tasks
				let server = startServer();
				generateManifest(server, outputPath);
			})
			.catch((err) => {
				serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`);
			})
			.finally(async () => {
				initializeRedisPool()
					.then(() => {
						initiateDeviceConnections();
					})
					.catch((err) => {
						serverLogger.fatal(`Error initializing Redis Pool: ${err}`);
						process.exit(1);
					});
				let httpsRule = await getIoTRule("https_handle_publish_rule");
				if (!httpsRule) {
					await createIoTRuleWithHttpAction({
						ruleType: "url",
						ruleName: `https_handle_publish_rule`,
						sql: `SELECT topic() as topicName, * FROM '#'`,
						url: process.env.FUELSERVERURL + "/hooks/aws/rule/process",
						confirmationUrl: process.env.FUELSERVERURL + "/hooks/aws/rule/process",
						roleArn: "",
						description: "IOT Rule which the devices send message to.",
						targetTopic: undefined,
					});
				}
			});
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
} catch (err) {
	serverLogger.fatal(`Cluster Process Exited, due to an error: ${err}`);
}

export function generateMessageId(workerId: any) {
	const timestamp = Date.now(); // Current timestamp in milliseconds
	const uuid = uuidv4(); // Generate a UUID
	return `${workerId}-${timestamp}-${uuid}`;
}

export async function sendAndAwaitForResponseFromAllProcesses(message: any) {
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
			serverLogger.trace(`Message forwarded from Worker: ${process.pid}, to all Workers in Cluster.`, {
				operation: "CLUSTER",
				context: { pid: process.pid },
			});
		});
		return await responsePromises;
	} else {
		throw new ServerError("Invalid worker, message tried to be sent through the master process.", ErrorCodes.INTERNAL_SERVER_ERROR);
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
			serverLogger.trace(`Message forwarded from Worker: ${process.pid}, to Workers: ${receiverPID}.`, { operation: "CLUSTER" });
		});

		return await responsePromises;
	} else {
		throw new ServerError("Invalid worker, message tried to be sent through the master process.", ErrorCodes.INTERNAL_SERVER_ERROR);
	}
}

const gracefulShutdown = async (signal: string) => {
	serverLogger.info(`Received ${signal}, closing server...`);

	try {
		await deActivateDeviceConnections();
		drainRedisPool();
		serverLogger.info(`Graceful shutdown completed for: ${signal}`);
	} catch (err) {
		serverLogger.error(`Error during graceful shutdown: ${err}`);
	}
};

const performGracefulShutdown = async (reason: string) => {
	serverLogger.fatal(`Initiating graceful shutdown due to: ${reason}`);
	await gracefulShutdown(reason);
	serverLogger.fatal(`Graceful shutdown completed for: ${reason}`);
	process.exit(1);
};

process.on("unhandledRejection", async (reason: any, promise: Promise<any>) => {
	serverLogger.fatal(`Cluster Process, Unhandled Rejection at: ${reason.message} -- ${reason.stack}`, {
		operation: "UNHANDLED_REJECTION",
		promise,
		reason,
	});
	await performGracefulShutdown("unhandledRejection");
});

process.on("uncaughtException", async (error: Error) => {
	serverLogger.fatal(`Cluster Process, Uncaught Exception: ${error.message}`, { operation: "UNHANDLED_EXCEPTIONS", error });
	await performGracefulShutdown("uncaughtException");
});

/**
 * Exit Handlers
 */
process.on("beforeExit", async (code) => {
	await performGracefulShutdown(`beforeExit with code: ${code}`);
});

process.on("exit", (code) => {
	console.log(`Process exited with code: ${code}`);
});

process.on("SIGINT", async () => {
	await performGracefulShutdown("SIGINT");
});

process.on("SIGTERM", async () => {
	await performGracefulShutdown("SIGTERM");
});
