
let mqttRouter = require('./rtr-mqtt');
let ocppRouter = require('./rtr-ocpp');
let chargingStationRouter = require('./rtr-chargingStation');
let analyticsRouter = require('./rtr-analytics');
let iotRouter = require('./rtr-iot');

module.exports.setRoutes = (server) => {
    server.use('/mqtt', mqttRouter);
    server.use('/ocpp', ocppRouter);
    server.use('/chargingStation', chargingStationRouter);
    server.use('/analytics', analyticsRouter);
    server.use('/iot', iotRouter);
}