"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.wssDict = exports.cleanupWebsocket = exports.sendWEBSOCKETMessage = exports.spawnWebsocketClient = exports.setWebsocketClientState = exports.findWebsocketClient = exports.getWebsocketClients = exports.popWebsocketClient = exports.pushWebsocketClient = void 0;
const ctrl_action_1 = require("../api/ctrl-action");
const services_1 = require("../../data/services");
const ws_1 = __importDefault(require("ws"));
const ctrl_socketCommunication_1 = require("./ctrl-socketCommunication");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
global.wssDict = {};
global.webSocketClients = []; // for cleanup only
const kill = require("kill-port");
function pushWebsocketClient(websocketClient) {
    //! Add type for this
    global.webSocketClients.push(websocketClient);
}
exports.pushWebsocketClient = pushWebsocketClient;
function popWebsocketClient(websocketClient) {
    //! Add type for this
    global.webSocketClients = global.webSocketClients.filter((ele) => {
        return ele.id.toString() !== websocketClient.id.toString() || ele.isAlive === true;
    });
}
exports.popWebsocketClient = popWebsocketClient;
function getWebsocketClients() {
    return global.webSocketClients;
}
exports.getWebsocketClients = getWebsocketClients;
function findWebsocketClient(station) {
    return global.webSocketClients.find((e) => {
        return e.id.toString() === station?.id.toString();
    });
}
exports.findWebsocketClient = findWebsocketClient;
function setWebsocketClientState(station, state) {
    let client;
    global.webSocketClients.forEach((e) => {
        if (e.id.toString() === station?.id.toString()) {
            e.isAlive = state;
            client = e;
        }
    });
    return client;
}
exports.setWebsocketClientState = setWebsocketClientState;
async function spawnWebsocketClient(endpoint, device, pushWebsocketClient, popWebsocketClient, logger) {
    const connectionPolicy = await (0, services_1.srvcConnectionPolicyReadById)(device.ConnectionPolicy.id);
    if (!(connectionPolicy.Certificate.certificatePEM && process.env.CACERT && connectionPolicy.Certificate.privateKey))
        throw new Error("");
    const wss = new ws_1.default.Server({
        noServer: true,
        verifyClient: (info) => {
            serverLogger_1.serverLogger.info(info.req.client.authorized || {});
            return true;
        },
    });
    wss.on("connection", async (ws, req) => {
        try {
            const socket = req.socket;
            const ip = socket.remoteAddress;
            ws.isAlive = true;
            ws.deviceName = device.ConnectionPolicy.connectionString;
            if (ws.protocol === "logger") {
                serverLogger_1.serverLogger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
                logger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
                ws.on("close", () => {
                    serverLogger_1.serverLogger.info("Logger Socket " + req.url + " closed");
                    logger.info("Logger Socket " + req.url + " closed");
                });
                ws.on("error", (error) => {
                    serverLogger_1.serverLogger.error("Logger Socket Error: " + error);
                    logger.error("Logger Socket Error: " + error);
                });
            }
            else if (ws.protocol === "FUS") {
                let wsUI, doc;
                wss.clients.forEach((e) => {
                    if (e.protocol === "logger")
                        wsUI = e;
                });
                const websocketClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
                pushWebsocketClient(websocketClient);
                let uiMsg = "WEBSOCKET Socket Server Connected to " + req.url;
                (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, uiMsg);
                serverLogger_1.serverLogger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
                logger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
                let bootMsg = '[2,"000BOOTTRIG","TriggerMessage",{"requestedMessage":"BootNotification"}]';
                ws.send(bootMsg);
                ws.on("pong", () => {
                    if (!ws.isAlive) {
                        ws.isAlive = true;
                        let websocketClient = setWebsocketClientState(device, true);
                        if (websocketClient) {
                            serverLogger_1.serverLogger.info("Websocket: " + req.url + " responded with a pong");
                            wss.clients.forEach((e) => {
                                if (e.protocol === "logger")
                                    wsUI = e;
                                else {
                                    return;
                                }
                            });
                        }
                        else {
                            serverLogger_1.serverLogger.info("Websocket: " +
                                req.url +
                                " responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection.");
                            ws.close();
                        }
                    }
                    else {
                        serverLogger_1.serverLogger.info("Websocket: " + req.url + " responded with a pong.");
                    }
                });
                ws.on("close", () => {
                    wss.clients.forEach((e) => {
                        if (e.protocol === "logger")
                            wsUI = e;
                        else {
                            return;
                        }
                    });
                    (0, services_1.srvcDeviceUpdate)({
                        data: {
                            deviceStatus: "INACTIVE",
                        },
                        where: {
                            id: device.id,
                        },
                    })
                        .then(() => {
                        serverLogger_1.serverLogger.info("Device " + device.id + " status updated to Inactive");
                        uiMsg = "WEBSOCKET Client " + req.url + " closed";
                        (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, uiMsg);
                        serverLogger_1.serverLogger.info(uiMsg);
                        logger.info(uiMsg);
                        setWebsocketClientState(device, false);
                        popWebsocketClient(websocketClient);
                        ws.terminate();
                    })
                        .catch((err) => {
                        serverLogger_1.serverLogger.error(err);
                    });
                });
                ws.on("error", (error) => {
                    wss.clients.forEach((e) => {
                        if (e.protocol === "logger") {
                            wsUI = e;
                        }
                    });
                    uiMsg = JSON.stringify(error);
                    (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, uiMsg);
                    serverLogger_1.serverLogger.error(error);
                    logger.error(error);
                    ws.close();
                });
                ws.on("message", async (raw) => {
                    try {
                        wss.clients.forEach((e) => {
                            if (e.protocol === "logger") {
                                wsUI = e;
                            }
                        });
                        let msg;
                        if (Buffer.isBuffer(raw)) {
                            msg = raw.toString();
                        }
                        else {
                            msg = raw;
                        }
                        if (ws.isAlive) {
                            //! This if else is sketchy.
                            uiMsg = "Message Received to Server by " + device.id + ": " + msg;
                            (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, uiMsg);
                            let freshDevice = await (0, services_1.srvcDeviceReadById)(device.id);
                            let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(freshDevice.ConnectionPolicy.communicationPolicyId));
                            let messagingPolicy;
                            if (!communicationPolicy) {
                                throw new Error("Communication Policy not found!");
                            }
                            let message, topic, body;
                            if (communicationPolicy.messageFormat === "JSON") {
                                message = JSON.parse(msg);
                            }
                            else if (communicationPolicy.messageFormat === "ARRAY") {
                                message = JSON.parse(msg);
                            }
                            else {
                                throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
                            }
                            const paramRegex = /\$\{([^}]+)\}/g;
                            let newTemplateObject = JSON.parse(communicationPolicy.messageStructure.replace(paramRegex, (match) => `"${match}"`));
                            let extractedData = (0, ctrl_action_1.extractDataFromObjectTemplate)(newTemplateObject, message, paramRegex, ctrl_action_1.extractData);
                            topic = "websocket/device/@{deviceId}/" + extractedData["topic"][1];
                            body = extractedData["body"][1];
                            let _messagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
                            if (!_messagingPolicy) {
                                throw new Error("No messaging Policy was found");
                            }
                            messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(_messagingPolicy.id);
                            if (!messagingPolicy) {
                                throw new Error("No messaging Policy was found");
                            }
                            await (0, ctrl_action_1.processPublishData)(body, freshDevice, messagingPolicy);
                        }
                        else {
                            ws.isAlive = true;
                            let websocketClient = setWebsocketClientState(device, true);
                            if (websocketClient) {
                                serverLogger_1.serverLogger.info("Websocket: " + req.url + " responded with a pong");
                                wss.clients.forEach((e) => {
                                    if (e.protocol === "logger")
                                        wsUI = e;
                                    else {
                                        return;
                                    }
                                });
                            }
                            else {
                                serverLogger_1.serverLogger.warn("Websocket: " +
                                    req.url +
                                    " responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection.");
                                ws.close();
                            }
                        }
                    }
                    catch (err) {
                        serverLogger_1.serverLogger.error(err);
                    }
                });
            }
        }
        catch (err) {
            serverLogger_1.serverLogger.error(err);
        }
    });
    const interval = setInterval(function ping() {
        wss.clients.forEach(function each(ws) {
            let websocketClient = findWebsocketClient(device);
            if (websocketClient) {
                if (websocketClient.isAlive === false)
                    return ws.close();
            }
            if (ws.isAlive === false)
                return ws.close();
            ws.isAlive = false;
            setWebsocketClientState(device, false);
            ws.ping();
        });
    }, 300000);
    wss.on("close", function close() {
        clearInterval(interval);
        wss.clients.forEach((socket) => {
            serverLogger_1.serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
            socket.close();
        });
    });
    return wss;
}
exports.spawnWebsocketClient = spawnWebsocketClient;
async function sendWEBSOCKETMessage(ws, payload, station, wsUI) {
    return new Promise((resolve, reject) => {
        try {
            ws.send(payload, (err) => {
                if (err) {
                    throw err;
                }
                else {
                    if (wsUI)
                        (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, "Request sent to " + station.id + " with the following payload: " + payload);
                    serverLogger_1.serverLogger.info("Request sent to " + station.id + " with the following payload: " + payload);
                    resolve({ payload, status: true });
                }
            });
        }
        catch (err) {
            serverLogger_1.serverLogger.error("Websocket Error: " + err);
            reject(err);
        }
    });
}
exports.sendWEBSOCKETMessage = sendWEBSOCKETMessage;
function cleanupWebsocket() {
    serverLogger_1.serverLogger.info("Cleaning up before exit...");
    let wssKeys = Object.keys(global.wssDict);
    wssKeys.forEach((wss) => {
        global.wssDict[wss].clients.forEach((socket) => {
            serverLogger_1.serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
            socket.close();
        });
    });
    return new Promise((resolve, reject) => {
        (0, services_1.srvcDeviceUpdateMany)({
            data: {
                deviceStatus: "UNAVAILABLE", //! Should I put this unavailable or inactive?
            },
        })
            .then((res) => {
            kill(process.env.WEBSOCKETPORT, "tcp").catch((err) => serverLogger_1.serverLogger.error(err));
            resolve(res);
        })
            .catch((err) => reject(err));
    });
}
exports.cleanupWebsocket = cleanupWebsocket;
exports.wssDict = global.wssDict;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2Vic29ja2V0cy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQWFiLG9EQUF1STtBQUN2SSxrREFTNkI7QUFHN0IsNENBQTJCO0FBRzNCLHlFQUFpRTtBQUNqRSx1RUFBb0U7QUFHcEUsTUFBTSxDQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7QUFDcEIsTUFBTSxDQUFDLGdCQUFnQixHQUFHLEVBQUUsQ0FBQyxDQUFDLG1CQUFtQjtBQUVqRCxNQUFNLElBQUksR0FBRyxPQUFPLENBQUMsV0FBVyxDQUFDLENBQUM7QUFFbEMsU0FBZ0IsbUJBQW1CLENBQUMsZUFBb0I7SUFDdkQscUJBQXFCO0lBQ3JCLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQUhELGtEQUdDO0FBRUQsU0FBZ0Isa0JBQWtCLENBQUMsZUFBb0I7SUFDdEQscUJBQXFCO0lBQ3JCLE1BQU0sQ0FBQyxnQkFBZ0IsR0FBRyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7UUFDaEUsT0FBTyxHQUFHLENBQUMsRUFBRSxDQUFDLFFBQVEsRUFBRSxLQUFLLGVBQWUsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLElBQUksR0FBRyxDQUFDLE9BQU8sS0FBSyxJQUFJLENBQUM7SUFDcEYsQ0FBQyxDQUFDLENBQUM7QUFDSixDQUFDO0FBTEQsZ0RBS0M7QUFFRCxTQUFnQixtQkFBbUI7SUFDbEMsT0FBTyxNQUFNLENBQUMsZ0JBQWdCLENBQUM7QUFDaEMsQ0FBQztBQUZELGtEQUVDO0FBRUQsU0FBZ0IsbUJBQW1CLENBQUMsT0FBZTtJQUNsRCxPQUFPLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFNLEVBQUUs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