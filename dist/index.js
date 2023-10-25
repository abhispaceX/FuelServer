"use strict";
/**
 * @file Entry point for Fuel-Server. The script initiates clustering if running in a production environment.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const wavefuel_utils_1 = require("wavefuel-utils");
const cluster_1 = __importDefault(require("cluster"));
// Imports
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const server_1 = require("./src/server");
// Initialize Logger
const serverLogger = wavefuel_utils_1.logger.initiateLogger("./logs/server");
global.projectRoot = path_1.default.join(__dirname, "./logs/server");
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
    cluster_1.default.on("exit", (worker, code, signal) => {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsbURBQWdEO0FBRWhELHNEQUE4QjtBQUM5QixVQUFVO0FBQ1YsNENBQW9CO0FBQ3BCLGdEQUF3QjtBQUN4Qix5Q0FBMkM7QUFPM0Msb0JBQW9CO0FBQ3BCLE1BQU0sWUFBWSxHQUFHLHVCQUFNLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxDQUFDO0FBQzVELE1BQU0sQ0FBQyxXQUFXLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsZUFBZSxDQUFDLENBQUM7QUFFM0Qsc0JBQXNCO0FBQ3RCLE1BQU0sSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUksQ0FBQztBQUN0QyxNQUFNLFNBQVMsR0FBRyxZQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsTUFBTSxDQUFDO0FBRW5DOzs7R0FHRztBQUNILElBQUksaUJBQU8sQ0FBQyxTQUFTLElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFO0lBQy9EOztPQUVHO0lBQ0gsWUFBWSxDQUFDLElBQUksQ0FDaEIsaURBQWlELElBQUksVUFBVSxPQUFPLENBQUMsR0FBRyxRQUFRLFNBQVMsYUFBYSxDQUN4RyxDQUFDO0lBRUY7O09BRUc7SUFDSCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsU0FBUyxFQUFFLENBQUMsRUFBRSxFQUFFO1FBQ25DLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUM7S0FDZjtJQUVEOzs7OztPQUtHO0lBQ0gsaUJBQU8sQ0FBQyxFQUFFLENBQUMsTUFBTSxFQUFFLENBQUMsTUFBVyxFQUFFLElBQVksRUFBRSxNQUFjLEVBQUUsRUFBRTtRQUNoRSxZQUFZLENBQUMsSUFBSSxDQUNoQixjQUFjLE1BQU0sQ0FBQyxPQUFPLENBQUMsR0FBRyxzQ0FBc0MsQ0FDdEUsQ0FBQztRQUNGLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUM7SUFDaEIsQ0FBQyxDQUFDLENBQUM7Q0FDSDtLQUFNO0lBQ047O09BRUc7SUFDSCxJQUFBLG9CQUFXLEdBQUUsQ0FBQztDQUNkIn0=