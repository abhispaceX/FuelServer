const router = require('express').Router();
const { OcppChargePoint } = require('../db/models/mdl-ocppChargePoint');
const ocppService = require('../services/srvc-ocpp');
const ocppController = require('../controllers/ocpp/requestHandler.js')
const { VALID_ACTIONS } = require('../controllers/ocpp');
const { ocppClients } = require('../controllers/ocpp')
router.post('/create/chargepoint', (req, res, next) => {
    ocppService.createChargePoint(req, res, next);
})

router.get('/read/chargepoint/all', (req, res, next) => {
    ocppService.readAllChargePoints(req, res, next);
})

router.get('/chargepoint/:ocppAction/:chargePointId', (req, res, next) => {
    ocppController.handleServerRequest(req, res, next);
})

router.get('/chargepoint/remotestart', (req, res, next) => {
    try {
        ocppClients[0].ws.send(`[2, "531531534", "RemoteStartTransaction", {"idTag": "531531534", "connectorId":1}]`, () => {
            res.send('remote transaction start');
        })
    }
    catch (err) {
        res.send(err);
    }
})

router.get('/chargepoint/remotestop', (req, res, next) => {
    try {
        ocppClients[0].ws.send(`[2, "531531535", "RemoteStopTransaction", {"transactionId": 531531534}]`, () => {
            res.send('remote transaction stop');
        })
    }
    catch (err) {
        res.send(err);
    }
})

router.param("ocppAction", (req, res, next, action) => {
    try {
        VALID_ACTIONS.forEach(e, i, arr => {
            if (action.toUpperCase() === e.toUpperCase()) {
                req.ocppAction = e;
                next();
            }
            else {
                console.log('Action is not supported');
                next();
            }
        });
    }
    catch (err) {
        console.log(err);
        next();
    }
})

router.param("chargePointId", (req, res, next) => {
    OcppChargePoint.find({ boxSerialNumber: id })
        .then((err, cp) => {
            if (err) res.send(err);
            else {
                req.chargePoint = cp;
                next();
            }
        })
        .catch(err => {
            console.log(err);
            next();
        })
})

module.exports = router