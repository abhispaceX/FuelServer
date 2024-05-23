/// <reference types="node" />
export {};
import { Device } from "../../data/prisma/generated/mongoClient";
import { ConnectionPolicyRelation } from "../../data/services";
import { IncomingMessage } from "http";
import WebSocket from "ws";
export declare function pushWebsocketClient(websocketClient: any): void;
export declare function popWebsocketClient(websocketClient: any): void;
export declare function getWebsocketClients(): any[];
export declare function findWebsocketClient(station: Device): any;
export declare function setWebsocketClientState(station: Device, state: boolean): any;
export declare function spawnWebsocketClient(endpoint: string, device: Device & {
    ConnectionPolicy: ConnectionPolicyRelation;
}, pushWebsocketClient: Function, popWebsocketClient: Function, logger: any): Promise<WebSocket.Server<typeof WebSocket, typeof IncomingMessage>>;
export declare function sendWEBSOCKETMessage(ws: any, payload: any, station: Device, wsUI?: any): Promise<unknown>;
export declare function cleanupWebsocket(): Promise<unknown>;
export declare let wssDict: Record<string, any>;
