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
export const extendResponseJSON = (req: Request, res: Response, next: NextFunction): void => {
	const excludedRoutes = ["/hooks/ask/skills/handler"];
	if (excludedRoutes.includes(req.path)) {
		return next(); // Skip this middleware for excluded routes
	} else {
		// Store original res.json and res.status functions
		const originalJson = res.json.bind(res);

		/**
		 * Custom JSON sender method.
		 *
		 * @param {number} statusCode - HTTP status code.
		 * @param {object} response - Data to be sent in response.
		 */
		res.customJson = function (statusCode: number, response: { error?: Error; message?: string; cache: boolean; data: any; status: number }) {
			// Create a timestamp in UTC
			const timestamp = new Date().toUTCString();
			const message = () => {
				if (response.message) return response.message;
				else if (response.error) return response.error.stack;
				else if (statusCode === 409 && !response.message) return "DB Duplication Error";
				else if (statusCode === 422 && !response.message) return "Invalid Request Format";
				else return null;
			};
			// Combine all data into a single payload
			const payload = {
				...response,
				status: statusCode,
				customStatus: response.status,
				timestamp,
				cache: response.cache || false,
				error: { ...response.error, stack: response.error?.stack, message: response.error?.message } || null,
				message: message(),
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
		res.json = function (response: { error?: Error; message?: string; cache?: boolean; data: any }) {
			const currentStatusCode = res.statusCode || 200;
			res.customJson(currentStatusCode, response);
			return res;
		};

		// Move to the next middleware
		next();
	}
};
