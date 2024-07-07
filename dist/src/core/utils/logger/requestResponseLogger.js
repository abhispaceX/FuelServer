"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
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
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        monitors_1.httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);
        //serverLogger.trace(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
        //serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvcmUvdXRpbHMvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUVBLDZDQUFrRDtBQUdsRDs7Ozs7O0dBTUc7QUFFSCxtQ0FBbUM7QUFFbkMsTUFBTSxzQkFBc0IsR0FBRyxDQUFDLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBUSxFQUFFO0lBQ3hGLE1BQU0sRUFBRSxNQUFNLEVBQUUsV0FBVyxFQUFFLEdBQUcsR0FBRyxDQUFDO0lBQ3BDLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztJQUN6QixHQUFHLENBQUMsTUFBTSxDQUFDLFVBQVUsR0FBRyxLQUFLLENBQUM7SUFFOUIsd0JBQXdCO0lBQ3hCLEdBQUcsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLEdBQUcsRUFBRTtRQUNyQixNQUFNLEVBQUUsVUFBVSxFQUFFLEdBQUcsR0FBRyxDQUFDO1FBQzNCLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxLQUFLLENBQUM7UUFDL0IsMkJBQWdCLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxNQUFNLEVBQUUsR0FBRyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsR0FBRyxDQUFDLFVBQVUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUU3RixpRkFBaUY7UUFDakYsK0VBQStFO0lBQ2hGLENBQUMsQ0FBQyxDQUFDO0lBRUgsOEJBQThCO0lBQzlCLElBQUksRUFBRSxDQUFDO0FBQ1IsQ0FBQyxDQUFDO0FBRUYsa0JBQWUsc0JBQXNCLENBQUMifQ==