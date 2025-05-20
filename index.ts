import { config } from "@/core/boot/configValidator";
import { apmService } from "@/core/elastic/apm";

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
import { initializeHttpIOTRules } from "./src/core/controllers/mqtt/ctrl-iot-rule";
import { gracefulShutdownQueueWorkers, initializeQueueSystem } from "@/core/queue/queueHandler";
//Constants for Cluster
const port = config.PORT || 3001;
const numCPUs = config.NODE_COUNT ? Math.min(config.NODE_COUNT, os.cpus().length) : os.cpus().length;
const outputPath = path.resolve(__dirname, "./src/core/manifest", `${config.WAVEFUEL.APPLICATION_CODE}-apiRouteManifest.json`);

// At the top of the file, add a shutdown flag for the primary process
let isClusterShuttingDown = false;

try {
	//Spool Cluster Logic
	if (config.NODE_ENV === "production") {
		// Track online workers
		let onlineWorkerCount = 0;
		if (cluster.isPrimary) {
			cluster.schedulingPolicy = cluster.SCHED_RR;
			// Fork workers
			bootLoader(true, "fus")
				.then(async () => {
					// if (config.ORGANIZATION) {
					await serverLogger.trace(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${numCPUs} CPU Cores.`, {
						operation: "BOOT",
						indexPrefix: "SYSTEM",
					});

					for (let i = 0; i < numCPUs; i++) {
						cluster.fork();
					}
					// } else {
					// 	serverLogger.fatal("Something went wrong during initialization of the application, could not Authenticate Organization.", {
					// 		operation: "BOOT",
					// 		indexPrefix: "SYSTEM",
					// 	});
					// 	process.exit(1);
					// }
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help: ${err.message}`, {
						operation: "BOOT",
						indexPrefix: "SYSTEM",
					});
					process.exit(1);
				})
				.finally(async () => {
					initializeRedisPool()
						.then(() => {
							initiateDeviceConnections();
						})
						.catch((err) => {
							serverLogger.fatal(`Error initializing Redis Pool: ${err}`, {
								indexPrefix: "SYSTEM",
								operation: "REDIS",
							});
							process.exit(1);
						});
					await initializeHttpIOTRules();
					await initializeQueueSystem().then(async () => {
						serverLogger.trace("Queue System Instantiated and Connected", { operation: "QUEUE", indexPrefix: "SYSTEM" });
					}).catch(err => {
						serverLogger.error(`Failed to initialize queue system: ${err.message}`, {
							operation: "QUEUE",
							indexPrefix: "SYSTEM",
							...(err?.message ? { errorMessage: err.message } : { error: err }),
						});
						// Continue server startup even if queue initialization fails
						// The queue functions will throw appropriate errors when used
					});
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
						//handleLicenseValidation();
						if (!config.HALO.DISABLE_LOG_FILE_TRANSPORT) {
							handleLogArchival();
						}
						serverLogger.info(`Fuel-Server has been initialized on PORT:${port} with ${onlineWorkerCount} Workers on ${numCPUs} cores.`, {
							indexPrefix: "SYSTEM",
							operation: "BOOT",
						});
					}
				} else if (message.type === "clusterStatsRequest") {
					worker.send({
						type: "clusterStatsResponse",
						stats: {
							totalWorkers: Object.keys(cluster.workers || {}).length || 0,
							workerInfo: Object.values(cluster.workers || {}).map(worker => ({
								id: worker?.id,
								pid: worker?.process.pid,
								isDead: worker?.isDead(),
								isConnected: worker?.isConnected()
							})),
							primaryPid: process.pid,
							uptime: process.uptime(),
							memoryUsage: process.memoryUsage(),
							cpuUsage: process.cpuUsage()
						}
					});
				}
			});
			// When a worker exits, fork a new one
			cluster.on("exit", (worker, code, signal) => {
				// Don't spawn new workers if we're shutting down
				if (isClusterShuttingDown) {
					serverLogger.info(`Worker ${worker.process.pid} exited during shutdown`, {
						indexPrefix: "SYSTEM",
						operation: "SHUTDOWN",
						context: { worker: { id: worker.id, pid: worker.process.pid }, code, signal },
					});
					return;
				}

				onlineWorkerCount--;
				serverLogger.debug(`Worker PID:${worker.process.pid} died. Instantiating another Worker.`, {
					indexPrefix: "SYSTEM",
					operation: "BOOT",
					context: { worker: { id: worker.id, pid: worker.process.pid }, code, signal },
				});

				bootLoader(false, "fus")
					.then(() => {
						if (!isClusterShuttingDown) {  // Double check before forking
							cluster.fork();
						}
					})
					.catch(() => {
						serverLogger.fatal("Integrity compromised, process failed, contact Wavefuel Solutions for further help.", {
							operation: "BOOT",
							indexPrefix: "SYSTEM",
						});
					});
			});
			//when a worker has an error, log it
			cluster.on("error", (error) => {
				serverLogger.fatal(`Cluster Error: ${error}`, {
					indexPrefix: "SYSTEM",
					operation: "BOOT",
				});
			});
		} else {
			bootLoader(false, "fus")
				.then(async () => {
					serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`, {
						indexPrefix: "SYSTEM",
						operation: "BOOT",
					});

					try {
						// Start server and perform other tasks
						cluster["server"] = startServer();
						if (cluster.worker && !global.isShuttingDown) {
							try {
								cluster.worker.send({
									type: "boot_complete",
								});
							} catch (err: any) {
								// Ignore EPIPE errors during shutdown
								if (err.code !== 'EPIPE') {
									throw err;
								}
							}
						}
					} catch (err) {
						serverLogger.error(`Error during worker initialization: ${err}`, {
							indexPrefix: "SYSTEM",
							operation: "BOOT",
						});
					}
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`, {
						indexPrefix: "SYSTEM",
						operation: "BOOT",
					});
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
				} else if (message.type === "clusterStatsResponse") {
					global.clusterStats = message.stats;
				} else if (message.type === "clusterStatsUpdate") {
					// Store the latest stats in global for health checker to access
					global.clusterStats = message.stats;
				} else if (message.type === "shutdown") {
					// Set global shutdown flag to prevent accepting new connections
					global.isShuttingDown = true;
					serverLogger.info(`Worker ${process.pid} received shutdown signal`, {
						indexPrefix: "SYSTEM",
						operation: "SHUTDOWN"
					});
				}
			});
		}
	} else {
		bootLoader(true, "fus")
			.then(() => {
				serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`, {
					operation: "BOOT",
					indexPrefix: "SYSTEM",
				});
				// Start server and perform other tasks
				let server = startServer();
				generateManifest(server, outputPath);
			})
			.catch((err) => {
				serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`, {
					operation: "BOOT",
					indexPrefix: "SYSTEM",
				});
			})
			.finally(async () => {
				initializeRedisPool()
					.then(() => {
						initiateDeviceConnections();
					})
					.catch((err) => {
						serverLogger.fatal(`Error initializing Redis Pool: ${err}`, {
							indexPrefix: "REDIS",
							operation: "BOOT",
						});
						process.exit(1);
					});
				await initializeHttpIOTRules();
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
	serverLogger.fatal(`Cluster Process Exited, due to an error: ${err}`, {
		indexPrefix: "SYSTEM",
		operation: "BOOT",
	});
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
				indexPrefix: "SYSTEM",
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
			serverLogger.trace(`Message forwarded from Worker: ${process.pid}, to Workers: ${receiverPID}.`, {
				indexPrefix: "SYSTEM",
				operation: "CLUSTER",
			});
		});

		return await responsePromises;
	} else {
		throw new ServerError("Invalid worker, message tried to be sent through the master process.", ErrorCodes.INTERNAL_SERVER_ERROR);
	}
}

