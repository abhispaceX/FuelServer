"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.wssDict = exports.cleanupWebsocket = exports.sendWEBSOCKETMessage = exports.spawnWebsocketClient = exports.setWebsocketClientState = exports.findWebsocketClient = exports.getWebsocketClients = exports.popWebsocketClient = exports.pushWebsocketClient = void 0;
const action_1 = require("../api/action");
const services_1 = require("../../core/services");
const ws_1 = __importDefault(require("ws"));
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const mw_cache_1 = require("../../core/caching/mw-cache");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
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
        throw new errorHandler_1.ServerError("No ConnectionPolicy Found", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
    if (!connectionPolicy?.Certificate)
        throw new errorHandler_1.ServerError("No Certificate Found", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
    const certificate = await (0, services_1.srvcCertificateReadById)(connectionPolicy.Certificate.id);
    if (!(certificate?.certificatePEM && process.env.CACERT && certificate.privateKey))
        throw new errorHandler_1.ServerError("Invalid Certificate, could not validate Certificate Data.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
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
            if (ws.protocol === "FUS") {
                let wsUI, doc;
                wss.clients.forEach((e) => {
                    if (e.protocol === "logger")
                        wsUI = e;
                });
                const websocketClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
                pushWebsocketClient(websocketClient);
                ws.on("pong", () => {
                    if (!ws.isAlive) {
                        ws.isAlive = true;
                        let websocketClient = setWebsocketClientState(device, true);
                        if (websocketClient) {
                            serverLogger_1.serverLogger.info("Websocket Connection: " + device.ConnectionPolicy.connectionString + " responded with a pong", { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
                            logger?.connection(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong`);
                            wss.clients.forEach((e) => {
                                if (e.protocol === "logger")
                                    wsUI = e;
                                else {
                                    return;
                                }
                            });
                        }
                        else {
                            serverLogger_1.serverLogger.warn(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong, but doesn't exist within the cached client set. Closing Web Socket Connection.`, { operation: 'Pong', connectionType: '', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
                            logger?.connection(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong, but doesn't exist within the cached client set. Closing Web Socket Connection.`);
                            ws.close();
                        }
                    }
                    else {
                        serverLogger_1.serverLogger.info(`Websocket Connection for device ${device.ConnectionPolicy.connectionString}: " + req.url + " responded with a pong.`, { operation: 'Pong', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
                        logger?.connection(`Websocket Connection for device ${device.ConnectionPolicy.connectionString}: " + req.url + " responded with a pong.`);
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
                        serverLogger_1.serverLogger.warn("Device " + device.id + " status updated to Inactive", { operation: 'State', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
                        logger?.state("Device " + device.id + " status updated to Inactive");
                        serverLogger_1.serverLogger.warn("Websocket Client " + device.ConnectionPolicy.connectionString + " closed", { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
                        logger?.connection("Websocket Client " + device.ConnectionPolicy.connectionString + " closed");
                        setWebsocketClientState(device, false);
                        popWebsocketClient(websocketClient);
                        ws.terminate();
                    })
                        .catch((err) => {
                        (0, errorHandler_1.handleError)({ err: err, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldThrow: false, deviceLogger: logger });
                    });
                });
                ws.on("error", (error) => {
                    wss.clients.forEach((e) => {
                        if (e.protocol === "logger") {
                            wsUI = e;
                        }
                    });
                    (0, errorHandler_1.handleError)({ err: error, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldThrow: false, deviceLogger: logger });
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
                        (0, errorHandler_1.handleError)({ err, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldLog: true, shouldThrow: false, deviceLogger: logger });
                    }
                });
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
            else {
                new errorHandler_1.ServerError('Invalid Websocket Protocol, Secure Network Breach.', errorHandler_1.ErrorCodes.BAD_GATEWAY);
            }
        }
        catch (err) {
            (0, errorHandler_1.handleError)({ err, isFatal: true, shouldThrow: false });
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
        serverLogger_1.serverLogger.warn("Socket Server is being terminated for device with ID: " + device.ConnectionPolicy.connectionString, { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
        wss.clients.forEach((socket) => {
            serverLogger_1.serverLogger.warn("Socket Client Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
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
                    serverLogger_1.serverLogger.error("Websocket Error: " + err, { operation: 'Message', context: { payload, device: { id: station.id, deviceName: station.deviceName } } });
                    reject(err);
                }
                else {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2Vic29ja2V0cy9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxZQUFZLENBQUM7Ozs7OztBQU9iLDBDQUFtRztBQUNuRyxrREFXNkI7QUFHN0IsNENBQTJCO0FBQzNCLHVFQUFvRTtBQUVwRSwwREFBOEQ7QUFDOUQsdUVBQTRGO0FBRTVGLE1BQU0sQ0FBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO0FBQ3BCLE1BQU0sQ0FBQyxnQkFBZ0IsR0FBRyxFQUFFLENBQUMsQ0FBQyxtQkFBbUI7QUFFakQsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBRWxDLFNBQWdCLG1CQUFtQixDQUFDLGVBQW9CO0lBQ3ZELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCxrREFHQztBQUVELFNBQWdCLGtCQUFrQixDQUFDLGVBQW9CO0lBQ3RELHFCQUFxQjtJQUNyQixNQUFNLENBQUMsZ0JBQWdCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1FBQ2hFLE9BQU8sR0FBRyxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsS0FBSyxlQUFlLENBQUMsRUFBRSxDQUFDLFFBQVEsRUFBRSxJQUFJLEdBQUcsQ0FBQyxPQUFPLEtBQUssSUFBSSxDQUFDO0lBQ3BGLENBQUMsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQUxELGdEQUtDO0FBRUQsU0FBZ0IsbUJBQW1CO0lBQ2xDLE9BQU8sTUFBTSxDQUFDLGdCQUFnQixDQUFDO0FBQ2hDLENBQUM7QUFGRCxrREFFQztBQUVELFNBQWdCLG1CQUFtQixDQUFDLE9BQWU7SUFDbEQsT0FBTyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsSUFBSSxDQUFDLENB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