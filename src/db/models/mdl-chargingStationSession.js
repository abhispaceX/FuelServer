const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const chargingStationSessionSchema = new Schema({
    chargingStation: {type: Schema.Types.ObjectId, required: true},
    startTransaction: {type: Schema.Types.ObjectId, required: true},
    stopTransaction: {type: Schema.Types.ObjectId},
    idTag: {type: String},
    initiationDate: {type: Schema.Types.Number},
    expiryDate: {type: Schema.Types.Date},
    recentMeterValue: [{type: Schema.Types.Mixed}],
    status: {type: String, enum: ['open', 'closed', 'remote']},
    amount: {type: Number}
}, { timestamps: true });


const ChargingStationSession = mongoose.model('ChargingStationSession', chargingStationSessionSchema);

module.exports = { ChargingStationSession, chargingStationSessionSchema };
