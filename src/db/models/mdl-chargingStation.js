const mongoose = require('mongoose');
const { ChargingStationTransaction } = require('./mdl-chargingStationTransaction');
const { ChargingStationSession } = require('./mdl-chargingStationSession');
const Schema = mongoose.Schema;
const logger = require('../../utils/logger')();
// require('mongoose-schema-jsonschema')(mongoose);

const chargingStationSchema = new Schema({
    deviceId: { type: Schema.Types.ObjectId, ref: 'Device', required: true },
    boxSerialNumber: { type: String, required: true },
    communicationProtocol: { type: String, enum: ['OCPP1.6', 'OCPP2.0', 'OCPP2.1', 'MQTT'] },
    deviceConnectorType: { type: String, enum: ['CHADEMO', 'CCS2', 'CCS1', 'Type1', 'Type2', 'BharatAC', 'BharatDC', '3Pin', 'Others'] },
    numberOfPorts: { type: Number },
    serviceType: { type: String, enum: ['Self-Service'] },
    inputVoltage: { type: Number },
    outputWattCategory: { type: String, enum: ['3.3', '7.2', '15', '22', '30', '60'] }, 
    outputType: { type: String, enum: ['ac', 'dc'] },
    pricingPolicy: { price: { type: Number, default: 10}, unit: { type: String, enum: ['INR', 'USD'] } },
    statusNotification: { type: String, enum: ['Available', 'Preparing', 'Charging', 'SuspendedEVSE', 'SuspendedEV', 'Finishing', 'Reserved', 'Unavailable', 'Faulted'], default: 'Unavailable' },
    connectorType: { type: String, enum: ['CHADEMO', 'CCS2', 'CCS1', 'Type1', 'Type2', 'BharatAC', 'BharatDC', '3Pin', 'Others'] },
    firmwareVersion: { type: String },
    configurationKey: [{
        key: { type: String },
        readonly: { type: Boolean },
        value: { type: Number }
    }],
    ratings: {
        current: { type: Number },
        voltage: { type: Number },
        power: { type: Number },
        frequency: { type: Number }
    },
    activeTransaction: { type: Schema.Types.ObjectId },
    activeSession: { type: Schema.Types.ObjectId },
    authList: [{ idTag: { type: String }, expiryDate: { type: Date } }],
    isOnline: { type: Boolean, default: false },
    connectors: [{
        connectorNumber: {type: Number}, 
        outputWattCategory: { type: String, enum: ['3.3', '7.2', '15', '22', '30', '60'] }, 
        connectorType: { type: String, enum: ['CHADEMO', 'CCS2', 'CCS1', 'Type1', 'Type2', 'BharatAC', 'BharatDC', '3Pin', 'Others'] },
        statusNotification: { type: String, enum: ['Available', 'Preparing', 'Charging', 'SuspendedEVSE', 'SuspendedEV', 'Finishing', 'Reserved', 'Unavailable', 'Faulted'], default: 'Unavailable' },
    }]
}, { timestamps: true });

chargingStationSchema.methods.isAuth = function (action, idTag, resolve, reject) {
    try {
        if (this.authList.length > 0) {
            this.authList.every(e => {
                if (e.idTag === idTag) {
                    if (e.idTag === idTag && e.expiryDate > new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Accepted');
                        resolve(['Accepted', e])
                        return false
                    }
                    else if (e.expiryDate < new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Expired');
                        resolve(['Expired', e])
                        return true
                    }
                    else {
                        ChargingStationTransaction.findbyId(this.activeTransaction, (err, cptx) => {
                            if (cptx.transactionAction === 'RemoteStartTransaction' && cptx.expiryDate > new Date() / 1000 && cptx.status === 'Accepted') {
                                logger.info('Auth Status for ' + action + ' request: ConcurrentTx');
                                resolve(['ConcurrentTx', e])
                                return false
                            }
                            else {
                                logger.info('Auth Status for ' + action + ' request: Invalid');
                                resolve(['Invalid', e])
                                return true
                            }
                        })
                    }
                }
                else if (e.idTag === '*') {
                    let idTagInfo = {idTag: idTag, _id: e._id, expiryDate: e.expiryDate}
                    if (e.expiryDate > new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Accepted');
                        resolve(['Accepted', idTagInfo])
                        return false
                    }
                    else if (e.expiryDate < new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Expired');
                        resolve(['Expired', idTagInfo])
                        return true
                    }
                    else {
                        logger.info('Auth Status for ' + action + ' request: Invalid');
                        resolve(['Invalid', idTagInfo])
                        return true
                    }
                }
                else {
                    logger.info('Auth Status for ' + action + ' request: Invalid');
                    resolve(['Invalid', idTagInfo])
                    return true
                }
            })
        }
        else {
            logger.info('Auth Status for ' + action + ' request: Invalid');
            resolve(['Invalid', null])
            return true
        }
    }
    catch (err) {
        logger.error(err);
        reject(['Blocked', null]);
    }
}

chargingStationSchema.methods.getActiveSession = async () => {
    let css = await ChargingStationSession.findbyId(this.activeSession);
    return css;
}


const ChargingStation = mongoose.model('ChargingStation', chargingStationSchema);

// const jsonSchema = chargingStationSchema.jsonSchema();

// console.log(jsonSchema, { depth: null });

module.exports = { ChargingStation, chargingStationSchema };