const router = require('express').Router();
const { ChargingStation } = require('../data/db/models/mdl-chargingStation');
const { dataChargingStationService } = require('../data/db/services/data-srvc-chargingStations');
const { Device } = require('../data/db/models/mdl-device');
const ocppService = require('../services/srvc-ocpp');
const ocppController = require('../controllers/ocpp/messageHandler.js')
const { VALID_ACTIONS } = require('../controllers/ocpp/ocpp');
const WebSocket = require('ws');
const logger = require('../utils/logger')();
const { getOcppClients } = require('../controllers/ocpp/index.js');

router.post('/create/chargingstation', (req, res, next) => {
    ocppService.createChargingStation(req, res, next);
})

router.post('/delete/chargingstation', (req, res, next) => {
    ocppService.deleteChargingStation(req, res, next);
})

router.post('/update/chargingstation/auth', (req, res, next) => {
    ocppService.updateChargingStationAuthList(req, res, next);
})

router.post('/update/chargingstation/all', (req, res, next) => {

    ocppService.updateChargingStationAuthList(req, res, next);
})

router.post('/chargingstation/:ocppAction/:chargingStationId', (req, res, next) => {
    try {
        if (req.ocppAction && req.chargingStation) {
            let message = [2, null, req.ocppAction, req.body];
            //const wsUI = new WebSocket('ws://localhost:3081/' + station._id + '/logs');
            let ocppClients = getOcppClients();
            ocppController.messageHandler(req.device, req.chargingStation, message, ocppClients, null, req, res, next);
        }
        else res.status(400).send('Invalid URL, check Action and Charging Station ID');
    }
    catch (err) {
        res.status(500).send(err);
    }
})

router.param("ocppAction", (req, res, next, action) => {
    try {
        let ocppAction = VALID_ACTIONS.find((e) => {
            return action.toUpperCase() === e.toUpperCase();
        });
        if (ocppAction) {
            req.ocppAction = ocppAction
            next();
        }
        else {
            logger.info('Action is not Valid');
            next();
        }
    }
    catch (err) {
        logger.error(err);
        next();
    }
})

router.param("chargingStationId", (req, res, next, chargingStationId) => {
    try {
        ChargingStation.find({ boxSerialNumber: chargingStationId }, (err, cs) => {
            if (err) {
                logger.error(err);
                throw(err);
            }
            else {
                req.chargingStation = cs[0];
                Device.findById(cs[0]._doc.deviceId, (err, device) => {
                    if (err) {
                        logger.error(err);
                        throw(err);
                    }
                    else {
                        req.device = device;
                        next();
                    }
                })
            }
        })
    }
    catch (err) {
        logger.error(err);
        next();
    }
})

module.exports = router