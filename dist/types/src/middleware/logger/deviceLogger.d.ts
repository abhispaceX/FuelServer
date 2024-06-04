import { ConnectionPolicyRelation, ItemRelation, srvcDeviceReadByIdType } from "../../data/services";
import { Device } from "../../data/prisma/generated/mongoClient";
interface MetadataOptions {
    operation: string;
    documentId?: string;
    documentName?: string;
    documentType?: string;
    ref?: any;
    context?: any;
    [key: string]: any;
}
type LoggerFunctionType = (args: any, meta?: MetadataOptions) => void;
export declare function getDeviceLogger(device: srvcDeviceReadByIdType | Device & {
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    Item?: ItemRelation;
}): Record<string, LoggerFunctionType> | null | undefined;
export {};
