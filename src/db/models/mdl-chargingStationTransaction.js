const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const chargingStationTransactionSchema = new Schema({
    transactionAction: {type: String, required: true},
    chargingStation: {type: Schema.Types.ObjectId, ref: 'ChargingStation'},
    idTag: {type: String},
    initiationDate: {type: Schema.Types.Number},
    expiryDate: {type: Schema.Types.Date},
    status: {type: String},
    payload: {type: String},
    confPayload: {type: String},
}, { timestamps: true });

const ChargingStationTransaction = mongoose.model('ChargingStationTransaction', chargingStationTransactionSchema);

module.exports = { ChargingStationTransaction, chargingStationTransactionSchema };
