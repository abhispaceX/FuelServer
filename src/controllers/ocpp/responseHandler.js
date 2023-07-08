"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const { ChargingStationTransaction } = require('../../data/db/models/mdl-chargingStationTransaction');
const { ChargingStation } = require('../../data/db/models/mdl-chargingStation');
const { sendUISocketMessage } = require('../../utils/ocpp/socketCommunication');
const { createChargeSession } = require('../../services/srvc-ocpp.js');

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
                ChargingStation.findById(cptx.chargingStation).then(cs => {
                    let payload = JSON.parse(cptx.payload);
                    //Need to update this code later for 0th connector issues.
                    if (payload.connectorId > 0) {
                        cs.connectors[payload.connectorId - 1].activeTransaction = cptx._id;
                    } else {
                        cs.activeTransaction = cptx._id;
                    }
                    cs.save((err, saveStatuscs) => {
                        if (err) {
                            reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400, message: 'Transaction Confirmation could not be updated and saved as an ActiveTransaction' })
                        }
                        resolve({ transaction: cptx, chargingStation: saveStatuscs, session: null, err: null, status: 200, message: 'Transaction Confirmation updated and saved.' })
                    })
                }).catch(err => {
                    _logger.error(err);
                    reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400, message: 'Transaction Confirmation could not be updated and saved as an ActiveTransaction' })
                })
                // if (cptx.transactionAction === 'StartTransaction' || cptx.transactionAction === 'StopTransaction') {
                //     createChargeSession(cptx)
                //         .then((resp) => {
                //             //logger.info(resp);
                //             ChargingStation.findById(cptx.chargingStation).then(cs => {
                //                 cs.activeTransaction = cptx._id;
                //                 if(resp.session) cs.activeSession = resp.session._id;
                //                 cs.save((err, saveStatuscs) => {
                //                     if (err) {
                //                         _logger.error(err);
                //                         reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400, message: 'Transaction Confirmation could not be updated and saved as an ActiveTransaction' })
                //                     }
                //                     resolve({ transaction: cptx, chargingStation: saveStatuscs, session: resp, err: null, status: 200, message: 'Transaction Confirmation updated and saved.' })
                //                 })
                //             })
                //         })
                //         .catch(err => {
                //             _logger.error(err);
                //             reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400, message: 'Transaction Confirmation could not be updated and saved as an ActiveTransaction' })
                //         })
                // }
                //else {
                //}
            })
        });
    })
};

module.exports = responseHandler;
