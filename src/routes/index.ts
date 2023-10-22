import { Application } from "express";
import apiRouter from './api';
import protocolRouter from './protocol';
/**
 * Sets up routes for the provided Express application
 *
 * @param {Application} server - The Express Application object
 */
const setRoutes = (server: Application): void => {
	/**
	 * HTTP/HTTPS Router
	 */
	//server.use("/protocol", protocolRouter);
    server.use("/api", apiRouter);
};

export default setRoutes;
