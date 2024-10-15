//Initialize Context Env Variables
import dotenv from "dotenv";
import apm from 'elastic-apm-node';

dotenv.config();

//Initialize APM Service
apm.start({
	serverUrl: process.env.HALO_APM_URL,
	secretToken: process.env.HALO_APM_SECRET,
	serviceName: `${process.env.APPLICATION_CODE}-${process.env.ORGANIZATION_NAME}-${process.env.SERVER_NAME}`,
	environment: process.env.NODE_ENV || "development",
	active: true,
	logLevel: "off",
	transactionSampleRate: 0.33,
	captureHeaders: true,
	captureBody: "errors",
	disableInstrumentations: ["http2"],
	captureExceptions: true,
	ignoreUrls: ["/health", "/static"],
	ignoreUserAgents: ["curl", "pingdom"],
	serverTimeout: "30s",
});

//Initialize Server Specific Packages
import cluster from "cluster";
import { v4 as uuidv4 } from "uuid";
import { startServer } from "./src/server";
import { serverLogger } from "./src/core/utils/logger/serverLogger";
import { deActivateDeviceConnections, initiateDeviceConnections } from "./src/core/controllers/event/ctrl-connection";
import { sendWEBSOCKETMessage } from "./src/core/controllers/websockets";
import { uploadFilesRecursivelyToS3 } from "./src/core/utils/logger/archiveLogger";

//Initialize Global Express Types
import "./types/global";
import { ErrorCodes, ServerError } from "./src/core/utils/errors/errorHandler";
import { handleLogArchival } from "./src/core/cron/logArchiver";
import { handleLicenseValidation } from "./src/core/cron/validateLicense";
import os from "os";
import { bootLoader } from "@/core/boot";
import { Application } from "express";
import path from "path";
import fs from "fs";

interface RouteInfo {
	method: string;
	allow: boolean;
	params: Record<string, any>;
}

interface RouteManifest {
	[path: string]: RouteInfo;
}

interface ParamManifest {
	[param: string]: string[];
}

function cleanRoutePath(path: string, layer?: any): string {
	const keyname = (layer && layer.keys.length > 0) ? `:${layer.keys[0]?.name}` : ''
	return path
		.replace(/^\/\^\\\/\^/, '') // Remove leading /^\/^
		.replace(/\\\/\?\(\?\=\\\/\|\$\)\/i$/, '') // Remove trailing \/?((?=\/|$))/i
		.replace(/\^\\\//g, '') // Remove ^\/
		.replace(/\\\//g, '/') // Replace \/ with /
		.replace(/\/\^/g, '/') // Replace /^ with /
		.replace(/\(\?:\(([^\)]+)\)\)/g, keyname) // Replace (?:(...)) with :...
		.replace(/\(([^\)]+)\)/g, keyname) // Replace (...) with :...
		.replace(/\/+/g, '/') // Replace multiple consecutive slashes with a single slash
		// .replace(/\/$/, '') // Remove trailing slash
		.replace(/\?/g, '') // Remove question marks
		.replace(/\+/g, '') // Remove plus signs
		.replace(/\*/g, '') // Remove asterisks
		.replace(/\[|\]/g, ''); // Remove square brackets
}

function getRoutes(app: Application, basePath: string = ''): { routes: RouteManifest, params: ParamManifest } {
	const routes: RouteManifest = {};
	const params: ParamManifest = {};
	function processLayer(layer: any, parentPath: string = ''): void {
		if (layer.route) {
			// This is a route
			const routePath = cleanRoutePath(parentPath + (layer.route.path || ''));
			const l = layer.route.stack;
			Object.keys(layer.route.methods).forEach((method) => {
				if (layer.route.methods[method]) {
					const paramMatches = routePath.match(/:\w+(\/|$)/g) || [];
					const internalRouteParams = {}
					paramMatches.forEach(param => {
						const paramName = param.replace(/^:/, '').replace(/\/$/, '');
						params[paramName] = ["*"];
						internalRouteParams[paramName] = ["*"];
					});
					routes[routePath] = {
						method: method.toUpperCase(),
						allow: true,
						params: internalRouteParams
					};
				}
			});
		} else if (layer.name === 'router') {
			// This is a nested router
			const routerPath = cleanRoutePath(parentPath + layer.regexp.toString(), layer);
			layer.handle.stack.forEach((stackItem: any) => processLayer(stackItem, routerPath));
		}
	}

	// Process the main app's stack
	if (app._router && app._router.stack) {
		app._router.stack.forEach((layer: any) => processLayer(layer, basePath));
	}

	return { routes, params };
}

