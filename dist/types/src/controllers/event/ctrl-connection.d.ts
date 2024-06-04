/// <reference types="cookie-parser" />
import { Application, Request } from "express";
import { srvcDeviceReadByIdType } from "../../data/services";
/**
 * It initiates websocket server based on the port specified in the environment variable OCPPPORT. Else, it is defaulted to port 3080.
 *
 * @function
 * @exports
 * @param {Application} server - Express Server Application.
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
export declare function initiateWebsocketServer(server: Application): void;
export declare function initiateDeviceConnections(): Promise<void>;
export declare function deActivateDeviceConnections(): Promise<void>;
export declare function registerDevice(device: srvcDeviceReadByIdType, request: Request): Promise<any>;
