import { serverLogger } from "../logger/serverLogger";

// errorCodes.ts
export enum ErrorCodes {
    // Improper configuration for server start → 1000 - 1099 mostly 500 errors
    REDIS_NOT_CONFIGURED = 1000,
    PRISMA_NOT_CONFIGURED = 1001,
    S3_LOGGING_TRANSPORT_ERROR = 1002,
    ELASTICSEARCH_NOT_CONFIGURED = 1004,

    // Authentication and validation 1100 - 1199
    BAD_REQUEST = 1100,
    AUTHENTICATION_FAILED = 1101,
    ACCESS_DENIED = 1103,
    INVALID_API_KEY = 1104,
    SESSION_EXPIRED = 1105,
    INVALID_CSRF_TOKEN = 1106,
    TOO_MANY_REQUESTS = 1107,
    INVALID_INPUT = 1108,
    MISSING_REQUIRED_FIELDS = 1109,
    REQUEST_NOT_STRUCTURED = 1122,

    // Database 1200 - 1299
    DOCUMENT_NOT_FOUND = 1200,
    FAILED_TO_CREATE_DOCUMENT = 1201,
    FAILED_TO_READ_DOCUMENT = 1202,
    FAILED_TO_UPDATE_DOCUMENT = 1203,
    FAILED_TO_DELETE_DOCUMENT = 1204,
    UNIQUE_KEY_VALIDATION = 1205,
    FAILED_TO_ADD_TO_CACHE = 1211,
    FAILED_TO_GET_FROM_CACHE = 1212,
    FAILED_TO_EVICT_FROM_CACHE = 1213,
    FAILED_TO_CONNECT_TO_REDIS = 1214,
    FAILED_TO_DISCONNECT_FROM_REDIS = 1215,
    REDIS_CLIENT_CLOSED = 1216,
    INVALID_REDIS_CLIENT = 1217,
    DATABASE_TRANSACTION_FAILED = 1218,
    DATABASE_TIMEOUT = 1219,
    KNOWN_PRISMA_ERROR = 1220,

    // AWS 1300-1399
    FAILED_TO_CREATE_IN_AWS = 1301,
    FAILED_TO_GET_DATA_FROM_AWS = 1302,
    FAILED_TO_UPDATE_DATA_IN_AWS = 1303,
    FAILED_TO_DELETE_IN_AWS = 1304,
    FAILED_TO_PUBLISH = 1305,
    FAILED_TO_REGISTER_CERTIFICATE = 1306,
    FAILED_TO_ATTACH_IN_AWS = 1307,
    FAILED_TO_UPLOAD_FILE_TO_AWS = 1308,
    FAILED_TO_DOWNLOAD_FILE_FROM_AWS = 1309,
    FAILED_TO_GENERATE_FIRMWARE = 1310,
    LAMBDA_FUNCTION_ERROR = 1313,

    // External API
    THIRD_PARTY_API_TIMEOUT = 1400,
    THIRD_PARTY_API_ERROR = 1401,
    THIRD_PARTY_API_RATE_LIMITED = 1402,
    THIRD_PARTY_API_INVALID_RESPONSE = 1403,

    // General
    UNKNOWN_ERROR = 1500,
    SERVICE_UNAVAILABLE = 1501,
    INTERNAL_SERVER_ERROR = 1502,
    NOT_IMPLEMENTED = 1503,
    BAD_GATEWAY = 1504,
    GATEWAY_TIMEOUT = 1505,
}

