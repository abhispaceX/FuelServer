"use strict";

/*
 * Handle requests sent to or intiated by the OCPP server
 */

const { VALID_ACTIONS, SERVER_INIT_ACTIONS } = require('./ocpp');
const authorize = require('../../utils/ocpp/authorize');
const moment = require('moment');
const { resolve } = require('path');
const { ChargePointTransaction } = require('../../db/models/mdl-chargePointTransaction');
const { lookup } = require('../../utils/jsonHelper');

function responseHandler(
    ws,
    station,
    message = [messageType, messageId, confPayload]
) {
    return new Promise((resolve, reject) => {
        ChargePointTransaction.findById(messageId, (err, cptx) => {
            if(err) reject({status: 400, message: err})
            if(cptx.chargePoint === station._doc._id) reject({status: 400, message: 'This message does not correlate to the specific Chargepoint'})
            cptx.confPayload = JSON.stringify(confPayload);
            cptx.status = confPayload.status || null;
            cptx.save((err, saveStatus) => {
                resolve({status: 200, transaction: cptx, message: 'Transaction Confirmation updated and saved.'})
            })
        });
    })
};

module.exports = responseHandler;
