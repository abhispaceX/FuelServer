/**
 * Sets up routes for the provided Express application
 */

import { Application, Request, Response, NextFunction } from "express";
import apiRouter from "./api";
import protocolRouter from "./protocol";
import webHookRouter from "./webhooks";
import healthCheckMonitor from "@/core/monitors/healthCheckMonitor";
import { serverLogger } from "@/core/utils/logger/serverLogger";
import { config } from '@/core/boot/configValidator'
/**
 * Sets up routes for the provided Express application
 *
 * @param {Application} server - The Express Application object
 */
const setRoutes = (server: Application): void => {
	/**
	 * HTTP/HTTPS Router
	 */
	server.use("/protocol", protocolRouter);
	server.use("/api", apiRouter);
	server.use("/hooks", webHookRouter);
	server.get("/healthz", async (req: Request, res: Response, next: NextFunction) => {
		try {
			const healthStatus = await healthCheckMonitor(config.WAVEFUEL.APPLICATION_CODE);
			// Set appropriate status code based on health status
			serverLogger.info(`Health Check Status: ${healthStatus.isHealthy}`, {
				indexPrefix: "SYSTEM",
				operation: "HEALTH_CHECK",
				ref: healthStatus
			});
			res.status(healthStatus.isHealthy ? 200 : 503).json(healthStatus);
		} catch (err) {
			next(err);
		}
	});
};

export default setRoutes;
