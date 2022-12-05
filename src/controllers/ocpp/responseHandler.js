"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const { ChargingStationTransaction } = require('../../db/models/mdl-chargingStationTransaction');
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');

function responseHandler(
    ws,
    station,
    message,
    wsUI,
    _logger
) {
    return new Promise((resolve, reject) => {
        let [messageType, mid, confPayload] = message;
        ChargingStationTransaction.findById(mid, (err, cptx) => {
            if (err) {
                _logger.error(err);
                reject({ status: 400, message: err })
            }
            if (cptx.chargingStation.toString() !== station._doc._id.toString()) {
                let uiMsg = 'This message does not correlate to the specific Chargepoint: ' + JSON.stringify(message)
                sendUISocketMessage(wsUI, uiMsg)
                _logger.error('This message does not correlate to the specific Chargepoint: ' + JSON.stringify(message));
                reject({ status: 400, message: 'This message does not correlate to the specific Chargepoint: ' + message })
            }
            cptx.confPayload = JSON.stringify(confPayload);
            cptx.status = confPayload.status || null;
            cptx.save((_err, saveStatus) => {
                if (_err) {
                    _logger.error(_err);
                    reject({ status: 400, message: _err })
                }
                let uiMsg = 'Transaction Confirmation updated and saved: ' + JSON.stringify(cptx._doc)
                sendUISocketMessage(wsUI, uiMsg)
                _logger.info('Transaction Confirmation updated and saved: ' + JSON.stringify(cptx._doc));
                resolve({ status: 200, transaction: cptx, message: 'Transaction Confirmation updated and saved.' })
            })
        });
    })
};

module.exports = responseHandler;
