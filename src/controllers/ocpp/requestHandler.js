"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const { createChargingStationTransaction, createChargeSession } = require('../../services/srvc-ocpp');
const { ChargingStation } = require('../../data/db/models/mdl-chargingStation');
const { ChargingStationSession } = require('../../data/db/models/mdl-chargingStationSession');
let _logger;
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');
const { Device } = require('../../data/db/models/mdl-device');
const { Project } = require('../../data/db/models/mdl-project');
const logger = require('../../utils/logger');

function requestHandler(
    ws,
    station,
    message = [messageType, messageId, action, request],
    isServerRequest,
    wsUI,
    logger
) {
    _logger = logger;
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
    else {
        let expiryDate = new Date()
        expiryDate.setSeconds(expiryDate.getSeconds() + 30)
        return ['Invalid', { idTag: 'NotApplicable', expiryDate: expiryDate }]
    }
}

async function handleConfMessage(action, message, station) {
    let resp;
    let currentTime = new Date();
    let authStatus = await ConfStatusValidator(action, message, station);
    let expiryDate = () => {
        if (authStatus[1]) {
            return authStatus[1].expiryDate;
        }
        else {
            let expiryDate = new Date()
            expiryDate.setSeconds(expiryDate.getSeconds() + 30)
            return expiryDate;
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
        Device.updateOne({ _id: station.deviceId }, { deviceStatus: 'Active' }, (err, status) => {
            if (err) {
                _logger.error(err);
            }
            _logger.info('Charging Station ' + station.boxSerialNumber + ' has been Booted');
        });
        conf.push(JSON.stringify({ "status": confStatus(), "currentTime": currentTime, "interval": 60 }));
    }
    else if (action === 'Heartbeat') {
        conf.push(JSON.stringify({ "currentTime": currentTime }));
    }
    else if (action === 'MeterValues') {
        if (message[3].transactionId) {
            try {
                ChargingStationSession.find({ initiationDate: message[3].transactionId }, (err, doc) => {
                    if (err) throw (err);
                    if (doc[0]) {
                        let recentEnergyConsumption = 0;
                        if (doc[0].meterValues && Array.isArray(doc[0].meterValues)) {
                            doc[0].meterValues.push(message[3].meterValue[0].sampledValue);
                            recentEnergyConsumption = Number(doc[0].meterValues[doc[0].meterValues.length - 1].find(e => { return (e.measurand === 'Energy.Active.Import.Register' || e.unit === "Wh") }).value) - Number(doc[0].meterValues[0].find(e => { return (e.measurand === 'Energy.Active.Import.Register' || e.unit === "Wh") }).value)
                        }
                        else {
                            doc[0].meterValues = [message[3].meterValue[0].sampledValue]
                            recentEnergyConsumption = Number(doc[0].meterValues[doc[0].meterValues.length - 1].find(e => { return (e.measurand === 'Energy.Active.Import.Register' || e.unit === "Wh") }).value) - Number(doc[0].meterValues[0].find(e => { return (e.measurand === 'Energy.Active.Import.Register' || e.unit === "Wh") }).value)
                        }
                        ChargingStation.findById(doc[0].chargingStation).then(cs => {
                            Device.findById(cs.deviceId).lean().then(device => {
                                Project.findById(device.projectId).lean().then(async project => {
                                    let energyVal = recentEnergyConsumption;
                                    doc[0].amount = ((station.pricingPolicy?.price || 0) + (project.sessionTariff?.price || 0)) * parseFloat(energyVal) / 1000 + (project.serviceFee.price || 0);
                                    _logger.info('Meter Value: ' + [message[3].meterValue[0].sampledValue])
                                    doc[0].save((saveErr, saveStatus) => {
                                        if (saveErr) {
                                            _logger.error(saveErr);
                                            throw (saveErr);
                                        }
                                        _logger.info('Charging Station ' + station.boxSerialNumber + ' Session ' + doc[0]._id + 'Meter Value was updated with: ' + message[3].meterValue[0].sampledValue);
                                    })
                                }).catch(err => { throw (err) })
                            });
                        });
                    }
                })
            }
            catch (err) {
                _logger.error(err);
            }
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
        try {
            let expirationTime = expiryDate();
            let now = new Date();
            let csResp = await createChargingStationTransaction(action, message[3].idTag, station._id.toString(), message[3], expirationTime, message[3].transactionId)
            if (authStatus[0] === 'Accepted') {
                let css = await createChargeSession(csResp.transaction);
                let tid = css.session.initiationDate;
                ChargingStation.findById(csResp.transaction.chargingStation).then(cs => {
                    let update = {}
                    update['connectors.$.activeTransaction'] = csResp.transaction._id;
                    if (css.session) update['connectors.$.activeSession'] = css.session._id;
                    ChargingStation.updateOne({ _id: cs._id, "connectors.connectorNumber": css.session.connectorId }, { $set: update }, (err, document) => {
                        if (err) {
                            _logger.error(err);
                        }
                    })
                })
                if (css.status === 200 && css.session) {
                    conf.push(JSON.stringify(
                        {
                            "idTagInfo": { "expiryDate": csResp.transaction?.expiryDate.toISOString() || now.toISOString(), "parentIdTag": csResp.transaction.idTag.parentIdTag, "status": authStatus[0] },
                            "transactionId": tid
                        }
                    ));
                }
                else {
                    conf.push(JSON.stringify(
                        {
                            "idTagInfo": { "expiryDate": now.toISOString(), "parentIdTag": csResp.transaction.idTag.parentIdTag, "status": 'Rejected' },
                        }
                    ));
                }
            }
            else {
                conf.push(JSON.stringify(
                    {
                        "idTagInfo": { "expiryDate": now.toISOString(), "parentIdTag": csResp.transaction.idTag.parentIdTag, "status": 'Rejected' },
                    }
                ));
            }
            //logger.info(resp);
        }
        catch (err) {
            _logger.error(err);
        }
    }
    else if (action === 'StatusNotification') {
        ChargingStation.findOne({ _id: station._id }).then((doc) => {
            if (!(message[3].status === 'Available' || message[3].status === 'Preparing' || message[3].status === 'Charging' || message[3].status === 'SuspendedEVSE' || message[3].status === 'SuspendedEV' || message[3].status === 'Finishing' || message[3].status === 'Reserved' || message[3].status === 'Unavailable' || message[3].status === 'Faulted')) {
                message[3].status = 'Faulted';
            }
            if (message[3].connectorId === 0) {
                doc.statusNotification = message[3].status;
                doc.save();
            }
            else {
                ChargingStation.findOneAndUpdate({ _id: doc._id, "connectors.connectorNumber": message[3].connectorId }, { $set: { "connectors.$.chargingStatus": message[3].status } }, { new: true }, (err, document) => {
                    if (err || !document) {
                        _logger.error(err);
                    }
                    else {
                        let availableConnectors = document.connectors.filter((e) => {
                            return e.chargingStatus === 'Available'
                        });
                        let usedConnectors = document.connectors.filter((e) => {
                            return e.chargingStatus !== 'Unavailable'
                        });
                        if (message[3].status === 'Faulted') {
                            _logger.info('Charging Station ' + station.boxSerialNumber + '\'s Connector ' + message[3].connectorId + ' status updated to Faulted');
                        }
                        if (availableConnectors.length === 0) {
                            if (usedConnectors.length !== 0)
                                document.statusNotification = 'Charging'
                            else
                                document.statusNotification = 'Unavailable'
                        }
                        else {
                            document.statusNotification = 'Available'
                        }
                        document.save();
                    }
                });
            }
        }).catch((err) => {
            if (err) {
                _logger.error(err);
            }
            _logger.info('Charging Station ' + station.boxSerialNumber + ' status updated to ' + message[3].status);
        });
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StopTransaction') {
        try {
            let expirationTime = expiryDate();
            let csResp = await createChargingStationTransaction(action, message[3].idTag, station._id.toString(), message[3], expirationTime, message[3].transactionId)
            let css = await createChargeSession(csResp.transaction);
            let tid = css.session.initiationDate;
            ChargingStation.findById(csResp.transaction.chargingStation).then(cs => {
                let update = {}
                update['connectors.$.activeTransaction'] = csResp.transaction._id;
                if (css.session) update['connectors.$.activeSession'] = null;
                ChargingStation.updateOne({ _id: cs._id, "connectors.connectorNumber": css.session.connectorId }, { $set: update }, (err, document) => {
                    if (err) {
                        _logger.error(err);
                    }
                })
            })
            conf.push(JSON.stringify(
                {
                    "idTagInfo": { "expiryDate": csResp.transaction.expiryDate.toISOString(), "parentIdTag": csResp.transaction.idTag.parentIdTag, "status": authStatus[0] },
                }
            ));
        }
        catch (err) {
            _logger.error(err);
        }
    }
    else {
        _logger.info('Action not authorized... yet');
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
                    let message = action + ' Confirmation sent to ' + station.boxSerialNumber + ': ' + resp
                    sendUISocketMessage(wsUI, message)
                    _logger.info(message);
                    cbres({ status: 200, message: message });
                }
            });
        });
    }
    catch (err) {
        cbrej({ status: 500, message: err })
    }
}

