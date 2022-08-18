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

function initiateOCPPServers() {
    ChargingStation.find({}).then(cps => {
        logger.info('Available ChargingStation: ');
        if (cps.length > 0) {
            cps.forEach((e, i, arr) => {
                Device.findById(e.deviceId).then(device => {
                    let wss = spawnClient('/ocpp/v1.6J/' + device.providerName + '/' + e.boxSerialNumber, e, pushOcppClient, popOcppClient);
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
        logger.info('Reinitiating ocpp servers...');
        let wssKeys = Object.keys(wsDict);
        cleanup().then(() => {
            wssKeys.forEach((key, index) => {
                wsDict[key].clients.forEach((socket) => {
                    socket.close();
                });
                setTimeout(() => {
                    // Second sweep, hard close
                    // for everyone who's left
                    wsDict[key].clients.forEach((socket) => {
                        if ([socket.OPEN, socket.CLOSING].includes(socket.readyState)) {
                            socket.terminate();
                        }
                    });
                }, 10000);
            });
            reInitiateOCPPServers();
        })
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

function spawnClient(endpoint, station, pushOcppClient, popOcppClient) {
    const wss = new WebSocket.Server({ noServer: true });
    wss.on('connection', (ws, req) => {
        try {
            const ip = req.socket.remoteAddress;
            //let wsUI = new WebSocket('ws://lighthouse.wavefuel.in:8080/' + stationId + '/logs');
            const ocppClient = { id: station._doc._id, doc: station._doc, ws: ws, url: req.url, ip: ip, wsUI: null };
            pushOcppClient(ocppClient);
            logger.info('OCPP Socket Server Connected to ' + req.url)

            ws.on('close', () => {
                ws.close();
                logger.info('OCPP Client ' + req.url + ' closed');
                popOcppClient(ocppClient);
            });

            ws.on('error', (error) => logger.error(error));

            ws.on('message', (raw) => {
                let msg;
                if (Buffer.isBuffer(raw)) {
                    msg = raw.toString();
                    logger.info('Message Received to Server: ' + msg);
                }
                else {
                    msg = raw;
                    logger.info('Message Received to Server: ' + msg);
                }
                ocppController.messageHandler(station, JSON.parse(msg), ocppClients);
            });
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
    reInitiateOCPPServers
}