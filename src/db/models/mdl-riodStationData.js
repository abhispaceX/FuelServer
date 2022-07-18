const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const riodStationData = new Schema({
    MACID: {type: String, required: true},
    V: { type: Number },
    I: { type: Number },
    W: { type: Number },
    E: { type: Number },
    F: { type: Number },
    TYPE: {type: String, enum: ['LIVE', 'LOG']},
    TS: {type: String},
    TID: {type: Number},
    Type: {type: String},
    STATUS: { type: Number, min: 1000, max: 1015 },
    RFID: { type: String },
    Ealoc: { type: Number },
    Cutoff: { type: Number },
    Amt: { type: String }
}, { timestamps: true });

const RiodStationData = mongoose.model('RiodStationData', riodStationData);

module.exports = { RiodStationData, riodStationData };