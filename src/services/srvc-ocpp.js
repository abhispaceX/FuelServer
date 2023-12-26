const { ChargingStationTransaction } = require('../data/db/models/mdl-chargingStationTransaction');
const { ChargingStation } = require('../data/db/models/mdl-chargingStation');
const { Device } = require('../data/db/models/mdl-device');
const { Project } = require('../data/db/models/mdl-project');
const { ChargingStationSession } = require('../data/db/models/mdl-chargingStationSession');
const { User } = require('../data/db/models/mdl-spotlightUser');
const logger = require('../utils/logger')();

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

async function createChargingStationTransaction(action, idTag, chargingStationId, payload, expirationTime, initiationDate) {
    return new Promise((resolve, reject) => {
        ChargingStationTransaction.create({
            transactionAction: action,
            chargingStation: chargingStationId,
            idTag: idTag,
            initiationDate: initiationDate ? initiationDate : Math.floor(new Date().getTime() / 1000),
            expiryDate: expirationTime,
            payload: JSON.stringify(payload),
        }).then(tx => {
            resolve({ transaction: tx, chargingStation: chargingStationId, session: null, err: null, status: 200 })
        }).catch((err) => {
            reject({ transaction: null, chargingStation: null, session: null, err: err, status: 500 })
        })
    })
}

