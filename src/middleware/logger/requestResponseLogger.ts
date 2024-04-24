import { NextFunction, Request, Response } from "express";
import { reqResponseLogger, serverLogger } from "./serverLogger";

import { httpRequestTimer } from "../../monitors";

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
	reqResponseLogger.request(`${method} -- ${originalUrl}`);
	//serverLogger.info(`${method} -- ${originalUrl}`)

	// Log outgoing response
	res.on("finish", () => {
		const { statusCode } = res;
		const end = Date.now() - start;
		httpRequestTimer.labels(req.method, req.route?.path, res.statusCode.toString()).observe(end);

		reqResponseLogger.response(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`);
		//serverLogger.info(`${method} -- ${originalUrl} -- ${statusCode} -- ${end}ms`)
	});

	// Move to the next middleware
	next();
};

export default logRequestsAndResponse;
