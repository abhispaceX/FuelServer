const router = require('express').Router();
const service = require('../services/srvc-chargingStation.js');
const sessionService = require('../services/srvc-chargingStationSession.js');
const dataChargingStationService = require('../data/db/services/data-srvc-chargingStations.js');

router.post('/update/schema', (req, res, next) => {
    service.updateDeviceSchema(req, res, next);
})

router.post('/sessions/delete/many', (req, res, next) => {
    sessionService.deleteManySessions(req, res, next);
});

router.post('/update/docs', (req, res, next) => {
    dataChargingStationService.updateDocument(req, res, next);
})


module.exports = router