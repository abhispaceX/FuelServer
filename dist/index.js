"use strict";
/**
 * @file Entry point for Fuel-Server. The script initiates clustering if running in a production environment.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cluster_1 = __importDefault(require("cluster"));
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
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBSUgsc0RBQThCO0FBQzlCLFVBQVU7QUFDViw0Q0FBb0I7QUFFcEIsdUVBQW9FO0FBQ3BFLHlDQUEyQztBQUUzQyxzQkFBc0I7QUFDdEIsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ3RDLE1BQU0sU0FBUyxHQUFHLFlBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxNQUFNLENBQUM7QUFFbkM7OztHQUdHO0FBQ0gsSUFBSSxpQkFBTyxDQUFDLFNBQVMsSUFBSSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsS0FBSyxZQUFZLEVBQUU7SUFDL0Q7O09BRUc7SUFDSCwyQkFBWSxDQUFDLElBQUksQ0FDaEIsaURBQWlELElBQUksVUFBVSxPQUFPLENBQUMsR0FBRyxRQUFRLFNBQVMsYUFBYSxDQUN4RyxDQUFDO0lBRUY7O09BRUc7SUFDSCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsU0FBUyxFQUFFLENBQUMsRUFBRSxFQUFFO1FBQ25DLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUM7S0FDZjtJQUVEOzs7OztPQUtHO0lBQ0gsaUJBQU8sQ0FBQyxFQUFFLENBQUMsTUFBTSxFQUFFLENBQUMsTUFBVyxFQUFFLElBQVksRUFBRSxNQUFjLEVBQUUsRUFBRTtRQUNoRSwyQkFBWSxDQUFDLElBQUksQ0FDaEIsY0FBYyxNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsc0NBQXNDLENBQ3RFLENBQUM7UUFDRixpQkFBTyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQ2hCLENBQUMsQ0FBQyxDQUFDO0NBQ0g7S0FBTTtJQUNOOztPQUVHO0lBQ0gsSUFBQSxvQkFBVyxHQUFFLENBQUM7Q0FDZCJ9