function generateManifest(app: Application, outputPath: string): void {
	const manifest = getRoutes(app).routes;
	const params = getRoutes(app).params;
	// Ensure the directory exists
	const dir = path.dirname(outputPath);
	if (!fs.existsSync(dir)) {
		fs.mkdirSync(dir, { recursive: true });
	}

	// Write the manifest to the specified file
	fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
	fs.writeFileSync(outputPath.replace(".json", "-params.json"), JSON.stringify(params));
	serverLogger.trace(`API Route Manifest Generated. ${Object.keys(manifest).length} Routes Found.`);
}


//Constants for Cluster
const port = process.env.PORT || 3001;
const numCPUs = os.cpus().length;

try {
	//Spool Cluster Logic
	if (cluster.isPrimary && process.env.NODE_ENV === "production") {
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
			.catch(() => {
				serverLogger.fatal("Integrity compromised, process failed, contact Wavefuel Solutions for further help.");
				process.exit(1);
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
			}
		});

		// Track online workers
		let onlineWorkerCount = 0;

		// When a worker is online, perform post-setup tasks
		cluster.on("online", (worker) => {
			onlineWorkerCount++;
			if (onlineWorkerCount === numCPUs) {
				handleLicenseValidation();
				handleLogArchival();
			}
		});

		// When a worker exits, fork a new one
		cluster.on("exit", (worker, code, signal) => {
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

		cluster.on("error", (error) => {
			serverLogger.fatal(`Cluster Error: ${error}`);
		});
	} else {
		let manifestCount = 0;
		if (process.env.NODE_ENV === "production") {
			bootLoader(false)
				.then(() => {
					serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
					// Start server and perform other tasks
					let server = startServer();
					if (manifestCount === 0) {
						const outputPath = path.resolve(__dirname, './config', 'apiRouteManifest.json');
						generateManifest(server, outputPath);
						manifestCount = 1
					}
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`);
				});
		} else {
			bootLoader(true)
				.then(() => {
					serverLogger.trace(`Fuel-Server Process is running on PORT:${port} | PID:${process.pid}.`);
					// Start server and perform other tasks
					let server = startServer();
					if (manifestCount === 0) {
						const outputPath = path.resolve(__dirname, './config', 'apiRouteManifest.json');
						generateManifest(server, outputPath);
						manifestCount = 1
					}
				})
				.catch((err) => {
					serverLogger.fatal(`Integrity compromised, process failed, contact Wavefuel Solutions for further help. ${err}`);
				});
		}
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
} finally {
	initiateDeviceConnections();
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
	await deActivateDeviceConnections();
	// Any other cleanup operations...
};

const performGracefulShutdown = async (reason: string) => {
	serverLogger.fatal(`Initiating graceful shutdown due to: ${reason}`);
	await gracefulShutdown(reason);
	serverLogger.fatal(`Graceful shutdown completed for: ${reason}`);
	process.exit(1);
};

process.on("unhandledRejection", async (reason: any, promise: Promise<any>) => {
	serverLogger.fatal(`Cluster Process, Unhandled Rejection at: ${reason.message} -- ${reason.stack}`, { operation: "UNHANDLED_REJECTION", promise, reason });
	await performGracefulShutdown('unhandledRejection');
});

process.on("uncaughtException", async (error: Error) => {
	serverLogger.fatal(`Cluster Process, Uncaught Exception: ${error.message}`, { operation: "UNHANDLED_EXCEPTIONS", error });
	await performGracefulShutdown('uncaughtException');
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

process.on('SIGINT', async () => {
	await performGracefulShutdown('SIGINT');
});

process.on('SIGTERM', async () => {
	await performGracefulShutdown('SIGTERM');
});