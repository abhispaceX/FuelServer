/**
 * Handle requests sent to the OCPP server
 */

const { VALID_ACTIONS } = require('./ocpp');
const authorize = require('../../utils/ocpp/authorize');

const requestHandler = (
    station,
    message,
    {
        ws,
        getQueue,
        addToQueue,
        getActiveTransaction,
        addLog,
        authList,
        authCache,
        meter,
        getHeartbeat,
    }
) => {
    try {
        const [messageType, messageId, action, request] = message;  // client to server       
        const interval = 60;
        const isValidAction = VALID_ACTIONS.includes(action);
        const isNewReq = !getQueue().some(q => q.action === action);
        const { transactionId } = getActiveTransaction() || {};
        let payload = getPayload(station, action, request, { transactionId, meter });
        const isValidPayload = true; // TODO: add validator
        const req = [messageType, messageId, action, payload];
        let isAuthorized = true;
        const isValidRequest = isValidAction && isNewReq && isValidPayload;

        if (action === 'Authorize') {
            const { idTag } = message[1];
            // check if `idTag` is valid in local authorization cache and list
            isAuthorized = authorize({ idTag, authList, authCache });

            if (isAuthorized && isValidRequest) {
                // authorized by local authorization cache/list
                console.log('Already authorized');
                //wsUI.send(JSON.stringify([`${action}Conf`, isAuthorized]));
            } else if (!isAuthorized && isValidRequest) {
                // need to contact server for authorization
                sendConfirmation(ws, req, addToQueue, addLog, interval);
            } else {
                console.log('Request is Not Authorized or Invalid id tag');
            }
        } else {
            if (isValidRequest) {
                sendConfirmation(ws, req, addToQueue, addLog, interval);
            } else {
                console.log('Request is Invalid action or Payload');
            }
        }
    }
    catch (err) {
        console.log(err);
    }
};

function handleConfMessage(action, req) {
    let resp;
    let currentTime = new Date();
    let conf = [3, req[1]]
    if (action === 'BootNotification') {
        conf.push(JSON.stringify({ "status": "Accepted", "currentTime": currentTime.toISOString(), "interval": 60 }));
    }
    else if (action === 'Heartbeat') {
        conf.push(JSON.stringify({"currentTime": currentTime.toISOString()}));
    }
    else if (action === 'MeterValues') {
        conf.push(JSON.stringify({}));
    }
    // else if(action === 'Authorize') {
    //     const isAuthorized = idTagInfo.status === 'Accepted';
    //     if (isAuthorized) {
    //         // notify the UI
    //         wsOCPPClient.send(JSON.stringify([`${action}Conf`, isAuthorized]));
    //     }

    //     updateAuthorizationCache(authCache, pending.idTag, idTagInfo);
    // }
    // else if (action === 'DataTransfer') {
    //     console.log('Received DataTransfer conf', JSON.stringify({ status, data }));
    // }
    // else if (action === 'DiagnosticsStatusNotification') {
    //     console.log('Received DiagnosticsStatusNotification conf', JSON.stringify(conf));
    // }
    // else if (action === 'FirmwareStatusNotification') {
    //     console.log('Received FirmwareStatusNotification conf', JSON.stringify(conf));
    // }
    // else if(action === 'StartTransaction') {
    //     const isAccepted = idTagInfo.status === 'Accepted';
    //     if (isAccepted) {
    //         setStates.setActiveTransaction({ ...pending, transactionId });

    //         // start meter after conf
    //         meter.initNewMeterSession();
    //     }
    //     // notify the UI
    //     wsOCPPClient.send(JSON.stringify([`${action}Conf`, isAccepted]));

    //     updateAuthorizationCache(authCache, pending.idTag, idTagInfo);
    // }
    else if(action === 'StatusNotification') {
        console.log('Received StatusNotification conf', JSON.stringify(conf)); 
    }
    // else if(action === 'StopTransaction') {
    //     const isAccepted = idTagInfo.status === 'Accepted';
    //     if (isAccepted) {
    //         setStates.setActiveTransaction(undefined);

    //         // clear TxProfiles after transaction
    //         removeTxProfile(setChargingProfiles);
    //         let amp = DEFAULT_AMP;
    //         try {
    //             // recalculate the limit after profile removal
    //             amp = getLimitNow({
    //                 connectorId: 0,
    //                 chargingProfiles: getChargingProfiles(),
    //                 cpMaxAmp: DEFAULT_AMP
    //             }) || DEFAULT_AMP;
    //         } catch(e) {
    //             console.log('Error in getting limit', e);
    //         }

    //         setLimit(amp);

    //         console.log('Amp after stop tx', amp);
    //     }
    //     // notify the UI
    //     wsOCPPClient.send(JSON.stringify([`${action}Conf`, isAccepted]));
    // }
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
function sendConfirmation(wsOCPPClient, req, addToQueue, addLog, interval, cb) {
    [messageType, messageId, action, payload] = req;
    let resp = handleConfMessage(action, req);
    wsOCPPClient.send(resp, () => {
        console.log('Confirmation sent: ', resp);
        // let [_, messageId, action, payload] = req;

        // let pendingReq = { messageId, action, ...payload };
        // //requests await conf from server are added to queue
        // addToQueue(pendingReq);
        // addLog('REQ', req);
        // cb();
    });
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

module.exports = requestHandler;