export const ErrorStatusCodes: { [key in ErrorCodes]: number } = {
    // Improper configuration for server start → 1000 - 1099 mostly 500 errors
    [ErrorCodes.REDIS_NOT_CONFIGURED]: 500,
    [ErrorCodes.PRISMA_NOT_CONFIGURED]: 500,
    [ErrorCodes.S3_LOGGING_TRANSPORT_ERROR]: 500,
    [ErrorCodes.ELASTICSEARCH_NOT_CONFIGURED]: 500,

    // Authentication and validation 1100 - 1199
    [ErrorCodes.BAD_REQUEST]: 400,
    [ErrorCodes.AUTHENTICATION_FAILED]: 401,
    [ErrorCodes.ACCESS_DENIED]: 403,
    [ErrorCodes.INVALID_API_KEY]: 401,
    [ErrorCodes.SESSION_EXPIRED]: 401,
    [ErrorCodes.INVALID_CSRF_TOKEN]: 403,
    [ErrorCodes.TOO_MANY_REQUESTS]: 429,
    [ErrorCodes.INVALID_INPUT]: 400,
    [ErrorCodes.MISSING_REQUIRED_FIELDS]: 400,
    [ErrorCodes.REQUEST_NOT_STRUCTURED]: 400,

    // Database 1200 - 1299
    [ErrorCodes.DOCUMENT_NOT_FOUND]: 404, // Not Found
    [ErrorCodes.FAILED_TO_CREATE_DOCUMENT]: 400, // Internal Server Error
    [ErrorCodes.FAILED_TO_READ_DOCUMENT]: 400, // Bad Request
    [ErrorCodes.FAILED_TO_UPDATE_DOCUMENT]: 409, // Conflict
    [ErrorCodes.FAILED_TO_DELETE_DOCUMENT]: 409, // Conflict
    [ErrorCodes.UNIQUE_KEY_VALIDATION]: 422, // Unprocessable Entity
    [ErrorCodes.FAILED_TO_ADD_TO_CACHE]: 400, // Bad Request
    [ErrorCodes.FAILED_TO_GET_FROM_CACHE]: 400, // Bad Request

    [ErrorCodes.FAILED_TO_EVICT_FROM_CACHE]: 400, // Bad Request
    [ErrorCodes.FAILED_TO_CONNECT_TO_REDIS]: 500, // Internal Server Error
    [ErrorCodes.FAILED_TO_DISCONNECT_FROM_REDIS]: 500, // Internal Server Error
    [ErrorCodes.REDIS_CLIENT_CLOSED]: 500, // Internal Server Error
    [ErrorCodes.INVALID_REDIS_CLIENT]: 500, // Internal Server Error
    [ErrorCodes.DATABASE_TRANSACTION_FAILED]: 500, // Internal Server Error
    [ErrorCodes.DATABASE_TIMEOUT]: 504, // Gateway Timeout
    [ErrorCodes.KNOWN_PRISMA_ERROR]: 422,
    // AWS 1300-1399
    [ErrorCodes.FAILED_TO_CREATE_IN_AWS]: 500, // Internal Server Error
    [ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_DELETE_IN_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_PUBLISH]: 400, // Internal Server Error
    [ErrorCodes.FAILED_TO_REGISTER_CERTIFICATE]: 500, // Internal Server Error
    [ErrorCodes.FAILED_TO_ATTACH_IN_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS]: 424, // Failed Dependency
    [ErrorCodes.FAILED_TO_GENERATE_FIRMWARE]: 400, // Internal Server Error
    [ErrorCodes.LAMBDA_FUNCTION_ERROR]: 400, // Internal Server Error

    // External API 1400 - 1499
    [ErrorCodes.THIRD_PARTY_API_TIMEOUT]: 504, // Gateway Timeout
    [ErrorCodes.THIRD_PARTY_API_ERROR]: 502, // Bad Gateway
    [ErrorCodes.THIRD_PARTY_API_RATE_LIMITED]: 429, // Too Many Requests
    [ErrorCodes.THIRD_PARTY_API_INVALID_RESPONSE]: 502, // Bad Gateway

    // General 1500 - 1599
    [ErrorCodes.UNKNOWN_ERROR]: 500,
    [ErrorCodes.SERVICE_UNAVAILABLE]: 503,
    [ErrorCodes.INTERNAL_SERVER_ERROR]: 500,
    [ErrorCodes.NOT_IMPLEMENTED]: 501,
    [ErrorCodes.BAD_GATEWAY]: 502,
    [ErrorCodes.GATEWAY_TIMEOUT]: 504,
};

// Function to get the key name of an enum value
function getEnumKey(enumObject: any, enumValue: number): string {
    return Object.keys(enumObject).find(key => enumObject[key] === enumValue) || 'UNKNOWN_ERROR';
}

// Custom Error Class
export class ServerError extends Error {
    public readonly statusCode: number;
    public readonly metadata: object;
    public readonly code: ErrorCodes;
    public readonly reason: string;

    constructor(message: string, code: ErrorCodes = ErrorCodes.UNKNOWN_ERROR, metadata: object = {}, error?: any) {
        const errorMessage = error ? error?.message : (message || getEnumKey(ErrorCodes, code));
        super(errorMessage);
        this.reason = error ? error?.reason : getEnumKey(ErrorCodes, code);
        this.metadata = error ? error?.metadata : metadata;
        this.code = error ? error?.code : code;
        this.statusCode = ErrorStatusCodes[this.code];

        if (error && error.stack) {
            this.stack = error?.stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

interface HandleErrorOptions {
    err: any; // Allow any type of error
    metadata?: object;
    shouldThrow?: boolean;
    shouldLog?: boolean
    isFatal?: boolean;
    deviceLogger?: Record<string, any> | null | undefined;
}

export const handleError = ({ err, metadata = {}, shouldLog = true, shouldThrow = false, isFatal = false, deviceLogger }: HandleErrorOptions): void => {
    //Enforce Error Type is of Server Error
    if (err instanceof ServerError)
        err = err
    else {
        if (err.name === 'PrismaClientKnownRequestError') {
            err = new ServerError(err.meta.message || err.message, ErrorCodes.KNOWN_PRISMA_ERROR, err.meta)
        }
        else if (err instanceof Error) {
            err = new ServerError(err.message, ErrorCodes.INTERNAL_SERVER_ERROR, { name: err.name }, err);
        } else if (typeof err === 'string') {
            err = new ServerError(err, ErrorCodes.INTERNAL_SERVER_ERROR);
        } else {
            err = new ServerError('An Unknown Error Occurred', ErrorCodes.UNKNOWN_ERROR);
        }
    }
    //Handle Server Error Logging
    if (err instanceof ServerError && shouldLog) {
        if (isFatal) {
            serverLogger.fatal(err.message, { operation: 'FATAL_ERROR', code: err.code, reason: err.reason, context: { ...metadata, ...err.metadata, stack: err.stack } });
            if (deviceLogger) deviceLogger.fatal(err.message, { code: err.code, reason: err.reason, context: { ...metadata, ...err.metadata, stack: err.stack } })
        } else {
            serverLogger.error(err.message, { operation: 'ERROR', code: err.code, reason: err.reason, context: { ...metadata, ...err.metadata, stack: err.stack } });
            if (deviceLogger) deviceLogger.error(err.message, { code: err.code, reason: err.reason, context: { ...metadata, ...err.metadata, stack: err.stack } })
        }
    }

    if (shouldThrow) {
        throw err;
    }
};