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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdFJlc3BvbnNlTG9nZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvbG9nZ2VyL3JlcXVlc3RSZXNwb25zZUxvZ2dlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUdBLGdEQUF3QjtBQUV4QixzREFBOEI7QUFFOUIsTUFBTSxFQUFFLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDO0FBRWhFOztHQUVHO0FBQ0gsTUFBTSxZQUFZLEdBQUc7SUFDcEIsTUFBTSxFQUFFO1FBQ1AsS0FBSyxFQUFFLENBQUM7UUFDUixJQUFJLEVBQUUsQ0FBQztRQUNQLElBQUksRUFBRSxDQUFDO1FBQ1AsT0FBTyxFQUFFLENBQUM7UUFDVixRQUFRLEVBQUUsQ0FBQztLQUNYO0lBQ0QsTUFBTSxFQUFFO1FBQ1AsS0FBSyxFQUFFLEtBQUs7UUFDWixJQUFJLEVBQUUsUUFBUTtRQUNkLElBQUksRUFBRSxPQUFPO1FBQ2IsT0FBTyxFQUFFLE1BQU07UUFDZixRQUFRLEVBQUUsU0FBUztLQUNuQjtDQUNELENBQUM7QUFFRix5QkFBeUI7QUFDekIsTUFBTSxXQUFXLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUMvQixNQUFNLElBQUksR0FBRyxXQUFXLENBQUMsV0FBVyxFQUFFLENBQUM7QUFDdkMsTUFBTSxLQUFLLEdBQUcsTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsMEJBQTBCO0FBQzdGLE1BQU0sR0FBRyxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxFQUFFLEdBQUcsQ0FBQyxDQUFDO0FBRTNELGtDQUFrQztBQUNsQyxNQUFNLGFBQWEsR0FBRyxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFLENBQUM7QUFDaEQsTUFBTSxXQUFXLEdBQUcsY0FBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUscUJBQXFCLE9BQU8sQ0FBQyxHQUFHLElBQUksYUFBYSxFQUFFLENBQUMsQ0FBQztBQUU5RiwrQkFBK0I7QUFDL0IsaUJBQU8sQ0FBQyxTQUFTLENBQUMsWUFBWSxDQUFDLE1BQU0sQ0FBQyxDQUFDO0FBRXZDOztHQUVHO0FBQ0gsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxZQUFZLENBQUM7SUFDbkMsTUFBTSxFQUFFLFlBQVksQ0FBQyxNQUFNO0lBQzNCLFdBQVcsRUFBRSxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUU7SUFDOUIsTUFBTSxFQUFFLE9BQU87SUFDZCw0QkFBNEI7SUFDNUIsU0FBUyxFQUFFLEVBQ1gsTUFBTSxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxFQUFVLEVBQUU7UUFDaEQsT0FBTyxJQUFJLEtBQUssT0FBTyxTQUFTLEtBQUssT0FBTyxFQUFFLENBQUM7SUFDaEQsQ0FBQyxDQUFDLEVBQ0YsUUFBUSxDQUFDLEVBQUUsVUFBVSxFQUFFLENBQUMsU0FBUyxFQUFFLE9BQU8sRUFBRSxXQUFXLENBQUMsRUFBRSxDQUFDLENBQzNEO0lBQ0QsVUFBVSxFQUFFO1FBQ1gsSUFBSSxpQkFBTyxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUM7WUFDM0IsS0FBSyxFQUFFLFVBQVU7WUFDakIsUUFBUSxFQUFFLGNBQUksQ0FBQyxJQUFJLENBQUMsV0FBVyxFQUFFLHNCQUFzQixDQUFDO1NBQ3hELENBQUM7S0FDRjtDQUNELENBQUMsQ0FBQztBQUVIOzs7Ozs7R0FNRztBQUNILE1BQU0sc0JBQXNCLEdBQUcsQ0FBQyxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQVEsRUFBRTtJQUN4RixNQUFNLEVBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxHQUFHLEdBQUcsQ0FBQztJQUNwQyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUM7SUFDekIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxVQUFVLEdBQUcsS0FBSyxDQUFDO0lBRTlCLHVCQUF1QjtJQUN2QixNQUFNLENBQUMsR0FBRyxDQUFDLFNBQVMsRUFBRSxHQUFHLE1BQU0sT0FBTyxXQUFXLEVBQUUsQ0FBQyxDQUFDO0lBQ3JELGtEQUFrRDtJQUVsRCx3QkFBd0I7SUFDeEIsR0FBRyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsR0FBRyxFQUFFO1FBQ3JCLE1BQU0sRUFBRSxVQUFVLEVBQUUsR0FBRyxHQUFHLENBQUM7UUFDM0IsTUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxHQUFHLEtBQUssQ0FBQztRQUMvQixNQUFNLENBQUMsR0FBRyxDQUFDLFVBQVUsRUFBRSxHQUFHLE1BQU0sT0FBTyxXQUFXLE9BQU8sVUFBVSxPQUFPLEdBQUcsSUFBSSxDQUFDLENBQUM7UUFDbkYsK0VBQStFO0lBQ2hGLENBQUMsQ0FBQyxDQUFDO0lBRUgsOEJBQThCO0lBQzlCLElBQUksRUFBRSxDQUFDO0FBQ1IsQ0FBQyxDQUFDO0FBRUYsa0JBQWUsc0JBQXNCLENBQUMifQ==