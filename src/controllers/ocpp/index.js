"use strict";

const WebSocket = require('ws');
const util = require('util');
const { ChargingStation } = require('../../db/models/mdl-chargingStation');
global.wsDict = {};
global.ocppClients = [];  // for cleanup only
const port = process.env.OCPPPORT | 3080
const setTimeoutPromise = util.promisify(setTimeout);

const ocppController = require('./messageHandler.js');
const logger = require('../../utils/logger');
const { Device } = require('../../db/models/mdl-device');
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');

function initiateOCPPServers() {
    ChargingStation.find({}).then(cps => {
        logger.info('Available ChargingStation: ');
        if (cps.length > 0) {
            cps.forEach((e, i, arr) => {
                Device.findById(e.deviceId).then(device => {
                    let wss = spawnClient('/ocpp/v1.6J/' + device.providerName + '/' + e.boxSerialNumber, e, device, pushOcppClient, popOcppClient);
                    let name = '/ocpp/v1.6J/' + device.providerName + '/' + e.boxSerialNumber;
                    wsDict[name] = wss;
                    logger.info('Available Socket Connections: ' + name)
                }).catch(err => {
                    logger.error(err);
                });
            });
        }
    }).catch(err => {
        logger.error(err);
    });
    ChargingStation.watch().on('change', change => {
        if (change.operationType === 'insert') {
            Device.findById(change.fullDocument.deviceId).then(device => {
                let wss = spawnClient('/ocpp/v1.6J/' + device.providerName + '/' + change.fullDocument.boxSerialNumber, change.fullDocument, device, pushOcppClient, popOcppClient);
                let name = '/ocpp/v1.6J/' + device.providerName + '/' + change.fullDocument.boxSerialNumber;
                wsDict[name] = wss;
                logger.info('Available Socket Connections: ' + name)
            }).catch(err => {
                logger.error(err);
            });
        }
        else if (change.operationType === 'update') {
            logger.info('ChargingStation ' + change.documentKey._id.toString() + ' was updated: ' + JSON.stringify(change.updateDescription))
        }
        else {
            return;
            // logger.info('Reinitiating ocpp servers...');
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
    wsDict = {};
    ocppClients = [];  // for cleanup only
    initiateOCPPServers();
}

function pushOcppClient(occpClient) {
    ocppClients.push(occpClient)
}

function popOcppClient(ocppClient) {
    ocppClients = ocppClients.filter(ele => {
        return ele.id.toString() !== ocppClient.id.toString();
    });
}

function spawnClient(endpoint, station, device, pushOcppClient, popOcppClient) {
    const wss = new WebSocket.Server({ noServer: true });
    wss.on('connection', (ws, req) => {
        try {
            let wsUI;
            const ip = req.socket.remoteAddress;
            if (ws.protocol === 'logger') {
                logger.info('OCPP Server Connected to Logger Socket: ' + req.url);
                ws.on('close', () => {
                    logger.info('Logger Socket ' + req.url + ' closed');
                });
                ws.on('error', (error) => {
                    logger.error('Logger Socket Error: ' + error)
                });
            }
            if (ws.protocol === 'ocpp1.6' || ws.protocol === '') {
                let wsUI
                wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                const ocppClient = { id: station._doc._id, doc: station._doc, ws: ws, url: req.url, ip: ip, wsUI: null };
                pushOcppClient(ocppClient);
                let uiMsg = 'OCPP Socket Server Connected to Client ' + req.url
                sendUISocketMessage(wsUI, uiMsg)
                logger.info('OCPP Socket Server Connected to Client ' + req.url)
                ws.on('close', () => {
                    wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                    uiMsg = 'OCPP Client ' + req.url + ' closed';
                    sendUISocketMessage(wsUI, uiMsg)
                    logger.info('OCPP Client ' + req.url + ' closed');
                    popOcppClient(ocppClient);
                });
                ws.on('error', (error) => {
                    wss.clients.forEach(e => { if (e.protocol === 'logger') wsUI = e; else { return; } });
                    uiMsg = JSON.stringify(error);
                    sendUISocketMessage(wsUI, uiMsg)
                    logger.error(error)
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
                    uiMsg = 'Message Received to Server: ' + msg;
                    sendUISocketMessage(wsUI, uiMsg)
                    logger.info('Message Received to Server: ' + msg);
                    ocppController.messageHandler(station, JSON.parse(msg), ocppClients, wsUI);
                });
            }
        }
        catch (err) {
            logger.error(err)
        }
    });
    return wss;
}

async function cleanup() {
    logger.info('Cleaning up before exit...');

    const res = ocppClients.map(client => {
        return new Promise(async (resolve, reject) => {
            if (client) {
                let activeTransaction// = client.getActiveTransaction();

                logger.info('activeTransaction before exit ' + JSON.stringify(activeTransaction, null, 4));

                if (activeTransaction) {
                    // create a dummy StopTransaction request to kill the tx
                    let { messageId, transactionId, idTag } = activeTransaction;
                    let payload = {
                        meterStop: 0,
                        timestamp: new Date().toISOString(),
                        transactionId,
                        idTag,
                        reason: 'Local'
                    };
                    let message = [2, messageId, 'StopTransaction', payload];

                    client.ws.send(JSON.stringify(message), () => {
                        // add to queue for handling StopTransaction conf
                        let pendingReq = { messageId, action: 'StopTransaction', ...payload };
                        client.addToQueue(pendingReq);
                    });
                }
            } else {
                console.error('Client undefined');
            }

            // do not close ws until the client receives the StopTransaction conf
            await setTimeoutPromise(1000);
            resolve(client.ws.close());
        });
    });

    await Promise.all(res);
    logger.info('Exited cleanly');
}

module.exports = {
    wsDict,
    ocppClients,
    cleanup,
    initiateOCPPServers,
    reInitiateOCPPServers,
    sendUISocketMessage
}