"use strict";

/**
 * Handle requests sent to the OCPP server
 */

const { VALID_ACTIONS, SERVER_INIT_ACTIONS } = require('./ocpp');
const authorize = require('../../utils/ocpp/authorize');
const moment = require('moment');

const requestHandler = (
    station,
    message,
    ws,
) => {
    try {
        let [messageType, messageId, action, request] = message;  // client to server       
        let isValidAction = VALID_ACTIONS.includes(action);
        let isServerAction = SERVER_INIT_ACTIONS.includes(action);
        // let payload = getPayload(station, action, request, { transactionId, meter });
        let isValidPayload = true; // TODO: add validator 
        let isAuthorized = true;
        let isValidRequest = isValidAction && isValidPayload;
        let isServerRequest = messageType === 2 && isValidAction && isServerAction;
        if (action === 'Authorize') {
            const { idTag } = messageId;
            // check if `idTag` is valid in local authorization cache and list
            if (isAuthorized && isValidRequest) {
                // authorized by local authorization cache/list
                console.log('Already authorized');
                //wsUI.send(JSON.stringify([`${action}Conf`, isAuthorized]));
            } else if (!isAuthorized && isValidRequest) {
                // need to contact server for authorization
                sendConfirmation(ws, message, station);
            } else {
                console.log('Request is Not Authorized or Invalid id tag');
            }
        } else {
            if (isValidRequest) {
                if(isServerRequest) {
                    sendServerRequest(ws, message, station)
                }
                else {
                    sendConfirmation(ws, message, station);
                }
            } else {
                console.log('Request is Invalid action or Payload');
            }
        }
    }
    catch (err) {
        console.log(err);
    }
};

function handleConfMessage(action, req, station) {
    let resp;
    let currentTime = new Date();
    let confStatus = "Accepted"; //Add Status Validator
    let conf = [3, req[1]]
    if(action === 'Authorize') {
        const isAuthorized = idTagInfo.status === 'Accepted';
        if (isAuthorized) {
            // notify the UI
            wsOCPPClient.send(JSON.stringify([`${action}Conf`, isAuthorized]));
        }
        updateAuthorizationCache(authCache, pending.idTag, idTagInfo);
    }
    else if (action === 'BootNotification') {
        conf.push(JSON.stringify({ "status": confStatus, "currentTime": currentTime.toISOString(), "interval": 60 }));
    }
    else if (action === 'Heartbeat') {
        conf.push(JSON.stringify({ "currentTime": currentTime.toISOString() }));
    }
    else if (action === 'MeterValues') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'DataTransfer') {
        conf.push(JSON.stringify({"status": confStatus, data: 'Confirmation Data'}));
    }
    else if (action === 'DiagnosticsStatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'FirmwareStatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StartTransaction') {
        let expiryDate, parentIdTag, status;
        expiryDate = moment(currentTime).add(2, 'm').toDate();
        conf.push(JSON.stringify(
            {
                "idTagInfo": JSON.stringify({ "expiryDate": expiryDate, "parentIdTag": Date.now().toString(), "status": confStatus }),
                "transactionId": req[3].reservationId
            }
        ));
    }
    else if (action === 'StatusNotification') {
        conf.push(JSON.stringify({}));
    }
    else if (action === 'StopTransaction') {
        let expiryDate, parentIdTag, status;
        expiryDate = moment(currentTime).add(2, 'm').toDate();
        conf.push(JSON.stringify(
            {
                "idTagInfo": JSON.stringify({ "expiryDate": expiryDate, "parentIdTag": Date.now().toString(), "status": confStatus }),
            }
        ));
    }
    else {
        console.log('Action not authorized... yet');
    }
    resp = '[' + conf.toString() + ']';
    return resp;
}

/**
 * Send message to the OCPP Client
 * 
 * @param {object} wsOCPPClient websocket
 * @param {array} req message to client
 * @param {function} addToQueue add outbound message pending response to queue
 * @param {function} addLog add request to log
 * @param {function} respFunction responseHandler
 * @param {function} cb callback after successful request
 */
