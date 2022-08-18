const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const dataRowSchema = new Schema({
    propertyValue: {type: Number},
    propertyMetric: {type: String},
    syncDate: {type: Date},
    metaData: {type: Schema.Types.Mixed}
}, { timestamps: true });

const DataRow = mongoose.model('DataRow', dataRowSchema);

module.exports = { DataRow, dataRowSchema };