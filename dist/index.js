"use strict";
/**
 * @file Entry point for Fuel-Server. The script initiates clustering if running in a production environment.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_connection_1 = require("./src/controllers/event/ctrl-connection");
const cluster_1 = __importDefault(require("cluster"));
const archiveLogger_1 = require("./src/middleware/logger/archiveLogger");
// Imports
const os_1 = __importDefault(require("os"));
const serverLogger_1 = require("./src/middleware/logger/serverLogger");
const server_1 = require("./src/server");
// Fetch Configuration
const port = process.env.PORT || 3001;
const totalCPUs = os_1.default.cpus().length;
/**
 * Checks if the current process is the Primary and if the environment is production.
 * If so, forks worker processes. Otherwise, starts the server.
 */
if (cluster_1.default.isPrimary && process.env.NODE_ENV === "production") {
    /**
     * Log information about the Primary process.
     */
    serverLogger_1.serverLogger.info(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${totalCPUs} CPU Cores.`);
    /**
     * Forks worker processes for each CPU core.
     */
    for (let i = 0; i < totalCPUs; i++) {
        cluster_1.default.fork();
    }
    let onlineWorkerCount = 0;
    cluster_1.default.on("online", (worker) => {
        onlineWorkerCount++;
        if (onlineWorkerCount === totalCPUs) {
            // All workers are online, run your post-setup function here
            /**
             * Log Archival Cron Job - Runs on Midnight daily, uploads all logs to S3 and deletes the logs
             */
            (0, archiveLogger_1.handleLogArchival)();
            /**
             * Server On Start, Update Device Status to Available.
             */
            (0, ctrl_connection_1.initiateDeviceConnections)();
        }
    });
    /**
     * Listen for exit events on worker processes and fork a new one upon exit.
     * @param {any} worker - The worker that died
     * @param {number} code - Exit code
     * @param {string} signal - The signal that killed the process
     */
    cluster_1.default.on("exit", (worker, code, signal) => {
        serverLogger_1.serverLogger.info(`Worker PID:${worker.process.pid} died, Instantiating another Worker.`);
        cluster_1.default.fork();
    });
}
else {
    /**
     * Start the server when not in production or when it's a forked worker process.
     */
    (0, server_1.startServer)();
    (0, archiveLogger_1.handleLogArchival)();
    (0, ctrl_connection_1.initiateDeviceConnections)();
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsNkVBQTZHO0FBRTdHLHNEQUE4QjtBQUM5Qix5RUFBMEU7QUFDMUUsVUFBVTtBQUNWLDRDQUFvQjtBQUNwQix1RUFBb0U7QUFDcEUseUNBQTJDO0FBRTNDLHNCQUFzQjtBQUN0QixNQUFNLElBQUksR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksSUFBSSxJQUFJLENBQUM7QUFDdEMsTUFBTSxTQUFTLEdBQUcsWUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLE1BQU0sQ0FBQztBQUVuQzs7O0dBR0c7QUFDSCxJQUFJLGlCQUFPLENBQUMsU0FBUyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVksRUFBRTtJQUMvRDs7T0FFRztJQUNILDJCQUFZLENBQUMsSUFBSSxDQUFDLGlEQUFpRCxJQUFJLFVBQVUsT0FBTyxDQUFDLEdBQUcsUUFBUSxTQUFTLGFBQWEsQ0FBQyxDQUFDO0lBRTVIOztPQUVHO0lBQ0gsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFNBQVMsRUFBRSxDQUFDLEVBQUUsRUFBRTtRQUNuQyxpQkFBTyxDQUFDLElBQUksRUFBRSxDQUFDO0tBQ2Y7SUFFRCxJQUFJLGlCQUFpQixHQUFHLENBQUMsQ0FBQztJQUUxQixpQkFBTyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxNQUFNLEVBQUUsRUFBRTtRQUMvQixpQkFBaUIsRUFBRSxDQUFDO1FBQ3BCLElBQUksaUJBQWlCLEtBQUssU0FBUyxFQUFFO1lBQ3BDLDREQUE0RDtZQUM1RDs7ZUFFRztZQUNILElBQUEsaUNBQWlCLEdBQUUsQ0FBQztZQUNwQjs7ZUFFRztZQUNILElBQUEsMkNBQXlCLEdBQUUsQ0FBQztTQUM1QjtJQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0g7Ozs7O09BS0c7SUFDSCxpQkFBTyxDQUFDLEVBQUUsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxNQUFXLEVBQUUsSUFBWSxFQUFFLE1BQWMsRUFBRSxFQUFFO1FBQ2hFLDJCQUFZLENBQUMsSUFBSSxDQUFDLGNBQWMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxHQUFHLHNDQUFzQyxDQUFDLENBQUM7UUFDMUYsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNoQixDQUFDLENBQUMsQ0FBQztDQUNIO0tBQU07SUFDTjs7T0FFRztJQUNILElBQUEsb0JBQVcsR0FBRSxDQUFDO0lBQ2QsSUFBQSxpQ0FBaUIsR0FBRSxDQUFDO0lBQ3BCLElBQUEsMkNBQXlCLEdBQUUsQ0FBQztDQUM1QiJ9