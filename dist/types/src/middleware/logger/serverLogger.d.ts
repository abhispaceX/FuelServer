interface MetadataOptions {
    operation: string;
    documentId?: string;
    documentName?: string;
    documentType?: string;
    ref?: any;
    context?: any;
    [key: string]: any;
}
/**
 * Initiate a Logger
 *
 * @param {string} fileUrl - URL of File for storage.
 * @returns logger object
 */
type LoggerFunctionType = (args: any, meta?: MetadataOptions) => void;
export declare const serverLogger: Record<string, LoggerFunctionType>;
export {};
