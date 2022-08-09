
let mqttRouter = require('./rtr-mqtt');
let ocppRouter = require('./rtr-ocpp');

module.exports.setRoutes = (server) => {
    server.use('/mqtt', mqttRouter);
    server.use('/ocpp', ocppRouter);
}