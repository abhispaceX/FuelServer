/**
 * Sets up routes for the provided Express application
 */

import { Account, Organization, Project } from "../data/prisma/generated/postgresClient";
import { Action, CommunicationPolicy, Device, Item, MessagingPolicy } from "../data/prisma/generated/mongoClient";

import { Application } from "express";
import apiRouter from './api';
import protocolRouter from './protocol';
import webHookRouter from './webhooks';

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
};

export default setRoutes;