function sendConfirmation(wsOCPPClient, req, station) {
    let [messageType, messageId, action, payload] = req;
    let resp = handleConfMessage(action, req, station);
    wsOCPPClient.send(resp, () => {
        console.log(action + ' Confirmation sent: ', resp);
    });
}

function sendServerRequest(ws, req, station) {
    ws.send(req, () => {
        console.log(action + ' Request sent to /v1.6J/' + station.vendor + '/' + station.boxSerialNumber + ' : ', resp);
    });
}

function handleServerRequest(req, res, next) {
    let reqMessage = composeServerRequest(req.ocppAction);
    
}

function composeServerRequest(action) {
    let messageId = Date.now();
    let messageType = 2;
    const serverRequest = [messageType, messageId.toString(), req.ocppAction];
    return res;
}

function sendLogsToUI(wsUI, logs) {
    return function () {
        //wsUI.send(JSON.stringify(['OCPP', logs]));
    };
}

/**
 * Prepare payload for OCPP message.
 * For complete message definitions, see section 4, Operations Initiated
 * by Charge Point, in the specs.
 * 
 * @param {object} station station id
 * @param {array} param1 partial ocpp message
 * @param {object} extras additional data needed for complete message
 */
function getPayload(station, action, payloadFromStation, extras) {
    try {
        let payload = {}, timestamp;
        switch (action) {
            case 'Authorize':
                payload = { ...payloadFromStation };
                break;
            case 'BootNotification':
                payload = { station: station._doc, ...payloadFromStation };
                break;
            case 'DataTransfer':
                // mockup
                let vendorId = 'E8EAFB';
                let data = 'hello';
                payload = { vendorId, data, ...payloadFromStation };
                break;
            case 'DiagnosticsStatusNotification':
                // mockup
                payload = { status: 'Idle' };
                break;
            case 'FirmwareStatusNotification':
                // mockup
                payload = { status: 'Idle' };
                break;
            case 'Heartbeat':
                payload = {};
                break;
            case 'MeterValues': {
                // mockup
                let connectorId = 1;
                let meterValue = [{
                    timestamp: new Date().toISOString(),
                    sampledValue: [
                        { value: '10', measurand: 'Energy.Active.Import.Register', unit: 'kWh' },
                        //{ value: '18', measurand: 'Temperature', unit: 'Celcius' },
                        { value: '356', measurand: 'Voltage', unit: 'V' }
                    ]
                }];
                payload = { connectorId, meterValue };
            }
                break;
            case 'StartTransaction':
                timestamp = new Date().toISOString();
                // always set `meterStart` to 0 for simplicity
                payload = { meterStart: 0, timestamp, ...payloadFromStation };
                break;
            case 'StatusNotification': {
                // mockup
                let connectorId = 0;
                let errorCode = 'NoError';  // see section 7.6 in the 1.6 spec
                let info = 'Test';
                let status = 'Available';  // see section 7.7
                let vendorId = 'E8EAFB';

                payload = { connectorId, errorCode, info, status, vendorId };
            }
                break;
            case 'StopTransaction':
                timestamp = new Date().toISOString();
                const { transactionId, meter } = extras;

                // we need kwh in the payload so need to get meter value here
                meter.finishLastMeterSession();
                let kwh = meter.getMeter();
                meter.clearMeter();

                payload = {
                    meterStop: parseInt(kwh * 1000),
                    timestamp,
                    transactionId,
                    idTag: payloadFromStation.idTag,
                    reason: payloadFromStation.reason
                };
                break;
            default:
                console.log(`Req: ${action} not supported`);
        }

        // some info from the station, some from the ocpp client
        return payload;
    }
    catch (err) {
        console.log(err);
    }
}

module.exports = {requestHandler, handleServerRequest};
