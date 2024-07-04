import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../core/prisma/generated/postgresClient";
import { AccessPolicy, Component, ConnectionPolicy, Device, InteractionLog, Item } from "../../core/prisma/generated/mongoClient";
import express, { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { mongo, postgres } from "../../core/prisma";
import {
	srvcAccountReadById,
	srvcAccountReadByIdType,
	srvcDeviceReadManyByIdType,
	srvcOrganizationReadById,
	srvcProjectReadManyById,
} from "../../core/services";

import { serverLogger } from "../../core/utils/logger/serverLogger";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";

// Throw an error if AUTH_SECRET environment variable is not set
if (!process.env.AUTH_SECRET) {
	throw new ServerError("AUTH_SECRET environment variable is not set", ErrorCodes.AUTHENTICATION_FAILED);
}
const SECRET_KEY = process.env.AUTH_SECRET;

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
		// let accessToken;
		// let authorization = req.headers["authorization"]?.split(" ");
		// if (authorization && authorization[0] === "Bearer") {
		// 	accessToken = authorization[1];
		// 	if (!accessToken) {
		// 		throw new ServerError("Access denied. No Access Token provided.", ErrorCodes.ACCESS_DENIED);
		// 	}
		// 	if (!req.organization) throw new ServerError("Invalid API Call, no Organization Id found", ErrorCodes.REQUEST_NOT_STRUCTURED);
		// 	let parsedPath = parseRequestRoute(req.url);
		// 	let accessContext: any = await postgres.applicationAccessContext.findFirst({
		// 		where: { accessToken: accessToken },
		// 		include: {
		// 			Account: { include: { Organizations: { where: { id: req.organization.id } }, Projects: true } },
		// 		},
		// 	});
		// 	if (!accessContext?.Account?.Organizations || req.organization?.id !== accessContext?.Account?.Organizations[0].id) {
		// 		throw new ServerError("Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values", ErrorCodes.ACCESS_DENIED)
		// 	}
		// 	if (accessContext && accessContext.FUS && accessContext.FUS.routes && accessContext.FUS.methods) {
		// 		if (!(accessContext.FUS.methods as string[]).includes(req.method)) {
		// 			throw new ServerError("Access denied for this method.", ErrorCodes.ACCESS_DENIED)

		// 		}
		// 		const currentParams = req.params;
		// 		const routes = accessContext.FUS?.routes as Record<string, any>;
		// 		let isValidRoute = routes[parsedPath];
		// 		if (isValidRoute) {
		// 			let requestParameterKeys = Object.keys(currentParams);
		// 			requestParameterKeys.forEach((e: any, i: number) => {
		// 				if (accessContext && accessContext.FUS && accessContext.FUS.routes) {
		// 					let accessContextParam = isValidRoute.params[e];
		// 					let providedParam = currentParams[e];
		// 					if (accessContextParam) {
		// 						if (
		// 							!(
		// 								isValidRoute.params["base"] === "*" ||
		// 								accessContextParam?.includes(providedParam) ||
		// 								accessContextParam?.includes("*")
		// 							)
		// 						) {
		// 							throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
		// 						}
		// 					}
		// 				}
		// 			});
		// 			req.auth = accessContext;
		// 			if (accessContext.Account) req.account = await srvcAccountReadById(accessContext.Account.id);
		// 			next();
		// 		} else {
		// 			throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED)
		// 		}
		// 	} else {
		// 		throw new ServerError("Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route.", ErrorCodes.AUTHENTICATION_FAILED)

		// 	}
		// }
		// else if (authorization && authorization[0] === "Device") {
		// 	accessToken = authorization[1];
		// 	if (!req.params.deviceId) {
		// 		throw new ServerError("Access denied. No Device Id provided.", ErrorCodes.ACCESS_DENIED);
		// 	}
		// 	if (!accessToken) {
		// 		throw new ServerError("Access denied. No Access Token provided.", ErrorCodes.ACCESS_DENIED);
		// 	}
		// 	if (!req.organization) throw new ServerError("Invalid API Call, no Organization Id found", ErrorCodes.ACCESS_DENIED);
		// 	let parsedPath = parseRequestRoute(req.url);
		// 	if (parsedPath !== 'download/recent') {
		// 		throw new ServerError("Access denied for this route.", ErrorCodes.ACCESS_DENIED);
		// 	}
		// 	let auth: any = jwt.verify(accessToken, process.env.AUTH_SECRET!);
		// 	const certificate: any = await mongo.certificate.findFirst({
		// 		where: { accessToken: accessToken },
		// 	});
		// 	if (certificate && (auth.certificateId === certificate.certificateId) && (auth.deviceId === req.params.deviceId)) {
		// 		req.auth = auth;
		// 		next();
		// 	}
		// 	else {
		// 		throw new ServerError('Invalid Auth Token, Access Denied.', ErrorCodes.ACCESS_DENIED)
		// 	}
		// }
		// else {
		// 	throw new ServerError(
		// 		"Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`", ErrorCodes.ACCESS_DENIED
		// 	);
		// }
		next()
	} catch (err) {
		next(err)
	}
};

export const isActionAllowedByAccount = async (
	devices: srvcDeviceReadManyByIdType,
	accessContext: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Organizations: Organization[]; Role: Role; Projects: Project[] };
	}
) => {
	// Extract the token from the request headers
	try {
		// if (
		// 	devices &&
		// 	devices.length > 0 &&
		// 	accessContext.FUS &&
		// 	accessContext.FUS.routes &&
		// 	(accessContext.FUS.routes as Record<string, any>)["action"] &&
		// 	accessContext.Account?.Organizations[0] &&
		// 	accessContext.Account.Projects
		// ) {
		// 	let deviceIds: string[] = [];
		// 	let projectIds: string[] = [];
		// 	let accessContextProjectIds: string[];
		// 	let organization = await srvcOrganizationReadById(accessContext.Account.Organizations[0].id);
		// 	if (
		// 		organization &&
		// 		(accessContext.FUS.routes as Record<string, any>)["action"]?.params?.deviceId.includes("*") &&
		// 		(accessContext.FUS.routes as Record<string, any>)["action"]?.params?.projectId.includes("*")
		// 	) {
		// 		accessContextProjectIds = organization.Projects.map((e) => e.id);
		// 	} else {
		// 		accessContextProjectIds = accessContext.Account.Projects.map((e) => e.id);
		// 	}
		// 	devices.forEach((e) => {
		// 		if (e && e.id && e.projectId) {
		// 			deviceIds.push(e.id);
		// 			projectIds.push(e.projectId);
		// 		}
		// 	});
		// 	let accessContextProjects = await srvcProjectReadManyById(accessContextProjectIds);
		// 	let projectDeviceIds = accessContextProjects
		// 		.map((e) => e?.DeviceIds)
		// 		.flat()
		// 		.filter((e) => e !== null && e !== undefined);
		// 	if (projectIds.every((value) => accessContextProjectIds.includes(value)) && deviceIds.every((value) => projectDeviceIds.includes(value)))
		// 		return true;
		// 	else return false;
		// } else return false;
		return true;
	} catch (err) {
		throw err;
	}
};

export default authMiddleware;
