import { Application } from "express";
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
export declare const askHandler: (server: Application) => Application;
