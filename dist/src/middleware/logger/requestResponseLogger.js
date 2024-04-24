"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const serverLogger_1 = require("./serverLogger");
const monitors_1 = require("../../monitors");
/**
 * Express middleware to log incoming requests and outgoing responses.
 *
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
// Create a custom histogram metric
const logRequestsAndResponse = (req, res, next) => {
    const { method, originalUrl } = req;
    const start = Date.now();
    res.locals.startEpoch = start;
    // Log incoming request
    serverLogger_1.reqResponseLogger.request(`${method} -- ${originalUrl}`);
    //serverLogger.info(`${method} -- ${originalUrl}`)
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        monitors_1.httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);
        serverLogger_1.reqResponseLogger.response(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
        //serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUNBLGlEQUFpRTtBQUVqRSw2Q0FBa0Q7QUFFbEQ7Ozs7OztHQU1HO0FBRUgsbUNBQW1DO0FBRW5DLE1BQU0sc0JBQXNCLEdBQUcsQ0FBQyxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQVEsRUFBRTtJQUN4RixNQUFNLEVBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxHQUFHLEdBQUcsQ0FBQztJQUNwQyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7SUFDekIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxVQUFVLEdBQUcsS0FBSyxDQUFDO0lBRTlCLHVCQUF1QjtJQUN2QixnQ0FBaUIsQ0FBQyxPQUFPLENBQUMsR0FBRyxNQUFNLE9BQU8sV0FBVyxFQUFFLENBQUMsQ0FBQztJQUN6RCxrREFBa0Q7SUFFbEQsd0JBQXdCO0lBQ3hCLEdBQUcsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLEdBQUcsRUFBRTtRQUNyQixNQUFNLEVBQUUsVUFBVSxFQUFFLEdBQUcsR0FBRyxDQUFDO1FBQzNCLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxLQUFLLENBQUM7UUFDL0IsMkJBQWdCLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxNQUFNLEVBQUUsR0FBRyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsR0FBRyxDQUFDLFVBQVUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUU3RixnQ0FBaUIsQ0FBQyxRQUFRLENBQUMsR0FBRyxNQUFNLE9BQU8sV0FBVyxPQUFPLFVBQVUsT0FBTyxHQUFHLElBQUksQ0FBQyxDQUFDO1FBQ3ZGLCtFQUErRTtJQUNoRixDQUFDLENBQUMsQ0FBQztJQUVILDhCQUE4QjtJQUM5QixJQUFJLEVBQUUsQ0FBQztBQUNSLENBQUMsQ0FBQztBQUVGLGtCQUFlLHNCQUFzQixDQUFDIn0=