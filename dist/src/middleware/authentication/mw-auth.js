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
                    Account: { include: { Organizations: { where: { id: req.organization.id } }, Role: true, Projects: true } },
                    FUS: true,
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