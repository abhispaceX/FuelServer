import { NextFunction, Request, Response } from "express";
import { ErrorCodes, ServerError } from "./errorHandler";
import { serverLogger } from "../logger/serverLogger";

// Error-Handling Middleware
export const errorHandlerMiddleware = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    //Enforce Error Type is of Server Error
    if (err instanceof ServerError) err = err
    if (err instanceof Error) {
        err = new ServerError(err.message, ErrorCodes.INTERNAL_SERVER_ERROR, {name: err.name}, err );
    } else if (typeof err === 'string') {
        err = new ServerError(err, ErrorCodes.INTERNAL_SERVER_ERROR);
    } else {
        err = new ServerError('An Unknown Error Occurred', ErrorCodes.UNKNOWN_ERROR);
    }
    
    if (err instanceof ServerError) {
        res.status(err.statusCode).json({
            data: null,
            message: err.message,
            error: {
                status: err.statusCode,
                code: err.code,
                metadata: err.metadata,
                stack: (err.code === ErrorCodes.UNKNOWN_ERROR || err.code === ErrorCodes.INTERNAL_SERVER_ERROR) ? err.stack : undefined 
            }
        });
    }
};