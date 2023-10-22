import { Application, NextFunction, Request, Response } from "express";

// Extend the Express Response interface with a custom method
declare global {
	namespace Express {
		interface Response {
			customJson: (statusCode: number, data: any, err?: any) => void;
		}
	}
}

/**
 * Middleware function to extend the Express Response object.
 * @param {Request} req - The Express Request object.
 * @param {Response} res - The Express Response object.
 * @param {NextFunction} next - The next middleware function.
 */
export const extendResponseJSON = (
	req: Request,
	res: Response,
	next: NextFunction
): void => {
	// Store original res.json and res.status functions
	const originalJson = res.json.bind(res);

	/**
	 * Custom JSON sender method.
	 * 
	 * @param {number} statusCode - HTTP status code.
	 * @param {object} data - Data to be sent in response.
	 */
	res.customJson = function (
		statusCode: number,
		data: { error?: Error; message?: string; cache: boolean; data: any }
	) {
		// Create a timestamp in UTC
		const timestamp = new Date().toUTCString();

		// Combine all data into a single payload
		const payload = {
			status: statusCode,
			timestamp,
			...data,
		};

		// Use the original res.json method to send the response
		originalJson(payload);
	};

	/**
	 * Override res.json method.
	 * 
	 * @param {object} data - Data to be sent in response.
	 * @returns {Response} - The modified Response object.
	 */
	res.json = function (data: {
		error?: Error;
		message?: string;
		cache: boolean;
		data: any;
	}) {
		const currentStatusCode = res.statusCode || 200;
		res.customJson(currentStatusCode, data);
		return res;
	};

	// Move to the next middleware
	next();
};
