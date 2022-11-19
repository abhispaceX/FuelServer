const router = require('express').Router();
const service = require('../services/srvc-chargingStation.js');

router.post('/update', (req, res, next) => {
    service.updateDeviceSchema(req, res, next);
})

module.exports = router