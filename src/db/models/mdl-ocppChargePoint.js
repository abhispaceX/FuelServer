const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ocppChargePoint = new Schema({
    name: {type: String, required: true},
    user: { type: String },
    pass: { type: String },
    serialNumber: { type: String },
    vendor: { type: String },
    model: { type: String },
    boxSerialNumber: {type: String},
    firmwareVersion: {type: String},
    configurationKey: [{
        key: {type: String},
        readonly: {type: Boolean},
        value: {type: Number}
    }],
    ratings: {
        current: {type: Number},
        voltage: {type: Number},
        power: {type: Number},
        frequency: {type: Number}
    },
    activeTransaction: {type: Number},
    authList: [{type: Number}]

}, { timestamps: true });

const OcppChargePoint = mongoose.model('OcppChargePoint', ocppChargePoint);

module.exports = { OcppChargePoint, ocppChargePoint };
