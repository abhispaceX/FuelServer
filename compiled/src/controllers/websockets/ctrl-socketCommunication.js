"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendUISocketMessage = void 0;
const ws_1 = __importDefault(require("ws"));
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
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
                    if (wsUI.readyState !== ws_1.default.CLOSED || wsUI.readyState !== ws_1.default.CLOSING) {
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
        (0, errorHandler_1.handleError)({ err, shouldThrow: false });
    }
};
exports.sendUISocketMessage = sendUISocketMessage;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1zb2NrZXRDb21tdW5pY2F0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYnNvY2tldHMvY3RybC1zb2NrZXRDb21tdW5pY2F0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUVBLDRDQUEwQjtBQUUxQix1RUFBNEY7QUFDNUYsdUVBQW1FO0FBRW5FOzs7OztHQUtHO0FBQ0ksTUFBTSxtQkFBbUIsR0FBRyxVQUFVLEdBQVEsRUFBRSxPQUFZO0lBQy9ELElBQUksQ0FBQztRQUNELElBQUksU0FBUyxHQUFVLEVBQUUsQ0FBQztRQUMxQixJQUFJLEdBQUcsRUFBRSxPQUFPLEVBQUUsQ0FBQztZQUNmLEdBQUcsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUUsR0FBRyxJQUFJLENBQUMsQ0FBQyxRQUFRLEtBQUssUUFBUTtnQkFBRSxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO2lCQUFNLENBQUM7Z0JBQUMsT0FBTztZQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN0RyxJQUFJLFNBQVMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ3ZCLFNBQVMsQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLEVBQUU7b0JBQ3JCLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxZQUFTLENBQUMsTUFBTSxJQUFJLElBQUksQ0FBQyxVQUFVLEtBQUssWUFBUyxDQUFDLE9BQU8sRUFBRSxDQUFDO3dCQUNoRixJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO29CQUN2QixDQUFDO3lCQUNJLENBQUM7d0JBQ0YsMkJBQVksQ0FBQyxLQUFLLENBQUMsZ0VBQWdFLENBQUMsQ0FBQzt3QkFDckYsT0FBTztvQkFDWCxDQUFDO2dCQUNMLENBQUMsQ0FBQyxDQUFDO1lBQ1AsQ0FBQztRQUNMLENBQUM7O1lBQ0ksT0FBTztJQUNoQixDQUFDO0lBQ0QsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNULElBQUEsMEJBQVcsRUFBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEVBQUUsS0FBSyxFQUFFLENBQUMsQ0FBQTtJQUM1QyxDQUFDO0FBQ0wsQ0FBQyxDQUFBO0FBdEJZLFFBQUEsbUJBQW1CLHVCQXNCL0IifQ==