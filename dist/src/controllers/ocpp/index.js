"use strict";

const WebSocket = require('ws');
const util = require('util');
const { ChargingStation } = require('../../data/db/models/mdl-chargingStation');
global.wssDict = {};
global.ocppClients = [];  // for cleanup only
const port = process.env.OCPPPORT | 3080
const setTimeoutPromise = util.promisify(setTimeout);

const ocppController = require('./messageHandler.js');
const logger = require('../../utils/logger');
const serverLogger = logger();
const { Device } = require('../../data/db/models/mdl-device');
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');
const kill = require('kill-port');
const { ChargingStationSession } = require('../../data/db/models/mdl-chargingStationSession');
const requestHandler = require('./requestHandler');

function initiateOCPPServers() {
    ChargingStation.find({}).then(cps => {
        serverLogger.info('Available ChargingStation: ');
        if (cps.length > 0) {
            cps.forEach((e, i, arr) => {
                Device.findById(e.deviceId).then(device => {
                    if (device) {
                        if (device?.providerName) {
                            let wss = spawnClient('/ocpp/v1.6J/' + device.providerName + '/' + e.boxSerialNumber, e, device, pushOcppClient, popOcppClient);
                            let name = '/ocpp/v1.6J/' + device.providerName + '/' + e.boxSerialNumber;
                            wssDict[name] = wss;
                            serverLogger.info('Available Socket Connections: ' + name);
                            device.deviceStatus = 'Inactive';
                            device.save();
                        }
                        else {
                            serverLogger.error(device.deviceName + ' has no Provider, therefore cannot create a Websocket Link.');
                        }
                        return;
                    }
                }).catch(err => {
                    serverLogger.error(err);
                });
            });
        }
    }).catch(err => {
        serverLogger.error(err);
    });
    ChargingStation.watch().on('change', change => {
        if (change.operationType === 'insert') {
            Device.findById(change.fullDocument.deviceId).populate('assetId').then(device => {
                let wss = spawnClient('/ocpp/v1.6J/' + device.providerName + '/' + change.fullDocument.boxSerialNumber, device.assetId, device, pushOcppClient, popOcppClient);
                let name = '/ocpp/v1.6J/' + device.providerName + '/' + change.fullDocument.boxSerialNumber;
                wssDict[name] = wss;
                serverLogger.info('Available Socket Connections: ' + name)
            }).catch(err => {
                serverLogger.error(err);
            });
        }
        else if (change.operationType === 'update') {
            serverLogger.info('ChargingStation ' + change.documentKey._id.toString() + ' was updated: ' + JSON.stringify(change.updateDescription))
        }
        else {
            return;
            // serverLogger.info('Reinitiating ocpp servers...');
            // let wssKeys = Object.keys(wsDict);
            // cleanup().then(() => {
            //     wssKeys.forEach((key, index) => {
            //         wsDict[key].clients.forEach((socket) => {
            //             socket.close();
            //         });
            //         setTimeout(() => {
            //             // Second sweep, hard close
            //             // for everyone who's left
            //             wsDict[key].clients.forEach((socket) => {
            //                 if ([socket.OPEN, socket.CLOSING].includes(socket.readyState)) {
            //                     socket.terminate();
            //                 }
            //             });
            //         }, 10000);
            //     });
            //     reInitiateOCPPServers();
            // })
        }
    })
}

function reInitiateOCPPServers() {
    wssDict = {};
    ocppClients = [];  // for cleanup only
    initiateOCPPServers();
}

function pushOcppClient(ocppClient) {
    ocppClients.push(ocppClient)
}

function popOcppClient(ocppClient) {
    ocppClients = ocppClients.filter(ele => {
        return ele.id.toString() !== ocppClient.id.toString() || ele.isAlive === true;
    });
}

function getOcppClients() {
    return ocppClients;
}


function findOcppClient(station) {
    return ocppClients.find(e => {
        return e.id.toString() === station?._doc?._id.toString()
    });
}

function setOcppClientState(station, state) {
    let client;
    ocppClients.forEach((e) => {
        if (e.id.toString() === station?._doc?._id.toString()) {
            e.isAlive = state;
            client = e;
        }
    })
    return client;
}

