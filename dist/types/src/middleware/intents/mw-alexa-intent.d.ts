import * as ExpressAdapterDev from "ask-sdk-express-adapter";
import { HandlerInput } from "ask-sdk-core";
import { ExpressAdapter } from "./alexa/index";
export declare const ControlDeviceIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): any;
};
export declare const SetDeviceSettingsIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): any;
};
export declare const CheckDeviceStatusIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): any;
};
export declare const askAdapter: ExpressAdapter;
export declare const devAskAdapter: ExpressAdapterDev.ExpressAdapter;
