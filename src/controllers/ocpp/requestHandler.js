"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const moment = require('moment');
const { createChargingStationTransaction } = require('../../services/srvc-ocpp');
const { ChargingStation } = require('../../db/models/mdl-chargingStation');
const { ChargingStationSession } = require('../../db/models/mdl-chargingStationSession');
const logger = require('../../utils/logger');
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');

function requestHandler(
    ws,
    station,
    message = [messageType, messageId, action, request],
    isServerRequest,
    wsUI
) {
    return new Promise((resolve, reject) => {
        try {
            if (isServerRequest) {
                sendServerRequest(ws, message, station, wsUI, resolve, reject);
            }
            else {
                sendConfirmationRequest(ws, message, station, wsUI, resolve, reject);
            }
        }
        catch (err) {
            reject({ status: 500, message: err })
        }
    })
};

async function handleServerRequestMessage([messageType, messageId, action, payload], station) {
    let modreq = [messageType, `"` + messageId + `"`, `"` + action + `"`, JSON.stringify(payload)];
    return '[' + modreq.toString() + ']';
}

async function ConfStatusValidator(action, message, station) {
    if (message[3].idTag) {
        return new Promise((resolve, reject) => {
            ChargingStation.findById(station._id, (err, cp) => {
                cp.isAuth(action, message[3].idTag, resolve, reject);
            });
        })
    }
    else return ['Invalid', { idTag: 'UnAuthorized', expiryDate: moment().add(30, 's').utc().format() }]
}

async function handleConfMessage(action, message, station) {
    let resp;
    let currentTime = moment.utc().format();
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
            if (station.boxSerialNumber === message[3].boxSerialNumber) return 'Accepted'
            else return 'Accepted' //'Rejected'
        }
        conf.push(JSON.stringify({ "status": confStatus(), "currentTime": currentTime, "interval": 60 }));
    }
    else if (action === 'Heartbeat') {
        conf.push(JSON.stringify({ "currentTime": currentTime }));
    }
    else if (action === 'MeterValues') {
        if(message[3].transactionId) {
            ChargingStationSession.updateOne({initiationDate: message[3].transactionId}, {recentMeterValue: message[3].meterValue[0].sampledValue}, (err, status) => {
                if(err) logger.error(err);
                logger.info('Charging Station ' + station.boxSerialNumber + ' Session Meter Value was updated with: ' + message[3].meterValue[0].sampledValue);    
            })
        }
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
        let expirationTime = expiryDate();
        let csResp = await createChargingStationTransaction(action, message[3].idTag, station._id.toString(), message[3], expirationTime)
        let tid = csResp.session.transactionId
        conf.push(JSON.stringify(
            {
                "idTagInfo": { "expiryDate": csResp.session.idTag.expiryDate.toString(), "parentIdTag": csResp.session.idTag.parentIdTag, "status": authStatus[0] },
                "transactionId": tid
            }
        ));
    }
    else if (action === 'StatusNotification') {
        ChargingStation.updateOne({_id: station._id}, {statusNotification: message[3].status}, (err, status) => {
            if(err) logger.error(err);
            logger.info('Charging Station ' + station.boxSerialNumber + ' status updated to ' + message[3].status);
        });
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StopTransaction') {
        let expirationTime = expiryDate();
        let csResp = await createChargingStationTransaction(action, message[3].idTag, station._id.toString(), message[3], expirationTime)
        conf.push(JSON.stringify(
            {
                "idTagInfo": { "expiryDate": csResp.session.idTag.expiryDate.toString(), "parentIdTag": csResp.session.idTag.parentIdTag, "status": authStatus[0] },
            }
        ));
    }
    else {
        logger.info('Action not authorized... yet');
    }
    resp = '[' + conf.toString() + ']';
    return resp;
}

function sendConfirmationRequest(wsOCPPClient, message, station, wsUI, cbres, cbrej) {
    try {
        let [messageType, messageId, action, payload] = message;
        handleConfMessage(action, message, station).then(resp => {
            //sendUISocketMessage(wsUI, resp)
            wsOCPPClient.send(resp, (err) => {
                if (err) cbrej({ status: 400, message: err });
                else {
                    let message = action + ' Confirmation sent: ' + resp
                    sendUISocketMessage(wsUI, message)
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

async function sendServerRequest(ws, req, station, wsUI, cbres, cbrej) {
    try {
        let [messageType, messageId, action, payload] = req;
        let [confStatus, idToken] = await ConfStatusValidator(action, req, station);
        createChargingStationTransaction(action, idToken.idTag, station._id.toString(), payload, idToken.expiryDate).then(async (tx) => {
            req[1] = tx.transaction._id.toString();
            let resp;
            if (tx.transaction.transactionAction === 'RemoteStoptransaction' && tx.session) {
                req[3] = { transaction: tx.session.transactionId }
                resp = await handleServerRequestMessage(req, station);
            }
            else {
                resp = await handleServerRequestMessage(req, station);
            }
            //sendUISocketMessage(wsUI, resp);
            ws.send(resp, (err) => {
                if (err) {
                    logger.error('Websocket Error: ' + err);
                    tx.status = 'Invalid';
                    tx.transaction.idTag = '{ expiryDate:' + moment.utc().format() + ' }';
                    tx.transaction.save((err, saveStatus) => {
                        cbrej({ status: 400, message: err, transaction: tx.transaction });
                    });
                }
                else {
                    let message = action + ' Request sent to + /' + station.boxSerialNumber + ' with the following payload: ' + resp
                    sendUISocketMessage(wsUI, message)
                    logger.info(message);
                    cbres({ status: 200, message: message, transaction: tx.transaction });
                }
            });
        }).catch(err => {
            console.log(err);
        });
    }
    catch (err) {
        cbrej({ status: 500, message: err })
    }
}

module.exports = requestHandler;
