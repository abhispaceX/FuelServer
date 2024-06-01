import { NextFunction, Request, Response } from "express";
import { ErrorCodes, ServerError, handleError } from "./errorHandler";
import { serverLogger } from "../logger/serverLogger";

// Error-Handling Middleware
export const errorHandlerMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
    //Enforce Error Type is of Server Error
    if (err?.code && err.metadata && err.statusCode && err.reason)
        err = err
    else {
        if (err.name === 'PrismaClientKnownRequestError') {
            err = new ServerError(err.meta.message || err.message, ErrorCodes.DATABASE_TRANSACTION_FAILED, err.meta, err)
        }
        else if (err instanceof Error) {
            err = new ServerError(err.message, ErrorCodes.INTERNAL_SERVER_ERROR, { name: err.name }, err);
        } else if (typeof err === 'string') {
            err = new ServerError(err, ErrorCodes.INTERNAL_SERVER_ERROR);
        } else {
            err = new ServerError('An Unknown Error Occurred', ErrorCodes.UNKNOWN_ERROR);
        }
    }
    if (err instanceof ServerError) {
        handleError({ err, shouldLog: true, shouldThrow: false, isFatal: err.statusCode >= 500 ? true : false })
        res.status(err.statusCode | 500).json({
            data: null,
            message: err.message,
            error: {
                status: err.statusCode | 500,
                code: err.code,
                metadata: err.metadata,
                stack: (err.code === ErrorCodes.UNKNOWN_ERROR || err.code === ErrorCodes.INTERNAL_SERVER_ERROR) ? err.stack : undefined
            }
        });
    }
};