async function sendSessionRequest(ws, req, station, wsUI, cbres, cbrej, tx) {
    let [messageType, messageId, action, payload] = req;
    let resp;
    try {
        if (tx.transaction._doc.transactionAction === 'RemoteStartTransaction') {
            let listener = (raw) => {
                if (ws.isAlive === true) {
                    if (Buffer.isBuffer(raw)) {
                        raw = raw.toString();
                    }
                    let msg = JSON.parse(raw.data);
                    if (msg[2] === 'StartTransaction' && msg[3].idTag === payload.idTag) {
                        let log = 'StartTransaction ' + msg[1] + ' initiated by RemoteStartTransaction: ' + req;
                        _logger.info(log);
                        sendUISocketMessage(wsUI, log);
                        cbres({ status: 200, message: log, transaction: tx.transaction, startTransaction: msg });
                        ws.removeEventListener("message", listener);
                    }
                }
            }
            ws.addEventListener("message", listener);
            resp = await handleServerRequestMessage(req, station);
            ws.send(resp, (err) => {
                if (err) {
                    _logger.error('Websocket Error: ' + err);
                    tx.status = 'Invalid';
                    tx.transaction.idTag = '{ expiryDate:' + new Date() + ' }';
                    tx.transaction.save((err, saveStatus) => {
                        cbrej({ status: 400, message: err, transaction: tx.transaction });
                    });
                }
                else {
                    let message = action + ' Request sent to ' + station.boxSerialNumber + ' with the following payload: ' + resp
                    sendUISocketMessage(wsUI, message)
                    _logger.info(message);
                }
            });
        }
        else if (tx.transaction._doc.transactionAction === 'RemoteStopTransaction') {
            ChargingStation.findById(station._id, async (err, cs) => {
                if (err) {
                    logger.error(err);
                }
                else {
                    let listener = (raw) => {
                        if (ws.isAlive === true) {
                            if (Buffer.isBuffer(raw)) {
                                raw = raw.toString();
                            }
                            let msg = JSON.parse(raw.data);
                            if (msg[2] === 'StopTransaction' && msg[3].transactionId === payload.transactionId) {
                                let log = 'StopTransaction ' + msg[1] + ' initiated by RemoteStopTransaction: ' + req;
                                _logger.info(log);
                                sendUISocketMessage(wsUI, log);
                                cbres({ status: 200, message: log, transaction: tx.transaction, startTransaction: msg });
                                ws.removeEventListener("message", listener);
                            }
                        }
                    }
                    ws.addEventListener("message", listener);
                    req[3] = { transactionId: payload.transactionId }
                    resp = await handleServerRequestMessage(req, station);
                    ws.send(resp, (err) => {
                        if (err) {
                            _logger.error('Websocket Error: ' + err);
                            tx.status = 'Invalid';
                            tx.transaction.idTag = '{ expiryDate:' + new Date() + ' }';
                            tx.transaction.save((err, saveStatus) => {
                                cbrej({ status: 400, message: err, transaction: tx.transaction });
                            });
                        }
                        else {
                            let message = action + ' Request sent to ' + station.boxSerialNumber + ' with the following payload: ' + resp
                            sendUISocketMessage(wsUI, message)
                            _logger.info(message);
                        }
                    });
                }
            })
        }
        else {
            cbrej({ status: 500, message: 'Invalid Transaction', transaction: tx.transaction });
        }
    } catch (err) {
        logger.error(err);
    }
}

