const router = require('express').Router();
const controller = require('../controllers/mqtt/ctr-iot');

rrouter.post('/publish/', (req, res, next) => {
    controller.publishMessage(req, res, next);
})

module.exports = router