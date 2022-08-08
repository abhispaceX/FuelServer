const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const chargePointTransaction = new Schema({
    transactionAction: {type: String, required: true},
    chargePoint: {type: Schema.Types.ObjectId},
    idTag: {type: String},
    initiationDate: {type: Schema.Types.Date},
    expiryDate: {type: Schema.Types.Date},
    status: {type: String},
    payload: {type: String},
    confPayload: {type: String},
}, { timestamps: true });

const ChargePointTransaction = mongoose.model('ChargePointTransaction', chargePointTransaction);

module.exports = { ChargePointTransaction, chargePointTransaction };
