'use strict'

const requestHandler = require("./requestHandler");
const responseHandler = require("./responseHandler");
const { VALID_ACTIONS, SERVER_INIT_ACTIONS, MESSAGE_TYPE } = require('./ocpp');
const logger = require("../../utils/logger");
const { sendUISocketMessage } = require("../../utils/ocpp/socketCommunication");

function messageHandler(station, message, ocppClients, wsUI, req, res, next) {
    try {
        const ocppClient = ocppClients.find(e => {
            return e.id.toString() === station._doc._id.toString()
        });
        if (ocppClient) {
            let [messageType, messageId, action, payload] = message;  // client to server     
            //if(messageId === null)
            let isValidAction = VALID_ACTIONS.includes(action);
            let isServerAction = SERVER_INIT_ACTIONS.includes(action);
            // let payload = getPayload(station, action, request, { transactionId, meter });
            let isServerRequest = messageType === 2 && isValidAction && isServerAction && req && res;
            let messageTypeText = MESSAGE_TYPE[`${messageType}`] || undefined;
            let isValidPayload = true //validatePayload(payload, action, messageTypeText); // TODO: add validator 
            let isValidRequest = isValidAction && isValidPayload;
            // handle incoming messages
            switch (messageTypeText) {
                case 'CALL':
                    if (isValidRequest) {
                        // handle requests from the server, e.g. SetChargingProfile
                        requestHandler(ocppClient.ws, station, message, isServerRequest, wsUI).then(resp => {
                            if (res) res.status(resp.status).json({ resp });
                        }).catch(err => {
                            logger.error(err);
                            if (res) res.status(500).json({ err });
                        })
                    }
                    else {
                        sendUISocketMessage(wsUI, 'Invalid Request, check the Request Logs')
                        logger.error('Invalid Request, check the Request Logs')
                        if (res) res.status(503).json({ status: 503, message: 'Invalid Request, check the Request Logs' })
                    }
                    break;
                case 'CALLRESULT':
                    // handle responses from the server, e.g. StartTransaction
                    responseHandler(ocppClient.ws, station, message, wsUI).then(resp => {
                        if (res) res.status(resp.status).json({ resp });
                    }).catch(err => {
                        logger.error(err);
                        if (res) res.status(500).json({ err });
                    })
                    break;
                case 'CALLERROR':
                    logger.error('Error: ' + message);
                    break
                //errorHandler(ws, station, message,req, res, next)
                default:
                    sendUISocketMessage(wsUI, 'Unknown Message Type')
                    logger.warn('Unknown Message Type');
                    if (res) res.status(503).json({ status: 503, message: 'Unknown Message Type' })
                    break;
            }
        }
        else {
            sendUISocketMessage(wsUI, 'OCPP Client is offline, and is not connected to the Network.')
            logger.info('OCPP Client is offline, and is not connected to the Network.')
            if (res) res.status(503).json({ status: 503, message: 'OCPP Client is offline, and is not connected to the Network.' })
        }
    }
    catch (err) {
        logger.error({ status: 500, message: err })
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
            logger.error('Unknown Message Type');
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