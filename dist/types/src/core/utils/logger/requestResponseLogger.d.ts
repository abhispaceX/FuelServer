import { NextFunction, Request, Response } from "express";
/**
 * Express middleware to log incoming requests and outgoing responses.
 *
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {NextFunction} next - Express next middleware function.
 */
declare const logRequestsAndResponse: (req: Request, res: Response, next: NextFunction) => void;
export default logRequestsAndResponse;
