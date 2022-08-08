"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const { VALID_ACTIONS, SERVER_INIT_ACTIONS } = require('./ocpp');
const authorize = require('../../utils/ocpp/authorize');
const moment = require('moment');
const { resolve } = require('path');
const { createChargePointTransaction } = require('../../services/srvc-ocpp');
const { lookup } = require('../../utils/jsonHelper');
const { ChargePoint } = require('../../db/models/mdl-chargePoint');
const logger = require('../../utils/loggingHelper');

function requestHandler(
    ws,
    station,
    message = [messageType, messageId, action, request],
    isServerRequest
) {
    return new Promise((resolve, reject) => {
        try {
            if (isServerRequest) {
                sendServerRequest(ws, message, station, resolve, reject);
            }
            else {
                sendConfirmationRequest(ws, message, station, resolve, reject);
            }
        }
        catch (err) {
            reject({ status: 500, message: err })
        }
    })
};

function handleServerRequestMessage([messageType, messageId, action, payload], station) {
    let modreq = [messageType, messageId, action, JSON.stringify(payload)];
    return '[' + modreq.toString() + ']';
}

async function ConfStatusValidator(action, message, station) {
    if (message[3].idTag) {
        return new Promise((resolve, reject) => {
            ChargePoint.findById(station._id, (err, cp) => {
                cp.isAuth(action, message[3].idTag, resolve, reject);
            });
        })
    }
    else return ['Invalid', { idTag: 'UnAuthorized', expiryDate: moment().add(30, 's').utc().format() }]
}

async function handleConfMessage(action, message, station) {
    let resp;
    let currentTime = moment().utc().format();
    let authStatus = await ConfStatusValidator(action, message, station);
    let expiryDate = () => {
        if (authStatus[1]) {
            return authStatus[1].expiryDate;
        }
        else {
            return moment().add(30, 's').utc().format()
        }
    }
    let conf = [3, `"` + message[1] + `"`]
    if (action === 'Authorize') {
        conf.push(JSON.stringify(
            {
                "idTagInfo":
                    { "expiryDate": expiryDate(), "parentIdTag": message[3].idTag, "status": authStatus[0] }
            }
        ))
    }
    else if (action === 'BootNotification') {
        let confStatus = () => {
            if(station.boxSerialNumber === message[3].boxSerialNumber) return 'Accepted'
            else return 'Rejected'
        } 
        conf.push(JSON.stringify({ "status": confStatus(), "currentTime": currentTime, "interval": 60 }));
    }
    else if (action === 'Heartbeat') {
        conf.push(JSON.stringify({ "currentTime": currentTime }));
    }
    else if (action === 'MeterValues') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'DataTransfer') {
        conf.push(JSON.stringify({ "status": 'Accepted', data: 'Confirmation Data' }));
    }
    else if (action === 'DiagnosticsStatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'FirmwareStatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StartTransaction') {
        let tid = message[3].reservationId | 1;
        conf.push(JSON.stringify(
            {
                "idTagInfo": { "expiryDate": expiryDate(), "parentIdTag": message[3].idTag, "status": authStatus[0] },
                "transactionId": tid
            }
        ));
    }
    else if (action === 'StatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StopTransaction') {
        conf.push(JSON.stringify(
            {
                "idTagInfo": { "expiryDate": expiryDate(), "parentIdTag": message[3].idTag, "status": authStatus[0] },
            }
        ));
    }
    else {
        logger.info('Action not authorized... yet');
    }
    resp = '[' + conf.toString() + ']';
    return resp;
}

function sendConfirmationRequest(wsOCPPClient, message, station, cbres, cbrej) {
    try {
        let [messageType, messageId, action, payload] = message;
        handleConfMessage(action, message, station).then(resp => {
            wsOCPPClient.send(resp, (err) => {
                if (err) cbrej({ status: 400, message: err });
                else {
                    let message = action + ' Confirmation sent: ' + resp
                    logger.info(message);
                    cbres({ status: 200, message: message });
                }
            });
        });
    }
    catch (err) {
        cbrej({ status: 500, message: err })
    }
}

async function sendServerRequest(ws, req, station, cbres, cbrej) {
    try {
        let [messageType, messageId, action, payload] = req;
        let expirationTime = lookup(payload, 'expiryDate');
        createChargePointTransaction(action, station._id.toString(), payload, expirationTime[1]).then(async (tx) => {
            req[1] = tx.transaction._id.toString();
            let resp = await handleServerRequestMessage(req, station);
            ws.send(resp, (err) => {
                if (err) {
                    tx.transaction.status = 'Invalid';
                    tx.transaction.expirationTime = moment(Date.now()).utc();
                    tx.transaction.save((err, saveStatus) => {
                        cbrej({ status: 400, message: err, transaction: tx });
                    });
                }
                else {
                    let message = action + ' Request sent to /v1.6J/' + station.vendor + '/' + station.boxSerialNumber
                    logger.info(message);
                    cbres({ status: 200, message: message, transaction: tx });
                }
            });
        });
    }
    catch (err) {
        cbrej({ status: 500, message: err })
    }
}

module.exports = requestHandler;
