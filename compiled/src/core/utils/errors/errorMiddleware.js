"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandlerMiddleware = void 0;
const errorHandler_1 = require("./errorHandler");
// Error-Handling Middleware
const errorHandlerMiddleware = (err, req, res, next) => {
    //Enforce Error Type is of Server Error
    if (err instanceof errorHandler_1.ServerError)
        err = err;
    else {
        if (err.name === "PrismaClientKnownRequestError") {
            err = new errorHandler_1.ServerError(err.meta.message || "Database Operation Error", errorHandler_1.ErrorCodes.KNOWN_PRISMA_ERROR, err.meta);
        }
        else if (err.name === "PrismaClientUnknownRequestError") {
            err = new errorHandler_1.ServerError(err?.meta?.message || "Database Operation Error", errorHandler_1.ErrorCodes.UNKNOWN_ERROR, err.meta);
        }
        else if (err instanceof Error) {
            err = new errorHandler_1.ServerError(err.message, errorHandler_1.ErrorCodes.INTERNAL_SERVER_ERROR, { name: err.name }, err);
        }
        else if (typeof err === "string") {
            err = new errorHandler_1.ServerError(err, errorHandler_1.ErrorCodes.INTERNAL_SERVER_ERROR);
        }
        else {
            err = new errorHandler_1.ServerError("An Unknown Error Occurred", errorHandler_1.ErrorCodes.UNKNOWN_ERROR);
        }
    }
    if (err instanceof errorHandler_1.ServerError) {
        (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: false, isFatal: err.statusCode >= 500 ? true : false });
        res.status(err.statusCode | 500).json({
            data: null,
            message: err.message,
            error: {
                status: err.statusCode | 500,
                code: err.code,
                metadata: err.metadata,
                stack: err.code === errorHandler_1.ErrorCodes.UNKNOWN_ERROR || err.code === errorHandler_1.ErrorCodes.INTERNAL_SERVER_ERROR ? err.stack : undefined,
            },
        });
    }
};
exports.errorHandlerMiddleware = errorHandlerMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXJyb3JNaWRkbGV3YXJlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvcmUvdXRpbHMvZXJyb3JzL2Vycm9yTWlkZGxld2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxpREFBc0U7QUFFdEUsNEJBQTRCO0FBQ3JCLE1BQU0sc0JBQXNCLEdBQUcsQ0FBQyxHQUFRLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDbkcsdUNBQXVDO0lBQ3ZDLElBQUksR0FBRyxZQUFZLDBCQUFXO1FBQUUsR0FBRyxHQUFHLEdBQUcsQ0FBQztTQUNyQyxDQUFDO1FBQ0wsSUFBSSxHQUFHLENBQUMsSUFBSSxLQUFLLCtCQUErQixFQUFFLENBQUM7WUFDbEQsR0FBRyxHQUFHLElBQUksMEJBQVcsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLE9BQU8sSUFBSSwwQkFBMEIsRUFBRSx5QkFBVSxDQUFDLGtCQUFrQixFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUNoSCxDQUFDO2FBQU0sSUFBSSxHQUFHLENBQUMsSUFBSSxLQUFLLGlDQUFpQyxFQUFFLENBQUM7WUFDM0QsR0FBRyxHQUFHLElBQUksMEJBQVcsQ0FBQyxHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU8sSUFBSSwwQkFBMEIsRUFBRSx5QkFBVSxDQUFDLGFBQWEsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDN0csQ0FBQzthQUFNLElBQUksR0FBRyxZQUFZLEtBQUssRUFBRSxDQUFDO1lBQ2pDLEdBQUcsR0FBRyxJQUFJLDBCQUFXLENBQUMsR0FBRyxDQUFDLE9BQU8sRUFBRSx5QkFBVSxDQUFDLHFCQUFxQixFQUFFLEVBQUUsSUFBSSxFQUFFLEdBQUcsQ0FBQyxJQUFJLEVBQUUsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUMvRixDQUFDO2FBQU0sSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUNwQyxHQUFHLEdBQUcsSUFBSSwwQkFBVyxDQUFDLEdBQUcsRUFBRSx5QkFBVSxDQUFDLHFCQUFxQixDQUFDLENBQUM7UUFDOUQsQ0FBQzthQUFNLENBQUM7WUFDUCxHQUFHLEdBQUcsSUFBSSwwQkFBVyxDQUFDLDJCQUEyQixFQUFFLHlCQUFVLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDOUUsQ0FBQztJQUNGLENBQUM7SUFDRCxJQUFJLEdBQUcsWUFBWSwwQkFBVyxFQUFFLENBQUM7UUFDaEMsSUFBQSwwQkFBVyxFQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsR0FBRyxDQUFDLFVBQVUsSUFBSSxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQztRQUN6RyxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxVQUFVLEdBQUcsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ3JDLElBQUksRUFBRSxJQUFJO1lBQ1YsT0FBTyxFQUFFLEdBQUcsQ0FBQyxPQUFPO1lBQ3BCLEtBQUssRUFBRTtnQkFDTixNQUFNLEVBQUUsR0FBRyxDQUFDLFVBQVUsR0FBRyxHQUFHO2dCQUM1QixJQUFJLEVBQUUsR0FBRyxDQUFDLElBQUk7Z0JBQ2QsUUFBUSxFQUFFLEdBQUcsQ0FBQyxRQUFRO2dCQUN0QixLQUFLLEVBQUUsR0FBRyxDQUFDLElBQUksS0FBSyx5QkFBVSxDQUFDLGFBQWEsSUFBSSxHQUFHLENBQUMsSUFBSSxLQUFLLHlCQUFVLENBQUMscUJBQXFCLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLFNBQVM7YUFDckg7U0FDRCxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBN0JXLFFBQUEsc0JBQXNCLDBCQTZCakMifQ==