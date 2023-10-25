"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const winston_1 = __importDefault(require("winston"));
const { combine, timestamp, printf, metadata } = winston_1.default.format;
/**
 * Custom log levels for Winston logger.
 */
const customLevels = {
    levels: {
        error: 0,
        warn: 1,
        info: 2,
        request: 3,
        response: 4,
    },
    colors: {
        error: "red",
        warn: "yellow",
        info: "green",
        request: "blue",
        response: "magenta",
    },
};
// Project root directory
const PROJECT_ROOT = path_1.default.dirname(__dirname);
// Enable colors for log levels
winston_1.default.addColors(customLevels.colors);
/**
 * Create a Winston logger with custom configuration.
 */
const logger = winston_1.default.createLogger({
    levels: customLevels.levels,
    format: combine(timestamp(), printf(({ level, timestamp, message }) => {
        return `[${level}] - ${timestamp}: ${message}`;
    }), metadata({ fillExcept: ["message", "level", "timestamp"] })),
    transports: [
        new winston_1.default.transports.Console(),
        new winston_1.default.transports.File({
            filename: path_1.default.join(PROJECT_ROOT, "../logs/server", "request-response.log"),
        }),
    ],
});
/**
 * Express middleware to log incoming requests and outgoing responses.
 *
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
const logRequestsAndResponse = (req, res, next) => {
    const { method, originalUrl } = req;
    const start = Date.now();
    // Log incoming request
    logger.log("request", `${method} -- ${originalUrl}`);
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        logger.log("response", `${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctcmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvY29tbXVuaWNhdGlvbi9tdy1yZXF1ZXN0UmVzcG9uc2VMb2dnZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFFQSxnREFBd0I7QUFDeEIsc0RBQThCO0FBRTlCLE1BQU0sRUFBRSxPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsR0FBRyxpQkFBTyxDQUFDLE1BQU0sQ0FBQztBQUVoRTs7R0FFRztBQUNILE1BQU0sWUFBWSxHQUFHO0lBQ3BCLE1BQU0sRUFBRTtRQUNQLEtBQUssRUFBRSxDQUFDO1FBQ1IsSUFBSSxFQUFFLENBQUM7UUFDUCxJQUFJLEVBQUUsQ0FBQztRQUNQLE9BQU8sRUFBRSxDQUFDO1FBQ1YsUUFBUSxFQUFFLENBQUM7S0FDWDtJQUNELE1BQU0sRUFBRTtRQUNQLEtBQUssRUFBRSxLQUFLO1FBQ1osSUFBSSxFQUFFLFFBQVE7UUFDZCxJQUFJLEVBQUUsT0FBTztRQUNiLE9BQU8sRUFBRSxNQUFNO1FBQ2YsUUFBUSxFQUFFLFNBQVM7S0FDbkI7Q0FDRCxDQUFDO0FBRUYseUJBQXlCO0FBQ3pCLE1BQU0sWUFBWSxHQUFHLGNBQUksQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7QUFFN0MsK0JBQStCO0FBQy9CLGlCQUFPLENBQUMsU0FBUyxDQUFDLFlBQVksQ0FBQyxNQUFNLENBQUMsQ0FBQztBQUV2Qzs7R0FFRztBQUNILE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsWUFBWSxDQUFDO0lBQ25DLE1BQU0sRUFBRSxZQUFZLENBQUMsTUFBTTtJQUMzQixNQUFNLEVBQUUsT0FBTyxDQUNkLFNBQVMsRUFBRSxFQUNYLE1BQU0sQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLFNBQVMsRUFBRSxPQUFPLEVBQU8sRUFBVSxFQUFFO1FBQ3JELE9BQU8sSUFBSSxLQUFLLE9BQU8sU0FBUyxLQUFLLE9BQU8sRUFBRSxDQUFDO0lBQ2hELENBQUMsQ0FBQyxFQUNGLFFBQVEsQ0FBQyxFQUFFLFVBQVUsRUFBRSxDQUFDLFNBQVMsRUFBRSxPQUFPLEVBQUUsV0FBVyxDQUFDLEVBQUUsQ0FBQyxDQUMzRDtJQUNELFVBQVUsRUFBRTtRQUNYLElBQUksaUJBQU8sQ0FBQyxVQUFVLENBQUMsT0FBTyxFQUFFO1FBQ2hDLElBQUksaUJBQU8sQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDO1lBQzNCLFFBQVEsRUFBRSxjQUFJLENBQUMsSUFBSSxDQUNsQixZQUFZLEVBQ1osZ0JBQWdCLEVBQ2hCLHNCQUFzQixDQUN0QjtTQUNELENBQUM7S0FDRjtDQUNELENBQUMsQ0FBQztBQUVIOzs7Ozs7R0FNRztBQUNILE1BQU0sc0JBQXNCLEdBQUcsQ0FDOUIsR0FBWSxFQUNaLEdBQWEsRUFDYixJQUFrQixFQUNYLEVBQUU7SUFDVCxNQUFNLEVBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxHQUFHLEdBQUcsQ0FBQztJQUNwQyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7SUFFekIsdUJBQXVCO0lBQ3ZCLE1BQU0sQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLEdBQUcsTUFBTSxPQUFPLFdBQVcsRUFBRSxDQUFDLENBQUM7SUFFckQsd0JBQXdCO0lBQ3hCLEdBQUcsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLEdBQUcsRUFBRTtRQUNyQixNQUFNLEVBQUUsVUFBVSxFQUFFLEdBQUcsR0FBRyxDQUFDO1FBQzNCLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxLQUFLLENBQUM7UUFDL0IsTUFBTSxDQUFDLEdBQUcsQ0FDVCxVQUFVLEVBQ1YsR0FBRyxNQUFNLE9BQU8sV0FBVyxPQUFPLFVBQVUsT0FBTyxHQUFHLElBQUksQ0FDMUQsQ0FBQztJQUNILENBQUMsQ0FBQyxDQUFDO0lBRUgsOEJBQThCO0lBQzlCLElBQUksRUFBRSxDQUFDO0FBQ1IsQ0FBQyxDQUFDO0FBRUYsa0JBQWUsc0JBQXNCLENBQUMifQ==