export async function checkWebsocketConnectionAcrossWorkers(deviceId: string) {
	if (config.NODE_ENV === "production") {
		if (cluster.isWorker) {
			// Wait for responses from all workers
			const responses: any = await sendAndAwaitForResponseFromAllProcesses({
				topic: "checkWebsocket",
				deviceId: deviceId,
			});

			// Analyze responses from all workers
			if (responses && responses.message) {
				const connectedWorkers = responses.message
					.filter((response: any) => response.message.isConnected)
					.map((response: any) => response.message.workerPid);

				return {
					isConnected: connectedWorkers.length > 0,
					connectedWorkers: connectedWorkers,
					totalWorkers: responses.message.length,
				};
			}

			return {
				isConnected: false,
				connectedWorkers: [],
				totalWorkers: 0,
			};
		} else {
			throw new ServerError("Invalid worker, message tried to be sent through the master process.", ErrorCodes.INTERNAL_SERVER_ERROR);
		}
	} else {
		return {
			isConnected: false,
			connectedWorkers: [],
		};
	}
}


const gracefulShutdown = async (signal: string) => {
	serverLogger.info(`Received ${signal}, closing server...`, {
		indexPrefix: "SYSTEM",
		operation: "SHUTDOWN",
	});

	try {
		await Promise.all([
			await gracefulShutdownQueueWorkers(),
			await deActivateDeviceConnections(),
			drainRedisPool(),
			apmService.flush()
		]);
		serverLogger.info(`Graceful shutdown completed for: ${signal}`, {
			indexPrefix: "SYSTEM",
			operation: "SHUTDOWN",
		});
	} catch (err) {
		serverLogger.error(`Error during graceful shutdown: ${err}`, {
			indexPrefix: "SYSTEM",
			operation: "ERROR",
		});
	}
};

