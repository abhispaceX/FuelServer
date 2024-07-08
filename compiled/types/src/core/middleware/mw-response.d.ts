import { NextFunction, Request, Response } from "express";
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
export declare const extendResponseJSON: (req: Request, res: Response, next: NextFunction) => void;
