const router = require('express').Router();
const ocppService = require('../services/srvc-ocpp');

router.post('/create/chargepoint', (req, res, next) => {
    ocppService.createChargePoint(req, res, next);
})

router.get('/read/chargepoint/all', (req, res, next) => {
    ocppService.readAllChargePoints(req, res, next);
})

module.exports = router