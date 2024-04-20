export declare const serverLogger: Record<string, any> | {
    info: (args: any) => void;
    warn: (args: any) => void;
    error: (args: any) => void;
    debug: (args: any) => void;
    logger: any;
};
export declare function getFormattedDateForLogger(): string;
export declare function getDeviceLogger(connectionString: String): Record<string, any> | {
    info: (args: any) => void;
    warn: (args: any) => void;
    error: (args: any) => void;
    debug: (args: any) => void;
    logger: any;
};
