const { ChargingStationTransaction } = require('../db/models/mdl-chargingStationTransaction');
const { ChargingStation } = require('../db/models/mdl-chargingStation');
const moment = require('moment');

function createChargingStation(req, res, next) {
    ChargingStation.create(req.body).then(cp => {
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

function deleteChargingStation(req, res, next) {
    if (req.body.boxSerialNumber) {
        ChargingStation.deleteOne({ boxSerialNumber: req.body.boxSerialNumber }, (err) => {
            if (err) res.status(500).json({ status: 500, message: err });
            else {
                res.status(200).json({ status: 200, message: 'Successfully Deleted ChargingStation' });
            }
        });
    }
    else {
        res.status(400).json({ status: 400, message: 'Invalid Post request, please review your Request Body.' })
    }

}

function updateChargingStationAuthList(req, res, next) {
    if (req.body.boxSerialNumber && req.body.idTag && req.body.expiryDate) {
        ChargingStation.findOne({ boxSerialNumber: req.body.boxSerialNumber }, (err, doc) => {
            if (req.body.action === 'delete') {
                doc.authList.filter(ele => {
                    return ele.idTag !== req.body.idTag;
                })
                doc.save((err, saveStatus) => {
                    if (err) res.status(500).json({ status: 500, message: err, doc: doc });
                    else {
                        res.status(200).json({ status: 200, message: 'Successfully Updated ChargingStation', doc: doc });
                    }
                })
            }
            else {
                doc.authList.push({ idTag: req.body.idTag, expiryDate: req.body.expiryDate });
                doc.save((err, saveStatus) => {
                    if (err) res.status(500).json({ status: 500, message: err, doc: doc });
                    else {
                        res.status(200).json({ status: 200, message: 'Successfully Updated ChargingStation', doc: doc });
                    }
                })
            }
        })
    }
    else {
        res.status(400).json({ status: 400, message: 'Invalid Post request, please review your Request Body.' })
    }
}

async function createChargingStationTransaction(action, idTag, chargingStationId, payload, expirationTime) {
    return new Promise((resolve, reject) => {
        ChargingStationTransaction.create({
            transactionAction: action,
            chargingStation: chargingStationId,
            idTag: idTag,
            initiationDate: moment.utc().format(),
            expiryDate: expirationTime,
            payload: JSON.stringify(payload),
        }).then(tx => {
            tx.save((err, saveStatustx) => {
                if (err) {
                    reject({ transaction: null, err: err | null, status: null })
                }
                else {
                    ChargingStation.findById(chargingStationId).then(cs => {
                        cs.activeTransaction = tx._id;
                        cs.save((err, saveStatuscs) => {
                            if (err) {
                                reject({ transaction: null, chargingStation: null, err: err, status: 400 })
                            }
                            resolve({ transaction: saveStatustx, chargingStation: saveStatuscs, err: null, status: 200 })
                        })
                    })
                }
            });
        }).catch((err) => {
            reject({ transaction: null, chargingStation: null, err: err, status: 500 })
        })
    })
}

function readAllChargingStations(req, res, next) {
    ChargingStation.find({}, (err, cps) => {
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
    createChargingStation, readAllChargingStations, createChargingStationTransaction, deleteChargingStation, updateChargingStationAuthList
}