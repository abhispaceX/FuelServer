import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../data/prisma/generated/postgresClient";
import { AccessPolicy, Component, ConnectionPolicy, Device, InteractionLog, Item } from "../../data/prisma/generated/mongoClient";
import express, { NextFunction, Request, Response } from "express";
import { srvcAccountReadById, srvcAccountReadByIdType, srvcDeviceReadManyByIdType } from "../../data/services";

import { postgres } from "../../data/prisma";
import { serverLogger } from "../logger/serverLogger";

// Throw an error if AUTH_SECRET environment variable is not set
// if (!process.env.AUTH_SECRET) {
// 	throw new Error("AUTH_SECRET environment variable is not set");
// }
// const SECRET_KEY = process.env.AUTH_SECRET;

// Define types for the payload in the JWT token

function parseRequestRoute(inputString: string, char: string = "/"): string {
	const routeArray = inputString.split(char);
	// Check if there are at least two parts before splicing
	const firstTwoParts = routeArray.splice(1, 2); // Start at index 1, extract 2 elements
	let outputString = firstTwoParts.join("/");
	return outputString;
}

/**
 * Express middleware for authenticating and authorizing accounts based on JWT token.
 * The JWT token should include the role and an access context object.
 * The access context object contains a list of approved routes, methods, and parameters.
 *
 * @param req - Express Request Object
 * @param res - Express Response Object
 * @param next - Next middleware function in the chain
 */
const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
	// Extract the token from the request headers
	try {
		let accessToken;
		let authorization = req.headers["authorization"]?.split(" ");
		if (authorization && authorization[0] === "Bearer") {
			accessToken = authorization[1];
		} else {
			throw new Error(
				"Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`"
			);
		}
		if (!accessToken) {
			throw new Error("Access denied. No Access Token provided.");
		}
		if (!req.organization) throw new Error("Invalid API Call, no Organization Id found");
		let parsedPath = parseRequestRoute(req.url);
		let accessContext: any = await postgres.applicationAccessContext.findFirst({
			where: { accessToken: accessToken },
			include: { Account: { include: { Organization: true, Role: true, Projects: true } }, FUS: true },
		});
		if (!accessContext?.Account?.Organization || req.organization?.id !== accessContext?.Account?.Organization.id) {
			res.status(403).json({
				error: "Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values",
				message: "Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values",
				data: null,
			});
			return;
		}
		if (accessContext && accessContext.FUS && accessContext.FUS.routes && accessContext.FUS.methods) {
			if (!(accessContext.FUS.methods as string[]).includes(req.method)) {
				res.status(403).json({ error: "Access denied for this method.", message: "Access denied for this method.", data: null });
				return;
			}
			const currentParams = req.params;
			const routes = accessContext.FUS?.routes as Record<string, any>;
			let isValidRoute = routes[parsedPath];
			if (isValidRoute) {
				let requestParameterKeys = Object.keys(currentParams);
				let isValidParams = requestParameterKeys.map((e: any, i: number) => {
					if (accessContext && accessContext.FUS && accessContext.FUS.routes) {
						let accessContextParam = routes.params[e];
						let providedParam = currentParams[e];
						if (routes.params["base"] === "*" || accessContextParam.includes(providedParam) || accessContextParam.includes("*"))
							return true;
						return false;
					}
				});
				if (isValidParams.length === 0 || isValidParams.includes(false)) {
					res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
					return;
				}
				req.auth = accessContext;
				if (accessContext.Account) req.account = await srvcAccountReadById(accessContext.Account.id);
				next();
			} else {
				res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
				return;
			}
		} else {
			res.status(401).json({
				message: "Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route.",
				data: null,
			});
			return;
		}
	} catch (error) {
		res.status(400).json({ error: error, data: null });
	}
};

export const isActionAllowedByAccount = async (
	devices: srvcDeviceReadManyByIdType,
	accessContext: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Organization: Organization; Role: Role; Projects: Project[] };
	}
) => {
	// Extract the token from the request headers
	try {
		if (
			devices &&
			devices.length > 0 &&
			accessContext.FUS &&
			accessContext.FUS.routes &&
			accessContext.Account?.Organization &&
			accessContext.Account.Projects &&
			accessContext.Account.DeviceIds
		) {
			let deviceIds: string[] = [];
			let projectIds: string[] = [];
			let accessContextProjectIds: string[] = accessContext.Account.Projects.map((e) => e.id);
			devices.forEach((e) => {
				if (e && e.id && e.projectId) {
					deviceIds.push(e.id);
					projectIds.push(e.projectId);
				}
			});
			if (
				projectIds.every((value) => accessContextProjectIds.includes(value)) &&
				deviceIds.every((value) => accessContext.Account.DeviceIds.includes(value))
			)
				return true;
			else return false;
		} else return false;
	} catch (err) {
		serverLogger.error(err);
		throw err;
	}
};

export default authMiddleware;
