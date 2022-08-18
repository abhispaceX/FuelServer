const mongoose = require('mongoose');
const { dataRowSchema } = require('./mdl-devicedata-row');
const Schema = mongoose.Schema;

const chargingStationDataSchema = new Schema({
    chargingStationId: {type: Schema.Types.ObjectId, ref: 'ChargingStation', required: true},
    transactionId: {type: Schema.Types.ObjectId, ref:'ChargingStationTransaction', required: true },
    voltage: { type: dataRowSchema },
    current: { type: dataRowSchema },
    power: { type: dataRowSchema },
    energy: { type: dataRowSchema },
    frequency: { type: dataRowSchema },
    statusCode: { type: Number, min: 1000, max: 1015 },
    rfid: { type: String },
    energyAlloc: { type: Number },
    cutOff: { type: Number },
    amount: { type: String }
}, { timestamps: true });

const ChargingStationData = mongoose.model('ChargingStationData', chargingStationDataSchema);

module.exports = { ChargingStationData, chargingStationDataSchema };