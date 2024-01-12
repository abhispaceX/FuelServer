export {};

import * as WebSocket from "ws"

import { serverLogger as logger } from "../../middleware/logger/serverLogger";

/**
 * Sends a message to the user interface WebSocket.
 *
 * @param {any} wss - The WebSocket server object.
 * @param {any} message - The message to be sent to the user interface WebSocket.
 */
export const sendUISocketMessage = function(wss: any, message: any) {
    try {
        let wsUIArray: any[] = [];
        if(wss?.clients) {
            wss.clients.forEach((e: any) => { if (e.protocol === 'logger') wsUIArray.push(e); else { return; } });
            if(wsUIArray.length > 0) {
                wsUIArray.forEach(wsUI => {
                    if (wsUI.readyState !== WebSocket.CLOSED || wsUI.readyState !== WebSocket.CLOSING) {
                        wsUI.send(message);
                    }
                    else {
                        logger.error('UI Websocket is not Valid or the Connection is having an Issue');
                        return;
                    } 
                });
            }
        }
        else return;
    }
    catch(err) {
        logger.error(err);
    }
}

