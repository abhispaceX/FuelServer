'use strict'

const requestHandler = require("./requestHandler");
const responseHandler = require("./responseHandler");
const { VALID_ACTIONS, SERVER_INIT_ACTIONS, MESSAGE_TYPE } = require('./ocpp');
const logger = require("../../utils/logger");
const serverLogger = logger();
const { sendUISocketMessage } = require("../../utils/ocpp/socketCommunication");
const { ChargingStation } = require("../../data/db/models/mdl-chargingStation");
const { ChargingStationSession } = require("../../data/db/models/mdl-chargingStationSession");
const { User } = require("../../data/db/models/mdl-spotlightUser");

function messageHandler(device, station, message, ocppClients, wsUI, req, res, next) {
    try {
        const _logger = logger(device.providerName + '/' + station.boxSerialNumber)
        const ocppClient = ocppClients.find(e => {
            return e.id.toString() === station._doc._id.toString()
        });
        if (ocppClient) {
            let [messageType, messageId, action, payload] = message;  // client to server     
            //if(messageId === null)
            let isValidAction = VALID_ACTIONS.includes(action);
            let isServerAction = SERVER_INIT_ACTIONS.includes(action);
            // let payload = getPayload(station, action, request, { transactionId, meter });
            let isServerRequest = messageType === 2 && isValidAction && isServerAction && ((req && res) || (messageId === "000STATUSTRIG" || messageId === "000BOOTTRIG" || messageId === "000REMOTETRIG"));
            let messageTypeText = MESSAGE_TYPE[`${messageType}`] || undefined;
            let isValidPayload = true //validatePayload(payload, action, messageTypeText); // TODO: add validator 
            let isValidRequest = isValidAction && isValidPayload;
            // handle incoming messages
            switch (messageTypeText) {
                case 'CALL':
                    if (isValidRequest) {
                        // handle requests from the server, e.g. SetChargingProfile
                        requestHandler(ocppClient.ws, station, message, isServerRequest, wsUI, _logger).then(resp => {
                            if (res) res.status(resp.status).json({ resp });
                        }).catch(err => {
                            _logger.error(err);
                            if (res) res.status(500).json({ err });
                        })
                    }
                    else {
                        sendUISocketMessage(wsUI, 'Invalid Request, check the Request Logs')
                        _logger.error('Invalid Request, check the Request Logs');
                        if (res) res.status(503).json({ status: 503, message: 'Invalid Request, check the Request Logs' })
                    }
                    break;
                case 'CALLRESULT':
                    // handle responses from the server, e.g. StartTransaction
                    responseHandler(ocppClient.ws, station, message, wsUI, _logger).then(resp => {
                        if (res) res.status(resp.status).json({ resp });
                    }).catch(err => {
                        _logger.error(err);
                        if (res) res.status(500).json({ err });
                    })
                    break;
                case 'CALLERROR':
                    _logger.error('Error: ' + message);
                    break
                //errorHandler(ws, station, message,req, res, next)
                default:
                    sendUISocketMessage(wsUI, 'Unknown Message Type')
                    _logger.warn('Unknown Message Type');
                    if (res) res.status(503).json({ status: 503, message: 'Unknown Message Type' })
                    break;
            }
        }
        else {
            if (message[2] === 'RemoteStopTransaction') {
                ChargingStation.findById(station._id, async (err, cs) => {
                    if (cs.connectors[message[3].connectorId - 1].activeSession) {
                        await ChargingStationSession.updateOne({ _id: cs.connectors[message[3].connectorId - 1].activeSession }, { status: 'remoteStop' });
                        await User.updateOne({ activeSession: cs.connectors[message[3].connectorId - 1].activeSession }, { $unset: { activeSession: 1 } })
                        if (res) res.status(202).json({ status: 202, message: 'Device is offline, hence changed session status to Remote Stop' })
                    }
                    else {
                        sendUISocketMessage(wsUI, 'OCPP Client is offline, and has no Active Sessions to the associated connector')
                        _logger.info('OCPP Client is offline, and has no Active Sessions to the associated connector.')
                        if (res) res.status(503).json({ status: 503, message: 'OCPP Client is offline, and has no Active Sessions to the associated connector' })
                    }
                })
            } else {
                sendUISocketMessage(wsUI, 'OCPP Client is offline, and is not connected to the Network.')
                _logger.info('OCPP Client is offline, and is not connected to the Network.')
                if (res) res.status(503).json({ status: 503, message: 'OCPP Client is offline, and is not connected to the Network.' })
            }
        }
    }
    catch (err) {
        serverLogger.error({ status: 500, message: err })
        if (res) res.status(500).json({ status: 500, message: err })
    }
}

function validatePayload(payload, action, messageTypeText) {
    switch (messageTypeText) {
        case 'CALL':
            validateReqPayload(payload, action);
        case 'CALLRESULT':
            validateResPayload(payload, action);
            return true;
        case 'CALLERROR':
            payload = { ...payload }
            return true;
        default:
            serverLogger.error('Unknown Message Type');
    }
}

function validateReqPayload(payload, action) {
    let _pl = JSON.parse(payload);
    switch (action) {
        case 'Authorize':
            if (typeof _pl.idTag === 'string' && _pl.idTag.length <= 20) return true
            else return false
        case 'BootNotification':
    }
}

function validateResPayload(payload) {

}

module.exports = {
    messageHandler
}