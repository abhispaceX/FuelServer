const router = require('express').Router();
const { ChargePoint } = require('../db/models/mdl-chargePoint');
const ocppService = require('../services/srvc-ocpp');
const ocppController = require('../controllers/ocpp/messageHandler.js')
const { VALID_ACTIONS } = require('../controllers/ocpp/ocpp');
const { ocppClients } = require('../controllers/ocpp');
const logger = require('../utils/loggingHelper');
router.post('/create/chargepoint', (req, res, next) => {
    ocppService.createChargePoint(req, res, next);
})

router.post('/delete/chargepoint', (req, res, next) => {
    ocppService.deleteChargePoint(req, res, next);
})

router.post('/update/chargepoint/auth', (req, res, next) => {
    ocppService.updateChargePointAuthList(req, res, next);
})

router.get('/read/chargepoint/all', (req, res, next) => {
    ocppService.readAllChargePoints(req, res, next);
})

router.post('/chargepoint/:ocppAction/:chargePointId', (req, res, next) => {
    try {
        if (req.ocppAction && req.chargePoint) {
            let message = [2, null, req.ocppAction, req.body];
            ocppController.messageHandler(req.chargePoint, message, ocppClients, req, res, next);
        }
        else res.status(400).send('Invalid URL, check Action and Chargepoint ID');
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

router.param("chargePointId", (req, res, next, chargePointId) => {
    ChargePoint.find({ boxSerialNumber: chargePointId }, (err, cp) => {
        if (err) {
            logger.error(err);
            next();
        }
        else {
            req.chargePoint = cp[0];
            next();
        }
    })
})

module.exports = router