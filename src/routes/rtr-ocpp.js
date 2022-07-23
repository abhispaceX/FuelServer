const router = require('express').Router();
const { ocppClients } = require('../controllers/ocpp');
const ocppService = require('../services/srvc-ocpp');

router.post('/create/chargepoint', (req, res, next) => {
    ocppService.createChargePoint(req, res, next);
})

router.get('/read/chargepoint/all', (req, res, next) => {
    ocppService.readAllChargePoints(req, res, next);
})

router.get('/device/remoteStart/', (req, res, next) => {
    ocppClients[0].ws.send(`[2, "531531535", "RemoteStartTransaction", {"idTag": "531531543", "connectorId":1}]`, () => {
        res.send('remote transaction start');
    })
})
module.exports = router