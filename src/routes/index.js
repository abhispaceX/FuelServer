
let mqttRouter = require('./rtr-mqtt');
let ocppRouter = require('./rtr-ocpp');
let logRouter = require('./rtr-logs');

module.exports.setRoutes = (server) => {
    //server.use('/logs', logRouter);
    server.use('/mqtt', mqttRouter);
    server.use('/ocpp', ocppRouter);
}