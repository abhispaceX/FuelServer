"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isActionAllowedByAccount = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../../data/prisma");
const services_1 = require("../../data/services");
const serverLogger_1 = require("../logger/serverLogger");
// Throw an error if AUTH_SECRET environment variable is not set
if (!process.env.AUTH_SECRET) {
    throw new Error("AUTH_SECRET environment variable is not set");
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
        let accessToken;
        let authorization = req.headers["authorization"]?.split(" ");
        if (authorization && authorization[0] === "Bearer") {
            accessToken = authorization[1];
            if (!accessToken) {
                throw new Error("Access denied. No Access Token provided.");
            }
            if (!req.organization)
                throw new Error("Invalid API Call, no Organization Id found");
            let parsedPath = parseRequestRoute(req.url);
            let accessContext = await prisma_1.postgres.applicationAccessContext.findFirst({
                where: { accessToken: accessToken },
                include: {
                    Account: { include: { Organization: true, Role: true, Projects: true } },
                    FUS: true,
                },
            });
            if (!accessContext?.Account?.Organization || req.organization?.id !== accessContext?.Account?.Organization.id) {
                throw {
                    status: 403,
                    error: new Error("Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values"),
                    data: null,
                };
            }
            if (accessContext && accessContext.FUS && accessContext.FUS.routes && accessContext.FUS.methods) {
                if (!accessContext.FUS.methods.includes(req.method)) {
                    throw {
                        status: 403,
                        error: new Error("Access denied for this method."),
                        data: null,
                    };
                }
                const currentParams = req.params;
                const routes = accessContext.FUS?.routes;
                let isValidRoute = routes[parsedPath];
                if (isValidRoute) {
                    let requestParameterKeys = Object.keys(currentParams);
                    requestParameterKeys.forEach((e, i) => {
                        if (accessContext && accessContext.FUS && accessContext.FUS.routes) {
                            let accessContextParam = isValidRoute.params[e];
                            let providedParam = currentParams[e];
                            if (accessContextParam) {
                                if (!(isValidRoute.params["base"] === "*" ||
                                    accessContextParam?.includes(providedParam) ||
                                    accessContextParam?.includes("*"))) {
                                    throw { status: 403, error: new Error("Access denied for this route."), data: null };
                                }
                            }
                        }
                    });
                    req.auth = accessContext;
                    if (accessContext.Account)
                        req.account = await (0, services_1.srvcAccountReadById)(accessContext.Account.id);
                    next();
                }
                else {
                    throw { status: 403, error: new Error("Access denied for this route."), data: null };
                }
            }
            else {
                throw {
                    stats: 401,
                    error: new Error("Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route."),
                    data: null,
                };
            }
        }
        else if (authorization && authorization[0] === "Device") {
            accessToken = authorization[1];
            serverLogger_1.serverLogger.info(`Device: ${req.params.deviceId} Initiated a Server API Call.`);
            if (!req.params.deviceId) {
                throw new Error("Access denied. No Device Id provided.");
            }
            if (!accessToken) {
                throw new Error("Access denied. No Access Token provided.");
            }
            if (!req.organization)
                throw new Error("Invalid API Call, no Organization Id found");
            let parsedPath = parseRequestRoute(req.url);
            if (parsedPath !== 'download/recent') {
                throw new Error("Access denied for this route.");
            }
            let auth = jsonwebtoken_1.default.verify(accessToken, process.env.AUTH_SECRET);
            const certificate = await prisma_1.mongo.certificate.findFirst({
                where: { accessToken: accessToken },
            });
            if (certificate && (auth.certificateId === certificate.certificateId) && (auth.deviceId === req.params.deviceId)) {
                req.auth = auth;
                next();
            }
            else {
                throw new Error('Invalid Auth Token, Access Denied.');
            }
        }
        else {
            serverLogger_1.serverLogger.error("Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`");
            throw new Error("Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`");
        }
    }
    catch (error) {
        serverLogger_1.serverLogger.error(error);
        if (error && error.status) {
            res.status(error.status).json({ ...error });
        }
        else {
            res.status(400).json({ error: error, data: null });
        }
    }
};
const isActionAllowedByAccount = async (devices, accessContext) => {
    // Extract the token from the request headers
    try {
        if (devices &&
            devices.length > 0 &&
            accessContext.FUS &&
            accessContext.FUS.routes &&
            accessContext.FUS.routes["action"] &&
            accessContext.Account?.Organization &&
            accessContext.Account.Projects) {
            let deviceIds = [];
            let projectIds = [];
            let accessContextProjectIds;
            let organization = await (0, services_1.srvcOrganizationReadById)(accessContext.Account.Organization.id);
            if (organization &&
                accessContext.FUS.routes["action"]?.params?.deviceId.includes("*") &&
                accessContext.FUS.routes["action"]?.params?.projectId.includes("*")) {
                accessContextProjectIds = organization.Projects.map((e) => e.id);
            }
            else {
                accessContextProjectIds = accessContext.Account.Projects.map((e) => e.id);
            }
            devices.forEach((e) => {
                if (e && e.id && e.projectId) {
                    deviceIds.push(e.id);
                    projectIds.push(e.projectId);
                }
            });
            let accessContextProjects = await (0, services_1.srvcProjectReadManyById)(accessContextProjectIds);
            let projectDeviceIds = accessContextProjects
                .map((e) => e?.DeviceIds)
                .flat()
                .filter((e) => e !== null && e !== undefined);
            if (projectIds.every((value) => accessContextProjectIds.includes(value)) && deviceIds.every((value) => projectDeviceIds.includes(value)))
                return true;
            else
                return false;
        }
        else
            return false;
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
};
exports.isActionAllowedByAccount = isActionAllowedByAccount;
exports.default = authMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYXV0aC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uL213LWF1dGgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBR0EsZ0VBQStDO0FBQy9DLDhDQUFvRDtBQUNwRCxrREFNNkI7QUFFN0IseURBQXNEO0FBRXRELGdFQUFnRTtBQUNoRSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUUsQ0FBQztJQUM5QixNQUFNLElBQUksS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7QUFDaEUsQ0FBQztBQUNELE1BQU0sVUFBVSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxDQUFDO0FBRTNDLGdEQUFnRDtBQUVoRCxTQUFTLGlCQUFpQixDQUFDLFdBQW1CLEVBQUUsT0FBZSxHQUFHO0lBQ2pFLE1BQU0sVUFBVSxHQUFHLFdBQVcsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDM0Msd0RBQXdEO0lBQ3hELE1BQU0sYUFBYSxHQUFHLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsdUNBQXVDO0lBQ3RGLElBQUksWUFBWSxHQUFHLGFBQWEsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDM0MsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0gsTUFBTSxjQUFjLEdBQUcsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ2hGLDZDQUE2QztJQUM3QyxJQUFJLENBQUM7UUFDSixJQUFJLFdBQVcsQ0FBQztRQUNoQixJQUFJLGFBQWEsR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxFQUFFLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUM3RCxJQUFJLGFBQWEsSUFBSSxhQUFhLENBQUMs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