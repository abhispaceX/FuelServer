import { Application } from "express";
import apiRouter from './api';
import ocppRouter from './ocpp/rtr-ocpp';
import protocolRouter from './protocol';
import webHookRouter from './webhooks';

declare global {
	namespace Express {
		interface Request {
			account?: any,
			organization?: any,
			device?: any,
			item?: any,
			project?: any
			auth?: any,
		}
	}
}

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
	server.use("/ocpp", ocppRouter);
};

export default setRoutes;
