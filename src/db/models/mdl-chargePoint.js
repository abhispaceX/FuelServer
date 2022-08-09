const mongoose = require('mongoose');
const logger = require('../../utils/logger');
const Schema = mongoose.Schema;
const { ChargePointTransaction } = require('./mdl-chargePointTransaction')

const chargePoint = new Schema({
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId },
    vendor: { type: String },
    model: { type: String },
    boxSerialNumber: { type: String },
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
    authList: [{ idTag: { type: String }, expiryDate: { type: Date } }]

}, { timestamps: true });

chargePoint.methods.isAuth = function (action, idTag, resolve, reject) {
    try {
        if(this.authList.length > 0) {
            this.authList.every(e => {
                if (e.idTag === idTag) {
                    if (e.idTag === idTag && e.expiryDate > new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Accepted');
                        resolve(['Accepted', e])
                        return false
                    }
                    else if (e.expiryDate > new Date() / 1000) {
                        logger.info('Auth Status for ' + action + ' request: Expired');
                        resolve(['Expired', e])
                        return true
                    }
                    else {
                        ChargePointTransaction.findbyId(this.activeTransaction, (err, cptx) => {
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
                else {
                    logger.info('Auth Status for ' + action + ' request: Invalid');
                    resolve(['Invalid', e])
                    return true
                }
            })
        }
        else {
            logger.info('Auth Status for ' + action + ' request: Invalid');
            resolve(['Invalid', null]) 
        }
    }
    catch (err) {
        logger.error(err);
        reject(['Blocked', null]);
    }
}

const ChargePoint = mongoose.model('ChargePoint', chargePoint);

module.exports = { ChargePoint, chargePoint };
