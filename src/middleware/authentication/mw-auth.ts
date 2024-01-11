import express, { NextFunction, Request, Response } from "express";

import { postgres } from "../../data/prisma";

// Throw an error if AUTH_SECRET environment variable is not set
// if (!process.env.AUTH_SECRET) {
// 	throw new Error("AUTH_SECRET environment variable is not set");
// }
// const SECRET_KEY = process.env.AUTH_SECRET;

// Define types for the payload in the JWT token
interface AccessContext {
	route: string;
	method: string;
	parameters?: any; // Define a more specific type based on your needs
}

function parseRequestRoute(inputString: string, char: string = "/"): string {
	const routeArray = inputString.split(char);
	routeArray.splice(0, 2);
	let outputString = routeArray.join("/");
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
		let AccessContext = await postgres.applicationAccessContext.findFirst({
			where: { accessToken: accessToken },
			include: { Account: { include: { Organization: true, Role: true } }, FUS: true },
		});
		if (req.organization?.id !== AccessContext?.Account?.Organization.id)
			res.status(403).json({
				error: "Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values",
				message: "Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values",
				data: null,
			});
		if (AccessContext && AccessContext.FUS && AccessContext.FUS.routes && AccessContext.FUS.methods) {
			if (!(AccessContext.FUS.methods as string[]).includes(req.method)) {
				return res.status(403).json({ error: "Access denied for this method.", message: "Access denied for this method.", data: null });
			}
			const currentParams = req.params;
			let isValidRoute = AccessContext.FUS.routes[parsedPath];
			if (isValidRoute) {
				let requestParameterKeys = Object.keys(currentParams);
				let isValidParams = requestParameterKeys.map((e, i) => {
					if (AccessContext && AccessContext.FUS && AccessContext.FUS.routes) {
						let accessContextParam = AccessContext.FUS.routes[parsedPath].params[e];
						let providedParam = currentParams[e];
						if (
							AccessContext.FUS.routes[parsedPath].params["base"] === "*" ||
							accessContextParam.includes(providedParam) ||
							accessContextParam.includes("*")
						)
							return true;
						return false;
					}
				});
				if (isValidParams.includes(false)) {
					return res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
				}
				next();
			} else {
				return res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
			}
		} else {
			res.status(401).json({
				error: "Access Denied",
				message: "Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route.",
				data: null,
			});
		}
	} catch (error) {
		res.status(400).json({ error: error, message: error.message, data: null });
	}
};

export default authMiddleware;
