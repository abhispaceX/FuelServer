"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendUISocketMessage = void 0;
const WebSocket = __importStar(require("ws"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Sends a message to the user interface WebSocket.
 *
 * @param {any} wss - The WebSocket server object.
 * @param {any} message - The message to be sent to the user interface WebSocket.
 */
const sendUISocketMessage = function (wss, message) {
    try {
        let wsUIArray = [];
        if (wss?.clients) {
            wss.clients.forEach((e) => { if (e.protocol === 'logger')
                wsUIArray.push(e);
            else {
                return;
            } });
            if (wsUIArray.length > 0) {
                wsUIArray.forEach(wsUI => {
                    if (wsUI.readyState !== WebSocket.CLOSED || wsUI.readyState !== WebSocket.CLOSING) {
                        wsUI.send(message);
                    }
                    else {
                        serverLogger_1.serverLogger.error('UI Websocket is not Valid or the Connection is having an Issue');
                        return;
                    }
                });
            }
        }
        else
            return;
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
    }
};
exports.sendUISocketMessage = sendUISocketMessage;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1zb2NrZXRDb21tdW5pY2F0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYnNvY2tldHMvY3RybC1zb2NrZXRDb21tdW5pY2F0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBRUEsOENBQStCO0FBRS9CLHVFQUE4RTtBQUU5RTs7Ozs7R0FLRztBQUNJLE1BQU0sbUJBQW1CLEdBQUcsVUFBUyxHQUFRLEVBQUUsT0FBWTtJQUM5RCxJQUFJO1FBQ0EsSUFBSSxTQUFTLEdBQVUsRUFBRSxDQUFDO1FBQzFCLElBQUcsR0FBRyxFQUFFLE9BQU8sRUFBRTtZQUNiLEdBQUcsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUUsR0FBRyxJQUFJLENBQUMsQ0FBQyxRQUFRLEtBQUssUUFBUTtnQkFBRSxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO2lCQUFNO2dCQUFFLE9BQU87YUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3RHLElBQUcsU0FBUyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7Z0JBQ3JCLFNBQVMsQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLEVBQUU7b0JBQ3JCLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLENBQUMsTUFBTSxJQUFJLElBQUksQ0FBQyxVQUFVLEtBQUssU0FBUyxDQUFDLE9BQU8sRUFBRTt3QkFDL0UsSUFBSSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztxQkFDdEI7eUJBQ0k7d0JBQ0QsMkJBQU0sQ0FBQyxLQUFLLENBQUMsZ0VBQWdFLENBQUMsQ0FBQzt3QkFDL0UsT0FBTztxQkFDVjtnQkFDTCxDQUFDLENBQUMsQ0FBQzthQUNOO1NBQ0o7O1lBQ0ksT0FBTztLQUNmO0lBQ0QsT0FBTSxHQUFHLEVBQUU7UUFDUCwyQkFBTSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztLQUNyQjtBQUNMLENBQUMsQ0FBQTtBQXRCWSxRQUFBLG1CQUFtQix1QkFzQi9CIn0=