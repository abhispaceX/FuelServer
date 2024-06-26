"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isActionAllowedByAccount = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../../data/prisma");
const services_1 = require("../../data/services");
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
        let accessToken;
        let authorization = req.headers["authorization"]?.split(" ");
        if (authorization && authorization[0] === "Bearer") {
            accessToken = authorization[1];
            if (!accessToken) {
                throw new errorHandler_1.ServerError("Access denied. No Access Token provided.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
            }
            if (!req.organization)
                throw new errorHandler_1.ServerError("Invalid API Call, no Organization Id found", errorHandler_1.ErrorCodes.REQUEST_NOT_STRUCTURED);
            let parsedPath = parseRequestRoute(req.url);
            let accessContext = await prisma_1.postgres.applicationAccessContext.findFirst({
                where: { accessToken: accessToken },
                include: {
                    Account: { include: { Organizations: { where: { id: req.organization.id } }, Projects: true } },
                },
            });
            if (!accessContext?.Account?.Organizations || req.organization?.id !== accessContext?.Account?.Organizations[0].id) {
                throw new errorHandler_1.ServerError("Access Denied, Organization Id is not associated with this AccessToken. Please provide appropriate values", errorHandler_1.ErrorCodes.ACCESS_DENIED);
            }
            if (accessContext && accessContext.FUS && accessContext.FUS.routes && accessContext.FUS.methods) {
                if (!accessContext.FUS.methods.includes(req.method)) {
                    throw new errorHandler_1.ServerError("Access denied for this method.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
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
                                    throw new errorHandler_1.ServerError("Access denied for this route.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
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
                    throw new errorHandler_1.ServerError("Access denied for this route.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
                }
            }
            else {
                throw new errorHandler_1.ServerError("Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
            }
        }
        else if (authorization && authorization[0] === "Device") {
            accessToken = authorization[1];
            if (!req.params.deviceId) {
                throw new errorHandler_1.ServerError("Access denied. No Device Id provided.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
            }
            if (!accessToken) {
                throw new errorHandler_1.ServerError("Access denied. No Access Token provided.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
            }
            if (!req.organization)
                throw new errorHandler_1.ServerError("Invalid API Call, no Organization Id found", errorHandler_1.ErrorCodes.ACCESS_DENIED);
            let parsedPath = parseRequestRoute(req.url);
            if (parsedPath !== 'download/recent') {
                throw new errorHandler_1.ServerError("Access denied for this route.", errorHandler_1.ErrorCodes.ACCESS_DENIED);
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
                throw new errorHandler_1.ServerError('Invalid Auth Token, Access Denied.', errorHandler_1.ErrorCodes.ACCESS_DENIED);
            }
        }
        else {
            throw new errorHandler_1.ServerError("Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`", errorHandler_1.ErrorCodes.ACCESS_DENIED);
        }
    }
    catch (err) {
        next(err);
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
            accessContext.Account?.Organizations[0] &&
            accessContext.Account.Projects) {
            let deviceIds = [];
            let projectIds = [];
            let accessContextProjectIds;
            let organization = await (0, services_1.srvcOrganizationReadById)(accessContext.Account.Organizations[0].id);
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
        throw err;
    }
};
exports.isActionAllowedByAccount = isActionAllowedByAccount;
exports.default = authMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYXV0aC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uL213LWF1dGgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBR0EsZ0VBQStDO0FBQy9DLDhDQUFvRDtBQUNwRCxrREFNNkI7QUFHN0IseURBQThFO0FBRTlFLGdFQUFnRTtBQUNoRSxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUUsQ0FBQztJQUM5QixNQUFNLElBQUksMEJBQVcsQ0FBQyw2Q0FBNkMsRUFBRSx5QkFBVSxDQUFDLHFCQUFxQixDQUFDLENBQUM7QUFDeEcsQ0FBQztBQUNELE1BQU0sVUFBVSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsV0FBVyxDQUFDO0FBRTNDLGdEQUFnRDtBQUVoRCxTQUFTLGlCQUFpQixDQUFDLFdBQW1CLEVBQUUsT0FBZSxHQUFHO0lBQ2pFLE1BQU0sVUFBVSxHQUFHLFdBQVcsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDM0Msd0RBQXdEO0lBQ3hELE1BQU0sYUFBYSxHQUFHLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsdUNBQXVDO0lBQ3RGLElBQUksWUFBWSxHQUFHLGFBQWEsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDM0MsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0gsTUFBTSxjQUFjLEdBQUcsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ2hGLDZDQUE2QztJQUM3QyxJQUFJLENBQUM7UUFDSixJQUFJLFdBQVcsQ0FBQztRQUNoQixJQUFJLGFBQWEsR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxFQUFFLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUM3RCxJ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