const performGracefulShutdown = async (reason: string) => {
	serverLogger.fatal(`Initiating graceful shutdown due to: ${reason}`, {
		indexPrefix: "SYSTEM",
		operation: "SHUTDOWN",
	});
	const forceExitTimeout = setTimeout(() => {
		serverLogger.fatal(`Worker PID: ${process.pid}, forcing exit after 30s timeout`, {
			indexPrefix: "SYSTEM",
			operation: "SHUTDOWN",
		});
		process.exit(1);
	}, 30000);
	await gracefulShutdown(reason);
	clearTimeout(forceExitTimeout);
	serverLogger.fatal(`Graceful shutdown completed for: ${reason}`, {
		indexPrefix: "SYSTEM",
		operation: "SHUTDOWN",
	});
	process.exit(1);
};

process.on("unhandledRejection", async (reason: any, promise: Promise<any>) => {
	serverLogger.fatal(`Cluster Process, Unhandled Rejection at: ${reason.message} -- ${reason.stack}`, {
		indexPrefix: "SYSTEM",
		operation: "UNHANDLED_REJECTION",
		promise,
		reason,
	});
	await performGracefulShutdown("unhandledRejection");
});

process.on("uncaughtException", async (error: Error) => {
	serverLogger.fatal(`Cluster Process, Uncaught Exception: ${error.message}`, {
		indexPrefix: "SYSTEM",
		operation: "UNHANDLED_EXCEPTIONS",
		error,
	});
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

if (cluster.isPrimary) {
	const shutdownPrimary = async (signal: string) => {
		isClusterShuttingDown = true;  // Set shutdown flag

		serverLogger.info(`Primary process received ${signal}, shutting down workers...`, {
			indexPrefix: "SYSTEM",
			operation: "SHUTDOWN"
		});

		// Notify all workers to stop accepting new connections
		for (const id in cluster.workers) {
			const worker = cluster.workers[id];
			try {
				worker?.send({ type: 'shutdown' });
			} catch (err: any) {
				// Ignore EPIPE errors during shutdown
				if (err.code !== 'EPIPE') {
					serverLogger.error(`Error sending shutdown to worker ${id}:`, {
						indexPrefix: "SYSTEM",
						operation: "SHUTDOWN",
						...(err?.message ? { errorMessage: err.message } : { error: err }),
					});
				}
			}
		}

		// Wait for workers to exit gracefully
		await new Promise<void>((resolve) => {
			const timeout = setTimeout(() => {
				serverLogger.warn('Force killing workers after timeout', {
					indexPrefix: "SYSTEM",
					operation: "SHUTDOWN"
				});
				for (const id in cluster.workers) {
					cluster.workers[id]?.kill('SIGKILL');
				}
				resolve();
			}, 31000); // Slightly longer than worker timeout

			cluster.on('exit', (worker, code, signal) => {
				if (Object.keys(cluster.workers || {}).length === 0) {
					clearTimeout(timeout);
					resolve();
				}
			});
		});

		// Perform primary process cleanup
		await Promise.all([
			gracefulShutdownQueueWorkers(),
			deActivateDeviceConnections(),
			drainRedisPool(),
			apmService.flush()
		]);

		process.exit(0);
	};

	process.on('SIGTERM', () => shutdownPrimary('SIGTERM'));
	process.on('SIGINT', () => shutdownPrimary('SIGINT'));

	// Add a function to broadcast cluster stats to all workers periodically
	function broadcastClusterStats() {
		if (!isClusterShuttingDown && cluster.isPrimary) {
			const stats = {
				totalWorkers: Object.keys(cluster.workers || {}).length || 0,
				workerInfo: Object.values(cluster.workers || {}).map(worker => ({
					id: worker?.id,
					pid: worker?.process.pid,
					isDead: worker?.isDead(),
					isConnected: worker?.isConnected()
				})),
				primaryPid: process.pid,
				uptime: process.uptime(),
				memoryUsage: process.memoryUsage(),
				cpuUsage: process.cpuUsage(),
				timestamp: Date.now()
			};

			// Send to all workers
			Object.values(cluster.workers || {}).forEach(worker => {
				try {
					worker?.send({
						type: "clusterStatsUpdate",
						stats: stats
					});
				} catch (err: any) {
					// Ignore EPIPE errors during shutdown
					if (err.code !== 'EPIPE') {
						serverLogger.error(`Error sending stats to worker ${worker?.id}`, {
							indexPrefix: "SYSTEM",
							operation: "CLUSTER_STATS"
						});
					}
				}
			});

			// Schedule next update
			setTimeout(broadcastClusterStats, 300000); // Update every 5 seconds
		}
	}

	// Start broadcasting stats after cluster is ready
	if (cluster.isPrimary) {
		cluster.on("online", (worker) => {
			// Start broadcasting stats once we have at least one worker
			if (Object.keys(cluster.workers || {}).length >= 1) {
				broadcastClusterStats();
			}
		});
	}
}

// Add a function to get cluster stats from any worker
export async function getClusterStats() {
	// If we already have stats cached and they're recent (less than 10 seconds old)
	if (global.clusterStats &&
		global.clusterStats.timestamp &&
		(Date.now() - global.clusterStats.timestamp) < 10000) {
		return global.clusterStats;
	}

	// Otherwise request fresh stats from primary
	if (cluster.isWorker) {
		return new Promise((resolve, reject) => {
			const msgId = generateMessageId(cluster.worker!.id);
			const timeout = setTimeout(() => {
				process.off("message", messageHandler);
				reject(new Error("Cluster stats request timed out"));
			}, 5000);

			const messageHandler = (response: any) => {
				if (response.type === "clusterStatsResponse") {
					clearTimeout(timeout);
					process.off("message", messageHandler);
					global.clusterStats = response.stats;
					resolve(response.stats);
				}
			};

			process.on("message", messageHandler);

			try {
				cluster.worker!.send({
					type: "clusterStatsRequest",
					id: msgId
				});
			} catch (err) {
				clearTimeout(timeout);
				process.off("message", messageHandler);
				reject(err);
			}
		});
	} else {
		// If called from primary, just return stats directly
		return {
			totalWorkers: Object.keys(cluster.workers || {}).length || 0,
			workerInfo: Object.values(cluster.workers || {}).map(worker => ({
				id: worker?.id,
				pid: worker?.process.pid,
				isDead: worker?.isDead(),
				isConnected: worker?.isConnected()
			})),
			primaryPid: process.pid,
			uptime: process.uptime(),
			memoryUsage: process.memoryUsage(),
			cpuUsage: process.cpuUsage(),
			timestamp: Date.now()
		};
	}
}
