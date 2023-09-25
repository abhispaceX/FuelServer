"use strict";

require('dotenv').config()
const compression = require('compression')
const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser')
const rateLimit = require("express-rate-limit");
const cookieParser = require('cookie-parser')
const { setRoutes } = require('./routes');
const url = require('url');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
const ocpp = require('./controllers/ocpp');

const server = express();
const logger = require('./utils/logger');
const serverLogger = logger();
const wsrateLimit = require('./utils/wsRateLimit.js')('10s', 100);
const port = process.env.PORT || 3001
server.listen(port, () => serverLogger.info(`Server started on port ${port}`));
server.use(express.static(path.join(__dirname, '../logs')))
server.get('/logs/combined', function (req, res) {
    if (req.query.deviceRoute) {
        res.sendFile(path.join(__dirname, '../logs/device/' + req.query.deviceRoute + '/combined.log'));
    }
    else res.sendFile(path.join(__dirname, '../logs/server/combined.log'));
});
server.get('/logs/error', function (req, res) {
    if (req.query.deviceRoute) {
        res.sendFile(path.join(__dirname, '../logs/device/' + req.query.deviceRoute + '/error.log'));
    }
    else res.sendFile(path.join(__dirname, '../logs/server/error.log'));
});
server.get('/logs/exceptions', function (req, res) {
    if (req.query.deviceRoute) {
        res.sendFile(path.join(__dirname, '../logs/device/' + req.query.deviceRoute + '/exceptions.log'));
    }
    else res.sendFile(path.join(__dirname, '../logs/server/exceptions.log'));
});
server.get('/logs/rejections', function (req, res) {
    if (req.query.deviceRoute) {
        res.sendFile(path.join(__dirname, '../logs/device/' + req.query.deviceRoute + '/rejections.log'));
    }
    else res.sendFile(path.join(__dirname, '../logs/server/rejections.log'));
});
server.use(compression())
server.use(cookieParser());
server.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', "*");
    res.header('Access-Control-Allow-Headers', "x-access-token, Origin, Content-Type, Accept, content-type");
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    next();
});
server.use(cors());
server.use(limiter);
server.use(express.json())
server.use(bodyParser.json({ limit: '1000kb' }));
server.use(bodyParser.urlencoded({ extended: true }));
setRoutes(server);
server.use(function (err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        res.status(430).json({ apiCall: req.originalUrl, message: 'Protected Route: Invalid Web Token.', error: err });
    }
});

const db = require("./data/db");

if (db) {
    serverLogger.info('MongoDb Connection Open');
}
let socketServer = server.listen(process.env.OCPPPORT | 3080, () => {
    serverLogger.info(`Socket Server started on port ${process.env.OCPPPORT}`);
});

socketServer.on('upgrade', function upgrade(request, socket, head) {
    let pathname = url.parse(request.url).pathname;
    let pathnames = Object.keys(ocpp.wssDict);
    serverLogger.info(pathname + ' is trying to connect to the server.');
    //wsrateLimit(socket)
    if (pathnames.includes(pathname)) {
        ocpp.wssDict[pathname].handleUpgrade(request, socket, head, function done(ws) {
            if (ocpp.wssDict[pathname].clients.size > 2) {
                serverLogger.info(pathname + ' connection is not unauthorized, multiple logger connections tried to be established.');
                ws.send(pathname + ' connection is not unauthorized, multiple logger connections tried to be established.');
                ws.close();
            }
            else {
                ocpp.wssDict[pathname].emit('connection', ws, request);
            }
        });
    }
    else {
        socket.destroy();
        serverLogger.info(pathname + ' connection is not valid or unauthorized, socket connection destroyed.');
    }
});

db.once('open', () => {
    ocpp.initiateOCPPServers();
})

//const mqtt = require('./controllers/ctr-mqtt');
process.on('exit', function (signal) {
    serverLogger.error('Server Exiting on signal: ' + signal)
    ocpp.cleanup();
})

// handle SIGINT on Windows
if (process.platform === "win32") {
    let rl = require("readline").createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.on("SIGINT", function () {
        process.emit("SIGINT");
        ocpp.cleanup();
        //mqtt.client.end()
    });
}

process.on("SIGINT", function (signal) {
    serverLogger.error('Server Exiting on signal: ' + signal)
    ocpp.cleanup();
    //mqtt.client.end()
});

process.on("SIGTERM", (signal) => {
    serverLogger.error('Server Exiting on signal: ' + signal)
    ocpp.cleanup();
});

process.on('uncaughtException', (err) => {
    serverLogger.error('Server Exiting on signal: ' + err)
    ocpp.cleanup();
    //mqtt.client.end()
});
process.setMaxListeners(100);

(function report() {
    const usage = process.memoryUsage();
    for (let key of Object.keys(usage)) {
        usage[key] = Math.round(usage[key] / 1024 / 1024) + 'MB';
    }
    serverLogger.debug('  MEM: ' + JSON.stringify(usage));
    setTimeout(report, 5000);
})();

module.exports = server