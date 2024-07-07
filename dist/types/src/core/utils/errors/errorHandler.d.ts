export declare enum ErrorCodes {
    REDIS_NOT_CONFIGURED = 1000,
    PRISMA_NOT_CONFIGURED = 1001,
    S3_LOGGING_TRANSPORT_ERROR = 1002,
    ELASTICSEARCH_NOT_CONFIGURED = 1004,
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
    THIRD_PARTY_API_TIMEOUT = 1400,
    THIRD_PARTY_API_ERROR = 1401,
    THIRD_PARTY_API_RATE_LIMITED = 1402,
    THIRD_PARTY_API_INVALID_RESPONSE = 1403,
    UNKNOWN_ERROR = 1500,
    SERVICE_UNAVAILABLE = 1501,
    INTERNAL_SERVER_ERROR = 1502,
    NOT_IMPLEMENTED = 1503,
    BAD_GATEWAY = 1504,
    GATEWAY_TIMEOUT = 1505
}
export declare const ErrorStatusCodes: {
    [key in ErrorCodes]: number;
};
export declare class ServerError extends Error {
    readonly statusCode: number;
    readonly metadata: object;
    readonly code: ErrorCodes;
    readonly reason: string;
    constructor(message: string, code?: ErrorCodes, metadata?: object, error?: any);
}
interface HandleErrorOptions {
    err: any;
    metadata?: object;
    shouldThrow?: boolean;
    shouldLog?: boolean;
    isFatal?: boolean;
    deviceLogger?: Record<string, any> | null | undefined;
}
export declare const handleError: ({ err, metadata, shouldLog, shouldThrow, isFatal, deviceLogger }: HandleErrorOptions) => void;
export {};
