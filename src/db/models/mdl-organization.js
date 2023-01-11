const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const Schema = mongoose.Schema;
const {accountSchema} = require('./mdl-account');
const { Device } = require('./mdl-device');
const { ChargingStation } = require('./mdl-chargingStation');

const organizationSchema = new Schema({
    organizationName: {type: String, required: true, unique: true},
    serviceType: {type: String},
    organizationType: {type: String},
    accounts: [{type: Schema.Types.ObjectId, ref: 'Account'}],
    assets: [{type: Schema.Types.ObjectId, ref: 'Device'}],
    projects: [{type: Schema.Types.ObjectId, ref: 'Project'}]
}, { timestamps: true });

organizationSchema.methods.getDevices = async function () {
    try {
        return await Promise.all(this.assets.map(async e => {
            let device = await Device.findById(e).lean();
            let asset = null;
            if(device.assetId) {
                if(device.deviceType === 'ChargingStation') {
                    asset = await ChargingStation.findById(device.assetId).lean();
                }
            }
           return {device: device, asset: asset};
        }))
    }
    catch (err) {
        throw(err);
    }
}

const Organization = mongoose.model('Organization', organizationSchema); 

module.exports = {Organization, organizationSchema};