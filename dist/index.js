"use strict";
/**
 * @file Entry point for Fuel-Server. The script initiates clustering if running in a production environment.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cluster_1 = __importDefault(require("cluster"));
const wavefuel_utils_1 = require("wavefuel-utils");
// Imports
const os_1 = __importDefault(require("os"));
const server_1 = require("./src/server");
// Initialize Logger
const serverLogger = wavefuel_utils_1.logger.initiateLogger('./logs/server');
// Fetch Configuration
const port = process.env.PORT || 3001;
const totalCPUs = os_1.default.cpus().length;
/**
 * Checks if the current process is the Primary and if the environment is production.
 * If so, forks worker processes. Otherwise, starts the server.
 */
if (cluster_1.default.isPrimary && process.env.NODE_ENV === 'production') {
    /**
     * Log information about the Primary process.
     */
    serverLogger.info(`Fuel-Server Master Process is running on PORT:${port} | PID:${process.pid}, on ${totalCPUs} CPU Cores.`);
    /**
     * Forks worker processes for each CPU core.
     */
    for (let i = 0; i < totalCPUs; i++) {
        cluster_1.default.fork();
    }
    /**
     * Listen for exit events on worker processes and fork a new one upon exit.
     * @param {any} worker - The worker that died
     * @param {number} code - Exit code
     * @param {string} signal - The signal that killed the process
     */
    cluster_1.default.on('exit', (worker, code, signal) => {
        serverLogger.info(`Worker PID:${worker.process.pid} died, Instantiating another Worker.`);
        cluster_1.default.fork();
    });
}
else {
    /**
     * Start the server when not in production or when it's a forked worker process.
     */
    (0, server_1.startServer)();
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQThCO0FBQzlCLG1EQUF3QztBQUN4QyxVQUFVO0FBQ1YsNENBQW9CO0FBQ3BCLHlDQUEyQztBQUUzQyxvQkFBb0I7QUFDcEIsTUFBTSxZQUFZLEdBQUcsdUJBQU0sQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLENBQUM7QUFFNUQsc0JBQXNCO0FBQ3RCLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztBQUN0QyxNQUFNLFNBQVMsR0FBRyxZQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsTUFBTSxDQUFDO0FBRW5DOzs7R0FHRztBQUNILElBQUksaUJBQU8sQ0FBQyxTQUFTLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFO0lBRTlEOztPQUVHO0lBQ0gsWUFBWSxDQUFDLElBQUksQ0FBQyxpREFBaUQsSUFBSSxVQUFVLE9BQU8sQ0FBQyxHQUFHLFFBQVEsU0FBUyxhQUFhLENBQUMsQ0FBQztJQUU1SDs7T0FFRztJQUNILEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxTQUFTLEVBQUUsQ0FBQyxFQUFFLEVBQUU7UUFDbEMsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztLQUNoQjtJQUVEOzs7OztPQUtHO0lBQ0gsaUJBQU8sQ0FBQyxFQUFFLENBQUMsTUFBTSxFQUFFLENBQUMsTUFBVyxFQUFFLElBQVksRUFBRSxNQUFjLEVBQUUsRUFBRTtRQUMvRCxZQUFZLENBQUMsSUFBSSxDQUFDLGNBQWMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxHQUFHLHNDQUFzQyxDQUFDLENBQUM7UUFDMUYsaUJBQU8sQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNqQixDQUFDLENBQUMsQ0FBQztDQUVKO0tBQU07SUFFTDs7T0FFRztJQUNILElBQUEsb0JBQVcsR0FBRSxDQUFDO0NBQ2YifQ==