"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const monitors_1 = require("../../monitors");
const serverLogger_1 = require("./serverLogger");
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
    serverLogger_1.serverLogger.request(`${method} -- ${originalUrl}`);
    //serverLogger.info(`${method} -- ${originalUrl}`)
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        monitors_1.httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);
        serverLogger_1.serverLogger.response(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
        //serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUVBLDZDQUFrRDtBQUNsRCxpREFBOEM7QUFFOUM7Ozs7OztHQU1HO0FBRUgsbUNBQW1DO0FBRW5DLE1BQU0sc0JBQXNCLEdBQUcsQ0FBQyxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQVEsRUFBRTtJQUN4RixNQUFNLEVBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxHQUFHLEdBQUcsQ0FBQztJQUNwQyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7SUFDekIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxVQUFVLEdBQUcsS0FBSyxDQUFDO0lBRTlCLHVCQUF1QjtJQUN2QiwyQkFBWSxDQUFDLE9BQU8sQ0FBQyxHQUFHLE1BQU0sT0FBTyxXQUFXLEVBQUUsQ0FBQyxDQUFDO0lBQ3BELGtEQUFrRDtJQUVsRCx3QkFBd0I7SUFDeEIsR0FBRyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsR0FBRyxFQUFFO1FBQ3JCLE1BQU0sRUFBRSxVQUFVLEVBQUUsR0FBRyxHQUFHLENBQUM7UUFDM0IsTUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxHQUFHLEtBQUssQ0FBQztRQUMvQiwyQkFBZ0IsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSxHQUFHLENBQUMsS0FBSyxFQUFFLElBQUksRUFBRSxHQUFHLENBQUMsVUFBVSxDQUFDLFFBQVEsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBRTdGLDJCQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsTUFBTSxPQUFPLFdBQVcsT0FBTyxVQUFVLE9BQU8sR0FBRyxJQUFJLENBQUMsQ0FBQztRQUNsRiwrRUFBK0U7SUFDaEYsQ0FBQyxDQUFDLENBQUM7SUFFSCw4QkFBOEI7SUFDOUIsSUFBSSxFQUFFLENBQUM7QUFDUixDQUFDLENBQUM7QUFFRixrQkFBZSxzQkFBc0IsQ0FBQyJ9