async function createChargeSession(tx, res, rej) {
    try {
        return new Promise((resolve, reject) => {
            let status;
            if (tx.transactionAction === 'StartTransaction') {
                status = 'open';
                let connectorId = JSON.parse(tx.payload).connectorId;
                ChargingStationSession.find({ chargingStation: tx.chargingStation, status: 'open', connectorId: connectorId })
                    .then(css => {
                        if (css.length === 0) {
                            ChargingStationSession.create({
                                chargingStation: tx.chargingStation,
                                startTransaction: tx._id,
                                idTag: tx.idTag,
                                initiationDate: tx.initiationDate,
                                expiryDate: tx.expiryDate,
                                status: status,
                                connectorId: connectorId,
                            }).then(newCss => {
                                let expDate = new Date(newCss.expiryDate)
                                if (res) res({ session: newCss, transactionId: Number(newCss.initiationDate), idTag: { parentIdTag: newCss.idTag, expiryDate: expDate }, message: 'ChargingStationSession for StartTransaction Created.', status: 200 })
                                else resolve({ session: newCss, transactionId: Number(newCss.initiationDate), idTag: { parentIdTag: newCss.idTag, expiryDate: expDate }, message: 'ChargingStationSession for StartTransaction Created.', status: 200 })
                            }).catch(err => {
                                if (rej) rej({ session: null, transactionId: null, idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'ChargingStationSession for StartTransaction was not created due to an error: ' + err, status: 500 })
                                else reject({ session: null, transactionId: null, idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'ChargingStationSession for StartTransaction was not created due to an error: ' + err, status: 500 })
                            })
                        }
                        else if (css.length === 1) {
                            let expDate = new Date(css[0].expiryDate)
                            ChargingStation.findById(css[0].chargingStation).then((station) => {
                                if (station.connectors[connectorId - 1].chargingStatus === 'Charging' || station.connectors[connectorId - 1].chargingStatus === 'Finishing') {
                                    logger.info({ session: css[0], transactionId: Number(css[0].initiationDate), idTag: { parentIdTag: css[0].idTag, expiryDate: expDate }, message: 'ChargingStation already has an active Session running.', status: 501 });
                                    resolve({ session: css[0], transactionId: Number(css[0].initiationDate), idTag: { parentIdTag: css[0].idTag, expiryDate: expDate }, message: 'ChargingStation already has an active Session running.', status: 501 })
                                }
                                else {
                                    css[0].status = 'closed';
                                    css[0].stopTransaction = null;
                                    css[0].save((err, saveStatus) => {
                                        logger.info({ session: saveStatus, transactionId: Number(saveStatus.initiationDate), idTag: { parentIdTag: saveStatus.idTag, expiryDate: expDate }, message: 'ChargingStationSession is Invalid, wasnt closed properly, Closing Manually.', status: 502 })
                                        createChargeSession(tx, resolve, reject);
                                        // resolve({ session: saveStatus, transactionId: Number(saveStatus.initiationDate), idTag: { parentIdTag: saveStatus.idTag, expiryDate: expDate }, message: 'ChargingStationSession is Invalid, wasnt closed properly, Closing Manually.', status: 502 })
                                    });
                                }
                            })
                        }
                        else {
                            let promises = css.map((e: any) => {
                                return new Promise((res, rej) => {
                                    if (e.startTransaction !== tx._id) {
                                        let expDate = new Date(e.expiryDate)
                                        e.stopTransaction = tx._id;
                                        e.status = 'closed';
                                        e.save((err, saveStatus) => {
                                            if (err) {
                                                logger.error(err);
                                                rej(err);
                                            }; logger.info({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StartTransaction Request.', status: 200 })
                                            res({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StartTransaction Request.', status: 200 })
                                        })
                                    }
                                })
                            })
                            Promise.all(promises).then(() => {
                                createChargeSession(tx, resolve, reject);
                            }).catch((err) => {
                                logger.error(err);
                            })
                        }
                    }).catch(err => {
                        reject({ session: null, transactionId: null, idTag: null, message: 'Find Operation Error when Looking for ChargingStationSession: ' + err, status: 500 })
                    })
            }
            else if (tx.transactionAction === 'StopTransaction') {
                let payload = JSON.parse(tx.payload);
                ChargingStationSession.find({ chargingStation: tx.chargingStation, initiationDate: payload.transactionId }).then(css => {
                    if (css.length === 0) {
                        logger.info('No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted. Charging Station: ' + tx.chargingStation);
                        resolve({ session: null, transactionId: null, idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'No ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.', status: 201 })
                    }
                    else if (css.length === 1 && css[0].status === 'open') {//Check here later
                        let expDate = new Date(css[0].expiryDate)
                        let energyImport = 0;
                        let temp = css[0].meterValues;
                        css[0].stopTransaction = tx._id;
                        css[0].status = 'closed'
                        temp.length;
                        if (css[0].meterValues.length) {
                            css[0].meterValues[css[0].meterValues.length - 1]?.forEach((e, i, arr) => {
                                if (e.measurand === 'Energy.Active.Import.Register') {
                                    energyImport = parseFloat(e.value)
                                }
                            });
                            css[0].meterValues[0]?.forEach((e, i, arr) => {
                                if (e.measurand === 'Energy.Active.Import.Register') {
                                    energyImport -= parseFloat(e.value)
                                }
                            });
                        }
                        ChargingStation.findById(css[0].chargingStation).lean().then(station => {
                            Device.findById(station.deviceId).lean().then(device => {
                                Project.findById(device.projectId).lean().then(async project => {
                                    let chargingFee = (station.pricingPolicy?.price || 0 + project.sessionTariff?.price || 0) * energyImport / 1000 + project.serviceFee?.price || 0 + (project?.reservationFee?.price || 0);
                                    css[0].amount = chargingFee;
                                    css[0].save((err, saveStatus) => {
                                        logger.info('Charging Session Closed for Station: ' + tx.chargingStation);
                                        resolve({ session: css[0], transactionId: Number(css[0].initiationDate), idTag: { parentIdTag: css[0].idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.', status: 200 })
                                    })
                                })
                            })
                        })
                    }
                    else {
                        let promises = css.map((e: any) => {
                            return new Promise((res, rej) => {
                                let expDate = new Date(e.expiryDate)
                                if (e.status === 'closed') res({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.' })
                                e.stopTransaction = tx._id;
                                e.status = 'closed';
                                e.save((err, saveStatus) => {
                                    if (err) {
                                        logger.error(err);
                                        rej(err);
                                    };
                                    logger.info({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.' })
                                    logger.info("Multiple Charging Stations Sessions detected, Session Closed: " + e.id + ", for Station:" + tx.chargingStation);
                                    res({ session: e, transactionId: Number(e.initiationDate), idTag: { parentIdTag: e.idTag, expiryDate: expDate }, message: 'ChargeStationSession updated for the StopTransaction Request.' })
                                })
                            })
                        })
                        Promise.all(promises).then(() => {
                            let newArr = css.map(e => { return Number(e.initiationDate) });
                            let maxValue = Math.max(...newArr);
                            let primeCss = css.find(e => { return e.initiationDate === maxValue });
                            resolve({ session: primeCss, transactionId: Number(primeCss.initiationDate), idTag: { parentIdTag: tx.idTag, expiryDate: tx.expiryDate }, message: 'Multiple ChargingStationSession linked to this StopTransaction/RemoteStopTransaction. Review Transaction Id submitted.', status: 200 })
                        }).catch((err) => {
                            logger.error(err);
                        })
                    }
                }).catch(err => {
                    reject({ session: null, transactionId: null, idTag: null, message: 'Find Operation Error when Looking for ChargingStationSession: ' + err, status: 500 })
                })
            }
        });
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
    createChargingStation, readAllChargingStations, createChargingStationTransaction, deleteChargingStation, updateChargingStationAuthList, createChargeSession
}