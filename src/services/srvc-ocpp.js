const { ChargePointTransaction } = require('../db/models/mdl-chargePointTransaction');
const { ChargePoint } = require('../db/models/mdl-chargePoint');
const moment = require('moment');

function createChargePoint(req, res, next) {
    ChargePoint.create(req.body).then(cp => {
        cp.save((err, saveStatus) => {
            if (err) {
                res.status(400).json({ CP: null, err: err | null, status: null })
            }
            else {
                res.status(200).json({ CP: cp, err: err, status: saveStatus })
            }
        });
    }).catch((err) => {
        res.status(400).json({ CP: null, err: err | null, status: null })
    })
}

function deleteChargePoint(req, res, next) {
    if (req.body.boxSerialNumber) {
        ChargePoint.deleteOne({ boxSerialNumber: req.body.boxSerialNumber }, (err) => {
            if (err) res.status(500).json({ status: 500, message: err });
            else {
                res.status(200).json({ status: 200, message: 'Successfully Deleted Chargepoint' });
            }
        });
    }
    else {
        res.status(400).json({ status: 400, message: 'Invalid Post request, please review your Request Body.' })
    }

}

function updateChargePointAuthList(req, res, next) {
    if (req.body.boxSerialNumber && req.body.idTag && req.body.expiryDate) {
        ChargePoint.findOne({ boxSerialNumber: req.body.boxSerialNumber }, (err, doc) => {
            if (req.body.action === 'delete') {
                doc.authList.filter(ele => {
                    return ele.idTag !== req.body.idTag;
                })
                doc.save((err, saveStatus) => {
                    if (err) res.status(500).json({ status: 500, message: err, doc: doc });
                    else {
                        res.status(200).json({ status: 200, message: 'Successfully Updated Chargepoint', doc: doc });
                    }
                })
            }
            else {
                doc.authList.push({ idTag: req.body.idTag, expiryDate: req.body.expiryDate });
                doc.save((err, saveStatus) => {
                    if (err) res.status(500).json({ status: 500, message: err, doc: doc });
                    else {
                        res.status(200).json({ status: 200, message: 'Successfully Updated Chargepoint', doc: doc });
                    }
                })
            }
        })
    }
    else {
        res.status(400).json({ status: 400, message: 'Invalid Post request, please review your Request Body.' })
    }
}

async function createChargePointTransaction(action, chargePointId, payload, expirationTime) {
    return new Promise((resolve, reject) => {
        let initiateTime = new Date();
        ChargePointTransaction.create({
            transactionAction: action,
            chargePoint: chargePointId,
            initiationDate: moment(initiateTime).utc(),
            expiryDate: expirationTime,
            payload: JSON.stringify(payload),
        }).then(tx => {
            tx.save((err, saveStatus) => {
                if (err) {
                    reject({ transaction: null, err: err | null, status: null })
                }
                else {
                    resolve({ transaction: tx, err: null, status: saveStatus })
                }
            });
        }).catch((err) => {
            reject({ transaction: null, err: err | null, status: null })
        })
    })
}

function readAllChargePoints(req, res, next) {
    ChargePoint.find({}, (err, cps) => {
        if (err || !cps) {
            res.status(400).json({
                CP: null,
                error: err,
                status: 400
            })
        }
        else {
            res.status(200).json({ CP: cps, error: null, status: 200 })
        }
    })
}

module.exports = {
    createChargePoint, readAllChargePoints, createChargePointTransaction, deleteChargePoint, updateChargePointAuthList
}