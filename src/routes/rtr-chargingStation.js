const router = require('express').Router();
const service = require('../services/srvc-chargingStation.js');
const sessionService = require('../services/srvc-chargingStationSession.js');

router.post('/update', (req, res, next) => {
    service.updateDeviceSchema(req, res, next);
})

router.post('/sessions/delete/many', (req, res, next) => {
    sessionService.deleteManySessions(req, res, next);
});

module.exports = router