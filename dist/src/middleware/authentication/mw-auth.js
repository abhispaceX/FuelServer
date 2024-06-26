"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isActionAllowedByAccount = void 0;
const errorHandler_1 = require("../errors/errorHandler");
// Throw an error if AUTH_SECRET environment variable is not set
if (!process.env.AUTH_SECRET) {
    throw new errorHandler_1.ServerError("AUTH_SECRET environment variable is not set", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
}
const SECRET_KEY = process.env.AUTH_SECRET;
// Define types for the payload in the JWT token
function parseRequestRoute(inputString, char = "/") {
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
const authMiddleware = async (req, res, next) => {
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
        next();
    }
    catch (err) {
        next(err);
    }
};
const isActionAllowedByAccount = async (devices, accessContext) => {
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
    }
    catch (err) {
        throw err;
    }
};
exports.isActionAllowedByAccount = isActionAllowedByAccount;
exports.default = authMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYXV0aC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uL213LWF1dGgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBY0EseURBQThFO0FBRTlFLGdFQUFnRTtBQUNoRSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUUsQ0FBQztJQUM5QixNQUFNLElBQUksMEJBQVcsQ0FBQyw2Q0FBNkMsRUFBRSx5QkFBVSxDQUFDLHFCQUFxQixDQUFDLENBQUM7QUFDeEcsQ0FBQztBQUNELE1BQU0sVUFBVSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxDQUFDO0FBRTNDLGdEQUFnRDtBQUVoRCxTQUFTLGlCQUFpQixDQUFDLFdBQW1CLEVBQUUsT0FBZSxHQUFHO0lBQ2pFLE1BQU0sVUFBVSxHQUFHLFdBQVcsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDM0Msd0RBQXdEO0lBQ3hELE1BQU0sYUFBYSxHQUFHLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsdUNBQXVDO0lBQ3RGLElBQUksWUFBWSxHQUFHLGFBQWEsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDM0MsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0gsTUFBTSxjQUFjLEdBQUcsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ2hGLDZDQUE2QztJQUM3QyxJQUFJLENBQUM7UUFDSixtQkFBbUI7UUFDbkIsZ0VBQWdFO1FBQ2hFLHdEQUF3RDtRQUN4RCxtQ0FBbUM7UUFDbkMsdUJBQXVCO1FBQ3ZCLGlHQUFpRztRQUNqRyxLQUFLO1FBQ0wsa0lBQWtJO1FBQ2xJLGdEQUFnRDtRQUNoRCxnRkFBZ0Y7UUFDaEYseUNBQXlDO1FBQ3pDLGVBQWU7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