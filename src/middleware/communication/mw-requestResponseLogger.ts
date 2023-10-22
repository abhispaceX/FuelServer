import { NextFunction, Request, Response } from "express";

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
const PROJECT_ROOT = path.dirname(__dirname);

// Enable colors for log levels
winston.addColors(customLevels.colors);

/**
 * Create a Winston logger with custom configuration.
 */
const logger = winston.createLogger({
	levels: customLevels.levels,
	format: combine(
		timestamp(),
		printf(({ level, timestamp, message }: any): string => {
			return `[${level}] - ${timestamp}: ${message}`;
		}),
		metadata({ fillExcept: ["message", "level", "timestamp"] })
	),
	transports: [
		new winston.transports.Console(),
		new winston.transports.File({
			filename: path.join(
				PROJECT_ROOT,
				"logs/server",
				"request-response.log"
			),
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
const logRequestsAndResponse = (
	req: Request,
	res: Response,
	next: NextFunction
): void => {
	const { method, originalUrl } = req;
	const start = Date.now();

	// Log incoming request
	logger.log("request", `${method} -- ${originalUrl}`);

	// Log outgoing response
	res.on("finish", () => {
		const { statusCode } = res;
		const end = Date.now() - start;
		logger.log(
			"response",
			`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`
		);
	});

	// Move to the next middleware
	next();
};

export default logRequestsAndResponse;
