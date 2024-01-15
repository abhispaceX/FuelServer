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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsNkVBQTZHO0FBRTdHLHNEQUE4QjtBQUM5Qix5RUFBMEU7QUFDMUUsVUFBVTtBQUNWLDRDQUFvQjtBQUNwQix1RUFBb0U7QUFDcEUseUNBQTJDO0FBRTNDLHNCQUFzQjtBQUN0QixNQUFNLElBQUksR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksSUFBSSxJQUFJLENBQUM7QUFDdEMsTUFBTSxTQUFTLEdBQUcsWUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLE1BQU0sQ0FBQztBQUVuQzs7O0dBR0c7QUFDSCxJQUFJLGlCQUFPLENBQUMsU0FBUyxJQUFJLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxLQUFLLFlBQVksRUFBRSxDQUFDO0lBQ2hFOztPQUVHO0lBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMsaURBQWlELElBQUksVUFBVSxPQUFPLENBQUMsR0FBRyxRQUFRLFNBQVMsYUFBYSxDQUFDLENBQUM7SUFFNUg7O09BRUc7SUFDSCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsU0FBUyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7UUFDcEMsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNoQixDQUFDO0lBRUQsSUFBSSxpQkFBaUIsR0FBRyxDQUFDLENBQUM7SUFFMUIsaUJBQU8sQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsTUFBTSxFQUFFLEVBQUU7UUFDL0IsaUJBQWlCLEVBQUUsQ0FBQztRQUNwQixJQUFJLGlCQUFpQixLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3JDLDREQUE0RDtZQUM1RDs7ZUFFRztZQUNILElBQUEsaUNBQWlCLEdBQUUsQ0FBQztZQUNwQjs7ZUFFRztZQUNILElBQUEsMkNBQXlCLEdBQUUsQ0FBQztRQUM3QixDQUFDO0lBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSDs7Ozs7T0FLRztJQUNILGlCQUFPLENBQUMsRUFBRSxDQUFDLE1BQU0sRUFBRSxDQUFDLE1BQVcsRUFBRSxJQUFZLEVBQUUsTUFBYyxFQUFFLEVBQUU7UUFDaEUsMkJBQVksQ0FBQyxJQUFJLENBQUMsY0FBYyxNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsc0NBQXNDLENBQUMsQ0FBQztRQUMxRixpQkFBTyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQ2hCLENBQUMsQ0FBQyxDQUFDO0FBQ0osQ0FBQztLQUFNLENBQUM7SUFDUDs7T0FFRztJQUNILElBQUEsb0JBQVcsR0FBRSxDQUFDO0lBQ2QsSUFBQSxpQ0FBaUIsR0FBRSxDQUFDO0lBQ3BCLElBQUEsMkNBQXlCLEdBQUUsQ0FBQztBQUM3QixDQUFDIn0=