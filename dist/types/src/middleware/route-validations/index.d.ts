import { Meta, ValidationChain } from "express-validator";
import { NextFunction, Request, Response } from "express";
export declare const objectFieldCheck: (object: any, validFields: any) => boolean;
export declare const isAccountValid: (val: string, request: Meta) => boolean;
export declare const isVendorValid: (val: string, request: Meta) => boolean;
export declare const isProjectValid: (val: string, request: Meta) => boolean;
export declare const isParameterValid: (val: string, request: Meta) => boolean;
export declare const isItemTypeValid: (val: string, request: Meta) => boolean;
export declare const isItemValid: (val: string, request: Meta) => boolean;
export declare const isCommunicationPolicyValid: (val: string, request: Meta) => boolean;
export declare const isDeviceValid: (val: string, request: Meta) => boolean;
export declare const isPostgresId: (value: string) => RegExpMatchArray | null;
export declare const isValidPayload: (string: string) => boolean;
export declare const isS3Url: (value: string) => boolean;
export declare const sanitizeAndValidate: (validations: ValidationChain[]) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const parameterIdsTypeCheck: (parameters: string[] | {
    push?: string[];
    pop?: string[];
}, request: Meta) => boolean;
