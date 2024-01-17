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
const projectRoot = path_1.default.join(__dirname, '../../../logs/server');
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
            filename: path_1.default.join(projectRoot, "request-response.log")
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
    res.locals.startEpoch = start;
    // Log incoming request
    logger.log("request", `${method} -- ${originalUrl}`);
    //serverLogger.info(`${method} -- ${originalUrl}`)
    // Log outgoing response
    res.on("finish", () => {
        const { statusCode } = res;
        const end = Date.now() - start;
        logger.log("response", `${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
        //serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
    });
    // Move to the next middleware
    next();
};
exports.default = logRequestsAndResponse;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUdBLGdEQUF3QjtBQUV4QixzREFBOEI7QUFFOUIsTUFBTSxFQUFFLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDO0FBRWhFOztHQUVHO0FBQ0gsTUFBTSxZQUFZLEdBQUc7SUFDcEIsTUFBTSxFQUFFO1FBQ1AsS0FBSyxFQUFFLENBQUM7UUFDUixJQUFJLEVBQUUsQ0FBQztRQUNQLElBQUksRUFBRSxDQUFDO1FBQ1AsT0FBTyxFQUFFLENBQUM7UUFDVixRQUFRLEVBQUUsQ0FBQztLQUNYO0lBQ0QsTUFBTSxFQUFFO1FBQ1AsS0FBSyxFQUFFLEtBQUs7UUFDWixJQUFJLEVBQUUsUUFBUTtRQUNkLElBQUksRUFBRSxPQUFPO1FBQ2IsT0FBTyxFQUFFLE1BQU07UUFDZixRQUFRLEVBQUUsU0FBUztLQUNuQjtDQUNELENBQUM7QUFFRix5QkFBeUI7QUFDekIsTUFBTSxXQUFXLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsc0JBQXNCLENBQUMsQ0FBQztBQUVqRSwrQkFBK0I7QUFDL0IsaUJBQU8sQ0FBQyxTQUFTLENBQUMsWUFBWSxDQUFDLE1BQU0sQ0FBQyxDQUFDO0FBRXZDOztHQUVHO0FBQ0gsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxZQUFZLENBQUM7SUFDbkMsTUFBTSxFQUFFLFlBQVksQ0FBQyxNQUFNO0lBQ3hCLFdBQVcsRUFBRSxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUU7SUFDOUIsTUFBTSxFQUFFLE9BQU87SUFDYiw0QkFBNEI7SUFDNUIsU0FBUyxFQUFFLEVBQ1gsTUFBTSxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxFQUFVLEVBQUU7UUFDL0MsT0FBTyxJQUFJLEtBQUssT0FBTyxTQUFTLEtBQUssT0FBTyxFQUFFLENBQUM7SUFDakQsQ0FBQyxDQUFDLEVBQ0YsUUFBUSxDQUFDLEVBQUUsVUFBVSxFQUFFLENBQUMsU0FBUyxFQUFFLE9BQU8sRUFBRSxXQUFXLENBQUMsRUFBRSxDQUFDLENBQzVEO0lBQ0osVUFBVSxFQUFFO1FBQ1gsSUFBSSxpQkFBTyxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUM7WUFDM0IsS0FBSyxFQUFFLFVBQVU7WUFDakIsUUFBUSxFQUFFLGNBQUksQ0FBQyxJQUFJLENBQ2xCLFdBQVcsRUFDWCxzQkFBc0IsQ0FDdEI7U0FDRCxDQUFDO0tBQ0Y7Q0FDRCxDQUFDLENBQUM7QUFFSDs7Ozs7O0dBTUc7QUFDSCxNQUFNLHNCQUFzQixHQUFHLENBQzlCLEdBQVksRUFDWixHQUFhLEVBQ2IsSUFBa0IsRUFDWCxFQUFFO0lBQ1QsTUFBTSxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUUsR0FBRyxHQUFHLENBQUM7SUFDcEMsTUFBTSxLQUFLLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO0lBQ3pCLEdBQUcsQ0FBQyxNQUFNLENBQUMsVUFBVSxHQUFHLEtBQUssQ0FBQTtJQUU3Qix1QkFBdUI7SUFDdkIsTUFBTSxDQUFDLEdBQUcsQ0FBQyxTQUFTLEVBQUUsR0FBRyxNQUFNLE9BQU8sV0FBVyxFQUFFLENBQUMsQ0FBQztJQUNyRCxrREFBa0Q7SUFFbEQsd0JBQXdCO0lBQ3hCLEdBQUcsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLEdBQUcsRUFBRTtRQUNyQixNQUFNLEVBQUUsVUFBVSxFQUFFLEdBQUcsR0FBRyxDQUFDO1FBQzNCLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxLQUFLLENBQUM7UUFDL0IsTUFBTSxDQUFDLEdBQUcsQ0FDVCxVQUFVLEVBQ1YsR0FBRyxNQUFNLE9BQU8sV0FBVyxPQUFPLFVBQVUsT0FBTyxHQUFHLElBQUksQ0FDMUQsQ0FBQztRQUNGLCtFQUErRTtJQUNoRixDQUFDLENBQUMsQ0FBQztJQUVILDhCQUE4QjtJQUM5QixJQUFJLEVBQUUsQ0FBQztBQUNSLENBQUMsQ0FBQztBQUVGLGtCQUFlLHNCQUFzQixDQUFDIn0=