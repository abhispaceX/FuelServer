const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const { roleSchema } = require('./mdl-role');
// require('mongoose-schema-jsonschema')(mongoose);

const deviceSchema = new Schema({
    deviceName: { type: String, required: true, unique: true },
    assetId: {type: Schema.Types.ObjectId },
    deviceStatus: { type: String, default: 'Inactive', enum: ['Active', 'Inactive', 'Breakdown', 'Repair'] },
    deviceDescription: { type: String },
    directionsDescription: { type: String },
    deviceType: { type: String, required: true, enum:['ChargingStation','Sensor','Vehicle'] },
    providerName: { type: String },
    accessRoles: [{ type: roleSchema }],
    location: {lat: {type: Schema.Types.Decimal128}, lon: {type: Schema.Types.Decimal128} },
    address: {type: String},
    installationDate: {type: Date},
    connectionString: {type: String},
    apiKey: {type: String}
}, { timestamps: true });

const Device = mongoose.model('Device', deviceSchema);

// const jsonSchema = deviceSchema.jsonSchema();

// console.log(jsonSchema, { depth: null });

module.exports = { Device, deviceSchema };