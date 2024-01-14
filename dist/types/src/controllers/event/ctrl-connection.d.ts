import { Application } from "express";
import { ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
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
/**
 * It spawns various types of connection means through which devices can connect to the server.
 * Example: Websockets
 *
 * @function
 * @exports
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
export declare function generateDeviceConnections(device: Device & {
    ConnectionPolicy: ConnectionPolicy;
}, transaction: any): Promise<string | null>;
export declare function initiateDeviceConnections(): Promise<void>;
export declare function deActivateDeviceConnections(): Promise<void>;
