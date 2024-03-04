"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.wssDict = exports.cleanupWebsocket = exports.sendWEBSOCKETMessage = exports.spawnWebsocketClient = exports.setWebsocketClientState = exports.findWebsocketClient = exports.getWebsocketClients = exports.popWebsocketClient = exports.pushWebsocketClient = void 0;
const action_1 = require("../api/action");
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
                let freshDevice = await (0, services_1.srvcDeviceReadById)(device.id);
                let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(freshDevice.ConnectionPolicy.communicationPolicyId));
                let syncMessage = communicationPolicy.Messages.find((e) => e.policyType === "SYNC");
                if (syncMessage) {
                    (0, action_1.handleActionRouting)({
                        action: [{ payload: {}, topic: syncMessage.topic.replace("@{deviceId}", device.id) }],
                        isAutomated: true,
                        isUserGenerated: false,
                    });
                }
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
                            (0, action_1.processPublishData)(msg, freshDevice);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2Vic29ja2V0cy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQWFiLDBDQUd1QjtBQUN2QixrREFTNkI7QUFHN0IsNENBQTJCO0FBRzNCLHlFQUFpRTtBQUNqRSx1RUFBb0U7QUFHcEUsTUFBTSxDQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7QUFDcEIsTUFBTSxDQUFDLGdCQUFnQixHQUFHLEVBQUUsQ0FBQyxDQUFDLG1CQUFtQjtBQUVqRCxNQUFNLElBQUksR0FBRyxPQUFPLENBQUMsV0FBVyxDQUFDLENBQUM7QUFFbEMsU0FBZ0IsbUJBQW1CLENBQUMsZUFBb0I7SUFDdkQscUJBQXFCO0lBQ3JCLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQUhELGtEQUdDO0FBRUQsU0FBZ0Isa0JBQWtCLENBQUMsZUFBb0I7SUFDdEQscUJBQXFCO0lBQ3JCLE1BQU0sQ0FBQyxnQkFBZ0IsR0FBRyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7UUFDaEUsT0FBTyxHQUFHLENBQUMsRUFBRSxDQUFDLFFBQVEsRUFBRSxLQUFLLGVBQWUsQ0FBQyxFQUFFLENBQUMsUUFBUSxFQUFFLElBQUksR0FBRyxDQUFDLE9BQU8sS0FBSyxJQUFJLENBQUM7SUFDcEYsQ0FBQyxDQUFDLENBQUM7QUFDSixDQUFDO0FBTEQsZ0RBS0M7QUFFRCxTQUFnQixtQkFBbUI7SUFDbEMsT0FBTyxNQUFNLENBQUMsZ0JBQWdCLENBQUM7QUFDaEMsQ0FBQztBQUZELGtEQUVDO0FBRUQsU0FBZ0IsbUJBQW1CLENBQUMsT0FBZTtJQUNsRCxPQUFPLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFNLEVBQUUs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