"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isActionAllowedByAccount = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../logger/serverLogger");
// Throw an error if AUTH_SECRET environment variable is not set
// if (!process.env.AUTH_SECRET) {
// 	throw new Error("AUTH_SECRET environment variable is not set");
// }
// const SECRET_KEY = process.env.AUTH_SECRET;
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
        }
        else {
            throw new Error("Access denied. Token Header not Structured appropriately. Ensure your header is in this format eg: `Bearer {accessToken}`");
        }
        if (!accessToken) {
            throw new Error("Access denied. No Access Token provided.");
        }
        if (!req.organization)
            throw new Error("Invalid API Call, no Organization Id found");
        let parsedPath = parseRequestRoute(req.url);
        let accessContext = await prisma_1.postgres.applicationAccessContext.findFirst({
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
            if (!accessContext.FUS.methods.includes(req.method)) {
                res.status(403).json({ error: "Access denied for this method.", message: "Access denied for this method.", data: null });
                return;
            }
            const currentParams = req.params;
            const routes = accessContext.FUS?.routes;
            let isValidRoute = routes[parsedPath];
            if (isValidRoute) {
                let requestParameterKeys = Object.keys(currentParams);
                let isValidParams = requestParameterKeys.map((e, i) => {
                    if (accessContext && accessContext.FUS && accessContext.FUS.routes) {
                        let accessContextParam = routes.params[e];
                        let providedParam = currentParams[e];
                        if (routes.params["base"] === "*" || accessContextParam.includes(providedParam) || accessContextParam.includes("*"))
                            return true;
                        return false;
                    }
                });
                if (isValidParams.includes(false)) {
                    res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
                    return;
                }
                req.auth = accessContext;
                if (accessContext.Account)
                    req.account = await (0, services_1.srvcAccountReadById)(accessContext.Account.id);
                next();
            }
            else {
                res.status(403).json({ error: "Access denied for this route.", message: "Access denied for this route.", data: null });
                return;
            }
        }
        else {
            res.status(401).json({
                message: "Your Account Access Context is structured improperly, you do not have the right provisions to call this method/route.",
                data: null,
            });
            return;
        }
    }
    catch (error) {
        res.status(400).json({ error: error, data: null });
    }
};
const isActionAllowedByAccount = async (devices, accessContext) => {
    // Extract the token from the request headers
    try {
        if (devices &&
            devices.length > 0 &&
            accessContext.FUS &&
            accessContext.FUS.routes &&
            accessContext.Account?.Organization &&
            accessContext.Account.Projects &&
            accessContext.Account.DeviceIds) {
            let deviceIds = [];
            let projectIds = [];
            let accessContextProjectIds = accessContext.Account.Projects.map((e) => e.id);
            devices.forEach((e) => {
                if (e && e.id && e.projectId) {
                    deviceIds.push(e.id);
                    projectIds.push(e.projectId);
                }
            });
            if (projectIds.every((value) => accessContextProjectIds.includes(value)) &&
                deviceIds.every((value) => accessContext.Account.DeviceIds.includes(value)))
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYXV0aC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uL213LWF1dGgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0Esa0RBQStHO0FBRS9HLDhDQUE2QztBQUM3Qyx5REFBc0Q7QUFFdEQsZ0VBQWdFO0FBQ2hFLGtDQUFrQztBQUNsQyxtRUFBbUU7QUFDbkUsSUFBSTtBQUNKLDhDQUE4QztBQUU5QyxnREFBZ0Q7QUFFaEQsU0FBUyxpQkFBaUIsQ0FBQyxXQUFtQixFQUFFLE9BQWUsR0FBRztJQUNqRSxNQUFNLFVBQVUsR0FBRyxXQUFXLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQzNDLHdEQUF3RDtJQUN4RCxNQUFNLGFBQWEsR0FBRyxVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLHVDQUF1QztJQUN0RixJQUFJLFlBQVksR0FBRyxhQUFhLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQzNDLE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNILE1BQU0sY0FBYyxHQUFHLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNoRiw2Q0FBNkM7SUFDN0MsSUFBSTtRQUNILElBQUksV0FBVyxDQUFDO1FBQ2hCLElBQUksYUFBYSxHQUFHLEdBQUcsQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLEVBQUUsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQzdELElBQUksYUFBYSxJQUFJLGFBQWEsQ0FBQyxDQUFDLENBQUMsS0FBSyxRQUFRLEVBQUU7WUFDbkQsV0FBVyxHQUFHLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQztTQUMvQjthQUFNO1lBQ04sTUFBTSxJQUFJLEtBQUssQ0FDZCwySEFBMkgsQ0FDM0gsQ0FBQztTQUNGO1FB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