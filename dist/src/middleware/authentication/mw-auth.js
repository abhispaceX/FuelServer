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
    catch (error) {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYXV0aC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uL213LWF1dGgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0Esa0RBTTZCO0FBRTdCLDhDQUE2QztBQUM3Qyx5REFBc0Q7QUFFdEQsZ0VBQWdFO0FBQ2hFLGtDQUFrQztBQUNsQyxtRUFBbUU7QUFDbkUsSUFBSTtBQUNKLDhDQUE4QztBQUU5QyxnREFBZ0Q7QUFFaEQsU0FBUyxpQkFBaUIsQ0FBQyxXQUFtQixFQUFFLE9BQWUsR0FBRztJQUNqRSxNQUFNLFVBQVUsR0FBRyxXQUFXLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQzNDLHdEQUF3RDtJQUN4RCxNQUFNLGFBQWEsR0FBRyxVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLHVDQUF1QztJQUN0RixJQUFJLFlBQVksR0FBRyxhQUFhLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQzNDLE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNILE1BQU0sY0FBYyxHQUFHLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNoRiw2Q0FBNkM7SUFDN0MsSUFBSSxDQUFDO1FBQ0osSUFBSSxXQUFXLENBQUM7UUFDaEIsSUFBSSxhQUFhLEdBQUcsR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsRUFBRSxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDN0QsSUFBSSxhQUFhLElBQUksYUFBYSxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQ3BELFdBQVcsR0FBRyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDaEMsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksS0FBSyxDQUNkLDJIQUEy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