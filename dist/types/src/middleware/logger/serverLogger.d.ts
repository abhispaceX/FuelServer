export declare const serverLogger: {
    info: (args: any) => void;
    warn: (args: any) => void;
    error: (args: any) => void;
    debug: (args: any) => void;
    logger: any;
};
export declare function getFormattedDateForLogger(): string;
export declare function getDeviceLogger(connectionString: String): {
    info: (args: any) => void;
    warn: (args: any) => void;
    error: (args: any) => void;
    debug: (args: any) => void;
    logger: any;
};