function spawnClient(endpoint, station, device, pushOcppClient, popOcppClient) {
    const wss = new WebSocket.Server({ noServer: true });
    const _logger = logger(device.providerName + '/' + station.boxSerialNumber)
    wss.on('connection', (ws, req) => {
        try {
            let wsUI;
            const ip = req.socket.remoteAddress;
            ws.isAlive = true;
            ws.deviceName = device.providerName + '/' + device.boxSerialNumber;
            if (ws.protocol === 'logger') {
                serverLogger.info('OCPP Server Connected to Logger Socket: ' + req.url);
                _logger.info('OCPP Server Connected to Logger Socket: ' + req.url);
                ws.on('close', () => {
                    serverLogger.info('Logger Socket ' + req.url + ' closed');
                    _logger.info('Logger Socket ' + req.url + ' closed');
                });
                ws.on('error', (error) => {
                    serverLogger.error('Logger Socket Error: ' + error)
                    _logger.error('Logger Socket Error: ' + error)
                });
            }
            if (ws.protocol === 'ocpp1.6' || ws.protocol === '' || ws.protocol === 'ocpp2.0' || ws.protocol === 'ocpp2.1') {
                let wsUI, doc
                wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                const ocppClient = { id: station._doc._id, doc: station._doc, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
                pushOcppClient(ocppClient);
                let uiMsg = 'OCPP Socket Server Connected to ' + req.url
                sendUISocketMessage(wsUI, uiMsg)
                serverLogger.info('OCPP Socket Server Connected to Client ' + req.url)
                _logger.info('OCPP Socket Server Connected to Client ' + req.url)
                let bootMsg = '[2,"000BOOTTRIG","TriggerMessage",{"requestedMessage":"BootNotification"}]';
                ocppController.messageHandler(device, station, JSON.parse(bootMsg), ocppClients, wsUI);
                ws.on('pong', () => {
                    if (!ws.isAlive) {
                        ws.isAlive = true;
                        let ocppClient = setOcppClientState(station, true);
                        if (ocppClient) {
                            serverLogger.info('Websocket: ' + req.url + ' responded with a pong');
                            wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                            ChargingStation.findById(station._id, (err, cs) => {
                                if (err) {
                                    logger.error(err);
                                    throw (err);
                                }
                                Device.findById(cs._doc.deviceId, async (err, device) => {
                                    if (err) {
                                        logger.error(err);
                                        throw (err);
                                    }
                                    else {
                                        for (let i of cs.connectors) {
                                            let msg = '[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":' + i.connectorNumber + '}]';
                                            ocppController.messageHandler(device, cs, JSON.parse(msg), ocppClients, wsUI);
                                            if (i.activeSession) {
                                                let css = await ChargingStationSession.findById(i.activeSession);
                                                if (css.status === 'remoteStop') {
                                                    let remoteStopMessage =  [2, "000REMOTETRIG", 'RemoteStopTransaction', { transactionId: css.initiationDate, connectorId: 1 }]
                                                    //Stop transaction request to the charger.
                                                    ocppController.messageHandler(device, cs, remoteStopMessage, ocppClients, wsUI);
                                                }
                                            }
                                        }
                                    }
                                })
                            })
                        }
                        else {
                            serverLogger.info('Websocket: ' + req.url + ' responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection.');
                            ws.close();
                        }
                    }
                    else {
                        serverLogger.info('Websocket: ' + req.url + ' responded with a pong.');
                    }
                });
                ws.on('close', () => {
                    wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                    for (let i of station.connectors) {
                        ChargingStation.updateOne({ _id: station._id, "connectors.connectorNumber": i.connectorNumber }, { $set: { "connectors.$.chargingStatus": 'Disconnected' } }, (err, document) => {
                            if (err) {
                                _logger.error(err);
                            }
                        })
                    }
                    Device.updateOne({ _id: station.deviceId }, { deviceStatus: 'Inactive' }, (err, doc) => {
                        if (err) {
                            _logger.error(err);
                        }
                    })
                    ChargingStation.updateOne({ _id: station._id }, { statusNotification: 'Disconnected' }, (err, status) => {
                        if (err) {
                            serverLogger.error(err);
                        }
                        serverLogger.info('Charging Station ' + station.boxSerialNumber + ' status updated to Unavailable');
                        uiMsg = 'OCPP Client ' + req.url + ' closed';
                        sendUISocketMessage(wsUI, uiMsg)
                        serverLogger.info('OCPP Client ' + req.url + ' closed');
                        _logger.info('OCPP Client ' + req.url + ' closed');
                        setOcppClientState(station, false);
                        popOcppClient(ocppClient);
                        ws.terminate();
                    });
                });
                ws.on('error', (error) => {
                    wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                    uiMsg = JSON.stringify(error);
                    sendUISocketMessage(wsUI, uiMsg)
                    serverLogger.error(error)
                    _logger.error(error)
                    ws.close();
                });
                ws.on('message', (raw) => {
                    wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                    let msg;
                    if (Buffer.isBuffer(raw)) {
                        msg = raw.toString();
                    }
                    else {
                        msg = raw;
                    }
                    if (ws.isAlive) {
                        uiMsg = 'Message Received to Server by ' + station.boxSerialNumber + ': ' + msg;
                        sendUISocketMessage(wsUI, uiMsg)
                        _logger.info('Message Received to Server by ' + station.boxSerialNumber + ': ' + msg);
                        ocppController.messageHandler(device, station, JSON.parse(msg), ocppClients, wsUI);
                    }
                    else {
                        ws.isAlive = true;
                        let ocppClient = setOcppClientState(station, true);
                        if (ocppClient) {
                            serverLogger.info('Websocket: ' + req.url + ' responded with a pong');
                            wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                            for (let i of station.connectors) {
                                let msg = '[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":' + i.connectorNumber + '}]';
                                ocppController.messageHandler(device, station, JSON.parse(msg), ocppClients, wsUI);
                            }
                        }
                        else {
                            serverLogger.warn('Websocket: ' + req.url + ' responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection.');
                            ws.close();
                        }
                    }
                });
            }
        }
        catch (err) {
            serverLogger.error(err)
        }
    });
    const interval = setInterval(function ping() {
        wss.clients.forEach(function each(ws) {
            let ocppClient = findOcppClient(station)
            if (ocppClient) {
                if (ocppClient.isAlive === false) return ws.close();
            }
            if (ws.isAlive === false) return ws.close();
            ws.isAlive = false;
            setOcppClientState(station, false)
            ws.ping();
        });
    }, 300000);
    wss.on('close', function close() {
        clearInterval(interval);
    });
    return wss;
}

function cleanup() {
    serverLogger.info('Cleaning up before exit...');
    let wssKeys = Object.keys(wssDict);
    wssKeys.forEach(wss => {
        wssDict[wss].clients.forEach((socket) => {
            serverLogger.info('Socket Closing:' + socket.name);//w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
            socket.close();
        });
    });
    return new Promise((resolve, reject) => {
        ChargingStation.updateMany({}, { statusNotification: 'Unavailable' }, (err, res) => {
            if (err) reject(err);
            else {
                // Currently you can kill ports running on TCP or UDP protocols
                kill(process.env.OCPPPORT, 'tcp').catch(err => serverLogger.error(err));
                resolve(res);
            }
        });
        Device.updateMany({}, { deviceStatus: 'Inactive' }, (err, res) => {
            if (err) reject(err);
            else {
                // Currently you can kill ports running on TCP or UDP protocols
                kill(process.env.OCPPPORT, 'tcp').catch(err => serverLogger.error(err));
                resolve(res);
            }
        });
    })
    // let wssKeys = Object.keys(wssDict);
    // wssKeys.forEach(wss => {
    //     wssDict[wss].clients.forEach((socket) => {
    //         serverLogger.info('Socket Closing....:' + socket);//w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
    //         socket.close();
    //     });

    //     setTimeout(() => {
    //         // Second sweep, hard close
    //         // for everyone who's left
    //         wssDict[wss].clients.forEach((socket) => {
    //             if ([socket.OPEN, socket.CLOSING].includes(socket.readyState)) {
    //                 socket.terminate();
    //             }
    //         });
    //     }, 10000);
    // })
    // return new Promise(async (resolve, reject) => {
    //     if (client) {
    //         //client.ws.close();
    //         let activeSession = await client.getActiveSession?.();
    //         if (activeSession) {
    //             // create a dummy StopTransaction request to kill the tx
    //             serverLogger.info('ActiveSession before exit: ' + JSON.stringify(activeSession.doc, null, 4));
    //             let tid = activeSession.initiationDate;
    //             let payload = {
    //                 "transactionId": tid
    //             };
    //             let message = [2, "9999999", 'RemoteStopTransaction', payload];

    //             client.ws.send(JSON.stringify(message), () => {
    //                 let pendingReq = { messageId, action: 'RemoteStopTransaction', ...payload };
    //                 serverLogger.info(client.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
    //                 resolve(client.station + ' Connection Closed Securely');
    //             });
    //             client.ws.close();
    //             serverLogger.info(client.station + ' Websocket Connection Closed');
    //         }
    //     } 
    //     else {
    //         serverLogger.info('Client Undefined');
    //         console.error('Client Undefined');
    //         reject('Client Undefined')
    //     }
    //};
}

module.exports = {
    wssDict,
    getOcppClients,
    cleanup,
    initiateOCPPServers,
    reInitiateOCPPServers,
    sendUISocketMessage
}