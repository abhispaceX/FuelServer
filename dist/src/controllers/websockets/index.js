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
const mw_cache_1 = require("../../data/caching/mw-cache");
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
    if (!(connectionPolicy?.Certificate?.certificatePEM && process.env.CACERT && connectionPolicy?.Certificate.privateKey))
        throw new Error("");
    const wss = new ws_1.default.Server({
        noServer: true,
    });
    let disconnectTimeout = {
        value: null,
    };
    wss.on("connection", async (ws, req) => {
        try {
            const socket = req.socket;
            const ip = socket.remoteAddress;
            ws.isAlive = true;
            ws.deviceName = device.ConnectionPolicy.connectionString;
            if (ws.protocol === "logger") {
                serverLogger_1.serverLogger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
                logger?.deviceLogger?.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
                logger?.processLogger?.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
                ws.on("close", () => {
                    if (wss.clients.size === 0) {
                        clearTimeout(disconnectTimeout.value);
                        disconnectTimeout.value = setTimeout(() => {
                            if (wss && wss.clients.size === 0) {
                                wss.close();
                                global.wssDict[device.ConnectionPolicy.connectionString] = undefined;
                            }
                        }, 20 * 60 * 1000);
                    }
                    serverLogger_1.serverLogger.info("Logger Socket " + req.url + " closed");
                    logger?.deviceLogger?.info("Logger Socket " + req.url + " closed");
                    logger?.processLogger?.info("Logger Socket " + req.url + " closed");
                });
                ws.on("error", (error) => {
                    serverLogger_1.serverLogger.error("Logger Socket Error: " + error);
                    logger?.deviceLogger?.error("Logger Socket Error: " + error);
                    logger?.processLogger?.error("Logger Socket Error: " + error);
                });
                clearTimeout(disconnectTimeout.value);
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
                    (0, mw_cache_1.handleCacheData)("Write", [
                        {
                            key: device.ConnectionPolicy.connectionString,
                            data: {
                                processID: process.pid,
                                clusterID: process.ppid,
                            },
                        },
                    ]);
                });
                ws.on("close", () => {
                    if (wss.clients.size === 0) {
                        clearTimeout(disconnectTimeout.value);
                        disconnectTimeout.value = setTimeout(() => {
                            if (wss && wss.clients.size === 0) {
                                wss.close();
                                global.wssDict[device.ConnectionPolicy.connectionString] = undefined;
                            }
                        }, 20 * 60 * 1000);
                    }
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
                    logger?.deviceLogger?.error(error);
                    logger?.processLogger?.error(error);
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
                            (0, action_1.processPublishData)(msg, freshDevice).catch((err) => {
                                serverLogger_1.serverLogger.error(err);
                            });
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
                        (0, mw_cache_1.handleCacheData)("Write", [
                            {
                                key: device.ConnectionPolicy.connectionString,
                                data: {
                                    processID: process.pid,
                                    clusterID: process.ppid,
                                },
                            },
                        ]);
                    }
                    catch (err) {
                        serverLogger_1.serverLogger.error(err);
                    }
                });
                (0, ctrl_socketCommunication_1.sendUISocketMessage)(wsUI, uiMsg);
                serverLogger_1.serverLogger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
                logger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
                let freshDevice = await (0, services_1.srvcDeviceReadById)(device.id);
                let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(freshDevice.ConnectionPolicy.communicationPolicyId));
                let syncMessage = communicationPolicy.Messages.find((e) => e.policyType === "SYNC");
                const payloadData = {
                    // Data to be used for replacing values in the payload template
                    device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
                    deviceId: device.id,
                    operation: {
                        removeQuotes: (string) => {
                            return string;
                        },
                    },
                };
                if (syncMessage) {
                    (0, action_1.handleActionRouting)({
                        action: [{ payload: {}, topic: (0, action_1.fillPayloadTemplateValues)(syncMessage.topic, payloadData).result }],
                        isAutomated: true,
                        isUserGenerated: false,
                    }).catch((err) => {
                        serverLogger_1.serverLogger.error(err);
                    });
                }
                clearTimeout(disconnectTimeout.value);
                (0, mw_cache_1.handleCacheData)("Write", [
                    {
                        key: device.ConnectionPolicy.connectionString,
                        data: {
                            processID: process.pid,
                            clusterID: process.ppid,
                        },
                    },
                ]);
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
        serverLogger_1.serverLogger.info("Socket server is being terminated for device with ID: " + device.id);
        wss.clients.forEach((socket) => {
            serverLogger_1.serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
            socket.close();
        });
        clearTimeout(disconnectTimeout.value);
    });
    return wss;
}
exports.spawnWebsocketClient = spawnWebsocketClient;
async function sendWEBSOCKETMessage(ws, payload, station, wsUI) {
    return new Promise((resolve, reject) => {
        try {
            ws.send(payload, (err) => {
                if (err) {
                    serverLogger_1.serverLogger.error("Websocket Error: " + err);
                    reject(err);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2Vic29ja2V0cy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQWFiLDBDQUFtRztBQUNuRyxrREFVNkI7QUFHN0IsNENBQTJCO0FBRzNCLHlFQUFpRTtBQUNqRSx1RUFBb0U7QUFFcEUsMERBQThEO0FBRTlELE1BQU0sQ0FBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO0FBQ3BCLE1BQU0sQ0FBQyxnQkFBZ0IsR0FBRyxFQUFFLENBQUMsQ0FBQyxtQkFBbUI7QUFFakQsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBRWxDLFNBQWdCLG1CQUFtQixDQUFDLGVBQW9CO0lBQ3ZELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCxrREFHQztBQUVELFNBQWdCLGtCQUFrQixDQUFDLGVBQW9CO0lBQ3RELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1FBQ2hFLE9BQU8sR0FBRyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsS0FBSyxlQUFlLENBQUMsRUFBRSxDQUFDLFFBQVEsRUFBRSxJQUFJLEdBQUcsQ0FBQyxPQUFPLEtBQUssSUFBSSxDQUFDO0lBQ3BGLENBQUMsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQUxELGdEQUtDO0FBRUQsU0FBZ0IsbUJBQW1CO0lBQ2xDLE9BQU8sTUFBTSxDQUFDLGdCQUFnQixDQUFDO0FBQ2hDLENBQUM7QUFGRCxrREFFQztBQUVELFNBQWdCLG1CQUFtQixDQUFDLE9BQWU7SUFDbEQsT0FBTyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLENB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