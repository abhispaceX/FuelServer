const logger = require("../logger")();
const WebSocket = require('ws');

exports.sendUISocketMessage = function(wsUI, message) {
    try {
        if(wsUI) {
            if (wsUI.readyState !== WebSocket.CLOSED || wsUI.readyState !== WebSocket.CLOSING) {
                wsUI.send(message);
            }
            else {
                logger.error('UI Websocket is not Valid or the Connection is having an Issue');
                return;
            }
        }
        else {
            logger.warn('UI Websocket is not defined');
            return;
        }
    }
    catch(err) {
        logger.error(err);
    }
}

