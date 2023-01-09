const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const { roleSchema } = require('./mdl-role');
// require('mongoose-schema-jsonschema')(mongoose);

const projectSchema = new Schema({
    projectName: { type: String, required: true, unique: true },
    devices: [{type: Schema.Types.ObjectId }],
    projectStatus: { type: String, default: 'Inactive', enum: ['Active', 'Inactive', 'Breakdown', 'Repair'] },
    projectDescription: { type: String },
    accessRoles: [{ type: roleSchema }],
    location: {lat: {type: Schema.Types.Decimal128}, lon: {type: Schema.Types.Decimal128} },
    address: {type: String},
    installationDate: {type: Date},
    locationCategory: { type: String, enum: ['Office', 'Muncipal', 'Parking', 'Retail', 'Residential'] },
    accessCategory: { type: String, enum: ['Private', 'Public', 'Restricted'] },
    serviceFee: { price: { type: Number }, unit: { type: String, enum: ['INR', 'USD'] } },
    sessionTariff: { price: { type: Number }, unit: { type: String, enum: ['INR', 'USD'] } },
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

// const jsonSchema = projectSchema.jsonSchema();

// console.log(jsonSchema, { depth: null });

module.exports = { Project, projectSchema };