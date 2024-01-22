"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const monitors_1 = require("../../monitors");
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
const currentDate = new Date();
const year = currentDate.getFullYear();
const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
const day = String(currentDate.getDate()).padStart(2, "0");
// Format the date as "yyyy-mm-dd"
const formattedDate = `${year}-${month}-${day}`;
const projectRoot = path_1.default.join(__dirname, `../../../logs/PID_${process.pid}/${formattedDate}`);
// Enable colors for log levels
winston_1.default.addColors(customLevels.colors);
/**
 * Create a Winston logger with custom configuration.
 */
const logger = winston_1.default.createLogger({
    levels: customLevels.levels,
    defaultMeta: { default: null },
    format: combine(
    //winston.format.colorize(),
    timestamp(), printf(({ level, timestamp, message }) => {
        return `[${level}] - ${timestamp}: ${message}`;
    }), metadata({ fillExcept: ["message", "level", "timestamp"] })),
    transports: [
        new winston_1.default.transports.File({
            level: "response",
            filename: path_1.default.join(projectRoot, "request-response.log"),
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
// Create a custom histogram metric
const logRequestsAndResponse = (req, res, next) => {
    const { method, originalUrl } = req;
    const start = Date.now();
    res.locals.startEpoch = start;
    // Log incoming request
    logger.log("request", `${method} -- ${originalUrl}`);
    //serverLogger.info(`${method} -- ${originalUrl}`)
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        monitors_1.httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);
        logger.log("response", `${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
        //serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUNBLDZDQUE0RDtBQUU1RCxnREFBd0I7QUFDeEIsc0RBQThCO0FBRTlCLE1BQU0sRUFBRSxPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsR0FBRyxpQkFBTyxDQUFDLE1BQU0sQ0FBQztBQUVoRTs7R0FFRztBQUNILE1BQU0sWUFBWSxHQUFHO0lBQ3BCLE1BQU0sRUFBRTtRQUNQLEtBQUssRUFBRSxDQUFDO1FBQ1IsSUFBSSxFQUFFLENBQUM7UUFDUCxJQUFJLEVBQUUsQ0FBQztRQUNQLE9BQU8sRUFBRSxDQUFDO1FBQ1YsUUFBUSxFQUFFLENBQUM7S0FDWDtJQUNELE1BQU0sRUFBRTtRQUNQLEtBQUssRUFBRSxLQUFLO1FBQ1osSUFBSSxFQUFFLFFBQVE7UUFDZCxJQUFJLEVBQUUsT0FBTztRQUNiLE9BQU8sRUFBRSxNQUFNO1FBQ2YsUUFBUSxFQUFFLFNBQVM7S0FDbkI7Q0FDRCxDQUFDO0FBRUYseUJBQXlCO0FBQ3pCLE1BQU0sV0FBVyxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7QUFDL0IsTUFBTSxJQUFJLEdBQUcsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDO0FBQ3ZDLE1BQU0sS0FBSyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLDBCQUEwQjtBQUM3RixNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQztBQUUzRCxrQ0FBa0M7QUFDbEMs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