import { NextFunction, Request, Response, response } from "express";
import { httpRequestTimer, register } from "../../monitors";

import path from "path";
import winston from "winston";

const { combine, timestamp, printf, metadata } = winston.format;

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
const projectRoot = path.join(__dirname, `../../../logs/PID_${process.pid}/${formattedDate}`);

// Enable colors for log levels
winston.addColors(customLevels.colors);

/**
 * Create a Winston logger with custom configuration.
 */
const logger = winston.createLogger({
	levels: customLevels.levels,
	defaultMeta: { default: null },
	format: combine(
		//winston.format.colorize(),
		timestamp(),
		printf(({ level, timestamp, message }): string => {
			return `[${level}] - ${timestamp}: ${message}`;
		}),
		metadata({ fillExcept: ["message", "level", "timestamp"] })
	),
	transports: [
		new winston.transports.File({
			level: "response",
			filename: path.join(projectRoot, "request-response.log"),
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

const logRequestsAndResponse = (req: Request, res: Response, next: NextFunction): void => {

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
		httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);

		logger.log("response", `${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
		//serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
	});

	// Move to the next middleware
	next();
};

export default logRequestsAndResponse;
