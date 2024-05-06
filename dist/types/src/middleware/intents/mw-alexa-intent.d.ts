/// <reference types="cookie-parser" />
/// <reference types="qs" />
import { NextFunction, Request, Response } from "express";
import { ExpressAdapter } from "ask-sdk-express-adapter";
export declare const ControlDeviceIntentHandler: {
    canHandle(handlerInput: any): boolean;
    handle(handlerInput: any): any;
};
export declare const SetDeviceSettingsIntentHandler: {
    canHandle(handlerInput: any): boolean;
    handle(handlerInput: any): any;
};
export declare const CheckDeviceStatusIntentHandler: {
    canHandle(handlerInput: any): boolean;
    handle(handlerInput: any): any;
};
export declare const askAdapter: ExpressAdapter;
export declare function askHandler(req: Request, res: Response, next: NextFunction): void | import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>[];
