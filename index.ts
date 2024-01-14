/**
 * @file Entry point for Fuel-Server. The script initiates clustering if running in a production environment.
 */

import { initiateDeviceConnections, initiateWebsocketServer } from "./src/controllers/event/ctrl-connection";

import cluster from "cluster";
import { handleLogArchival } from "./src/middleware/logger/archiveLogger";
// Imports
import os from "os";
import { serverLogger } from "./src/middleware/logger/serverLogger";
import { startServer } from "./src/server";

// Fetch Configuration
const port = process.env.PORT || 3001;
const totalCPUs = os.cpus().length;

/**
 * Checks if the current process is the Primary and if the environment is production.
 * If so, forks worker processes. Otherwise, starts the server.
 */
if (cluster.isPrimary && process.env.NODE_ENV === "production") {
	/**
	 * Log information about the Primary process.
	 */
	serverLogger.info(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${totalCPUs} CPU Cores.`);

	/**
	 * Forks worker processes for each CPU core.
	 */
	for (let i = 0; i < totalCPUs; i++) {
		cluster.fork();
	}

	let onlineWorkerCount = 0;

	cluster.on("online", (worker) => {
		onlineWorkerCount++;
		if (onlineWorkerCount === totalCPUs) {
			// All workers are online, run your post-setup function here
			/**
			 * Log Archival Cron Job - Runs on Midnight daily, uploads all logs to S3 and deletes the logs
			 */
			handleLogArchival();
			/**
			 * Server On Start, Update Device Status to Available.
			 */
			initiateDeviceConnections();
		}
	});
	/**
	 * Listen for exit events on worker processes and fork a new one upon exit.
	 * @param {any} worker - The worker that died
	 * @param {number} code - Exit code
	 * @param {string} signal - The signal that killed the process
	 */
	cluster.on("exit", (worker: any, code: number, signal: string) => {
		serverLogger.info(`Worker PID:${worker.process.pid} died, Instantiating another Worker.`);
		cluster.fork();
	});
} else {
	/**
	 * Start the server when not in production or when it's a forked worker process.
	 */
	startServer();
	handleLogArchival();
	initiateDeviceConnections();
}
