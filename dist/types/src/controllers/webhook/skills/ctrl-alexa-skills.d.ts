import { HandlerInput } from "ask-sdk-core";
import { ExpressAdapter } from "./alexa-adapter/adapter";
export declare const ControlDeviceIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): Promise<any>;
};
export declare const ConfirmDeviceNameIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): Promise<any>;
};
export declare const ConfirmSegmentIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): Promise<any>;
};
export declare const ConfirmSpaceIntentHandler: {
    canHandle(handlerInput: HandlerInput): boolean;
    handle(handlerInput: any): Promise<any>;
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
