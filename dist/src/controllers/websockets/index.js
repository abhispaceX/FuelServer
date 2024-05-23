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
    if (!connectionPolicy)
        throw new Error("No ConnectionPolicy Found");
    if (!connectionPolicy?.Certificate)
        throw new Error("No Certificate Found");
    const certificate = await (0, services_1.srvcCertificateReadById)(connectionPolicy.Certificate.id);
    if (!(certificate?.certificatePEM && process.env.CACERT && certificate.privateKey))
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
                            key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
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
                                key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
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
                let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(freshDevice.Item.communicationPolicyId));
                let syncMessage = communicationPolicy.Messages.find((e) => e.policyType === "SYNC");
                const payloadData = {
                    // Data to be used for replacing values in the payload template
                    device: device,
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
                        key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2Vic29ja2V0cy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQU9iLDBDQUFtRztBQUNuRyxrREFXNkI7QUFHN0IsNENBQTJCO0FBQzNCLHlFQUFpRTtBQUNqRSx1RUFBb0U7QUFFcEUsMERBQThEO0FBRTlELE1BQU0sQ0FBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO0FBQ3BCLE1BQU0sQ0FBQyxnQkFBZ0IsR0FBRyxFQUFFLENBQUMsQ0FBQyxtQkFBbUI7QUFFakQsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBRWxDLFNBQWdCLG1CQUFtQixDQUFDLGVBQW9CO0lBQ3ZELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCxrREFHQztBQUVELFNBQWdCLGtCQUFrQixDQUFDLGVBQW9CO0lBQ3RELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1FBQ2hFLE9BQU8sR0FBRyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsS0FBSyxlQUFlLENBQUMsRUFBRSxDQUFDLFFBQVEsRUFBRSxJQUFJLEdBQUcsQ0FBQyxPQUFPLEtBQUssSUFBSSxDQUFDO0lBQ3BGLENBQUMsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQUxELGdEQUtDO0FBRUQsU0FBZ0IsbUJBQW1CO0lBQ2xDLE9BQU8sTUFBTSxDQUFDLGdCQUFnQixDQUFDO0FBQ2hDLENBQUM7QUFGRCxrREFFQztBQUVELFNBQWdCLG1CQUFtQixDQUFDLE9BQWU7SUFDbEQsT0FBTyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLENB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