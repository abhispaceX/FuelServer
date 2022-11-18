const { ChargingStationTransaction } = require('../db/models/mdl-chargingStationTransaction');
const { ChargingStation } = require('../db/models/mdl-chargingStation');
const moment = require('moment');
const { ChargingStationSession } = require('../db/models/mdl-chargingStationSession');
const logger = require('../utils/logger');

function createChargingStation(req, res, next) {
    ChargingStation.create(req.body)
        .then(cp => {
            res.status(200).json({ CP: cp, err: err, status: saveStatus })
        })
        .catch((err) => {
            res.status(400).json({ CP: null, err: err | null, status: 400 })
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
            initiationDate: moment().unix(),
            expiryDate: expirationTime,
            payload: JSON.stringify(payload),
        }).then(tx => {
            if (tx.transactionAction === 'RemoteStartTransaction' || tx.transactionAction === 'StartTransaction' || tx.transactionAction === 'RemoteStopTransaction' || tx.transactionAction === 'StopTransaction') {
                createChargeSession(tx)
                    .then((resp) => {
                        logger.info(resp.message);
                        ChargingStation.findById(chargingStationId).then(cs => {
                            cs.activeTransaction = tx._id;
                            cs.save((err, saveStatuscs) => {
                                if (err) {
                                    reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400 })
                                }
                                resolve({ transaction: tx, chargingStation: saveStatuscs, session: resp, err: null, status: 200 })
                            })
                        })
                    })
                    .catch(err => {
                        reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400 })
                    })
            }
            else {
                ChargingStation.findById(chargingStationId).then(cs => {
                    cs.activeTransaction = tx._id;
                    cs.save((err, saveStatuscs) => {
                        if (err) {
                            reject({ transaction: null, chargingStation: null, session: null, err: err, status: 400 })
                        }
                        resolve({ transaction: tx, chargingStation: saveStatuscs, session: null, err: null, status: 200 })
                    })
                })
            }
        }).catch((err) => {
            reject({ transaction: null, chargingStation: null, session: null, err: err, status: 500 })
        })
    })
}

async function createChargeSession(tx) {
    try {
        return new Promise((resolve, reject) => {
            let status;
            if (tx.transactionAction === 'RemoteStartTransaction') {
                status = 'remote';
                ChargingStationSession.create({
                    chargingStation: tx.chargingStation,
                    startTransaction: tx._id,
                    idTag: tx.idTag,
                    initiationDate: moment().unix(),
                    expiryDate: tx.expiryDate,
                    status: status
                }).then(css => {
                    resolve({ session: css, transactionId: css.initiationDate, idTag: { parentIdTag: css.idTag, expiryDate: tx.expiryDate }, message: 'RemoteStartTransaction Session Created.' })
                }).catch(err => {
                    reject({ session: null, transactionId: null, idTag: null, message: 'ChargingStationSession for RemoteStartTransaction was not created due to an error: ' + err })
                })
            }
            else if (tx.transactionAction === 'StartTransaction') {
                status = 'open';
                ChargingStationSession.find({ chargingStation: tx.chargingStation, status: 'remote' })
                    .then(css => {
                        if (css.length === 0) {
                            ChargingStationSession.create({
                                chargingStation: tx.chargingStation,
                                startTransaction: tx._id,
                                idTag: tx.idTag,
                                initiationDate: moment().unix(),
                                expiryDate: tx.expiryDate,
                                status: status,
                            }).then(newCss => {
                                let expDate = new Date(newCss.expiryDate)
                                resolve({ session: css, transactionId: Number(newCss.initiationDate), idTag: { parentIdTag: newCss.idTag, expiryDate: expDate }, message: 'ChargingStationSession for StartTransaction Created.' })
                            }).catch(err => {
                                reject({ session: null, transactionId: null, idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'ChargingStationSession for StartTransaction was not created due to an error: ' + err })
                            })
                        }
                        else if (css.length === 1) {
                            let expDate = new Date(css[0].expiryDate)
                            resolve({ session: css[0], transactionId: Number(css[0].initiationDate), idTag: { parentIdTag: css[0].idTag, expiryDate: expDate }, message: 'ChargingStationSession for StartTransaction Created.' })
                        }
                        else {
                            css.forEach(e => {
                                let expDate = new Date(e.expiryDate)
                                e.stopTransaction = tx._id;
                                e.status = 'closed';
                                e.save((err, saveStatus) => {
                                    console.log({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.' })
                                })
                            })
                            createChargeSession(tx);
                        }
                    }).catch(err => {
                        reject({ session: null, transactionId: null, idTag: null, message: 'Find Operation Error when Looking for ChargingStationSession: ' + err })
                    })
            }
            else if (tx.transactionAction === 'RemoteStopTransaction' || tx.transactionAction === 'StopTransaction') {
                let payload = JSON.parse(tx.payload);
                ChargingStationSession.find({ chargingStation: tx.chargingStation, status: 'open', initiationDate: payload.transactionId }).then(css => {
                    if (css.length === 0) { 
                        logger.info("Charging Stations has no relevant Start Transaction for Station: " + tx.chargingStation);
                        resolve({ session: null, transactionId: null, idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.' })
                    }
                    if (css.length === 1) {
                        let expDate = new Date(css[0].expiryDate)
                        css[0].stopTransaction = tx._id;
                        css[0].status = 'closed'
                        css[0].save((err, saveStatus) => {
                            if (err) {
                                logger.error('Multiple Charging Stations Sessions detected for station:' + tx.chargingStation + '; Could not save close status: ' + err);
                            }
                            logger.info("Charging Stations Sessions, Session Closed Successfully: " + e.id + ", for Station:" + tx.chargingStation);
                            resolve({ session: css[0], transactionId: Number(css[0].initiationDate), idTag: { parentIdTag: css[0].idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.' })
                        })
                    }
                    else {
                        if (css.length > 1) {
                            css.forEach(e => {
                                e.stopTransaction = tx._id;
                                e.status = 'closed'
                                e.save((err, saveStatus) => {
                                    if (err) {
                                        logger.error('Multiple Charging Stations Sessions detected for station:' + tx.chargingStation + '; Could not save close status: ' + err);
                                    }
                                    logger.info("Multiple Charging Stations Sessions detected, Session Closed: " + e.id + ", for Station:" + tx.chargingStation);
                                })
                            })
                        }
                        resolve({ session: null, transactionId: null, idTag: null, message: 'Multiple or No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.' })
                    }
                }).catch(err => {
                    reject({ session: null, transactionId: null, idTag: null, message: 'Find Operation Error when Looking for ChargingStationSession: ' + err })
                })
            }
        })
    }
    catch (err) {
        logger.error(err);
    }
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