async function sendServerRequest(ws, req, station, wsUI, cbres, cbrej) {
    try {
        let [messageType, messageId, action, payload] = req;
        let [confStatus, idToken] = await ConfStatusValidator(action, req, station);
        createChargingStationTransaction(action, idToken.idTag, station._id.toString(), payload, idToken.expiryDate).then(async (tx) => {
            req[1] = tx.transaction._id.toString();
            let resp;
            if (tx.transaction._doc.transactionAction === 'RemoteStartTransaction' || tx.transaction._doc.transactionAction === 'RemoteStopTransaction') {
                sendSessionRequest(ws, req, station, wsUI, cbres, cbrej, tx);
            }
            else {
                resp = await handleServerRequestMessage(req, station);
                ws.send(resp, (err) => {
                    if (err) {
                        _logger.error('Websocket Error: ' + err);
                        tx.status = 'Invalid';
                        tx.transaction.idTag = '{ expiryDate:' + new Date() + ' }';
                        tx.transaction.save((err, saveStatus) => {
                            cbrej({ status: 400, message: err, transaction: tx.transaction });
                        });
                    }
                    else {
                        let message = action + ' Request sent to ' + station.boxSerialNumber + ' with the following payload: ' + resp
                        sendUISocketMessage(wsUI, message)
                        _logger.info(message);
                        cbres({ status: 200, message: message, transaction: tx.transaction });
                    }
                });
            }
            //sendUISocketMessage(wsUI, resp);
        }).catch(err => {
            _logger.error(err);
        });
    }
    catch (err) {
        cbrej({ status: 500, message: err })
    }
}

module.exports = requestHandler;
