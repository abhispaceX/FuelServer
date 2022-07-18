const WebSocket = require('ws');
const { partial, range } = require('lodash');
const OCPPClient = require('./ocppClient');
const requestHandler = require('./requestHandler');
const responseHandler = require('./responseHandler');
const util = require('util');
const { readAllChargePoints } = require('../../services/srvc-ocpp');
const { OcppChargePoint } = require('../../db/models/mdl-ocppChargePoint');

const wsDict = {};
const ocppClients = [];  // for cleanup only
const pathnames = [];
const port = process.env.OCPPPORT | 3080
const setTimeoutPromise = util.promisify(setTimeout);

function intiateOCPPServers() {
    OcppChargePoint.find({}).then(cps => {
        console.log('OCPP ChargePoints: ' + cps);
        if (cps.length > 0) {
            cps.forEach((e, i, arr) => {
                let wss = spawnClient('/v1.6J/'+ e.vendor + '/' + e.name, i, setOcppClient);
                let name = '/v1.6J/' + e.vendor + '/' + e.name;
                wsDict[name] = wss;
                pathnames.push(name);
            });
        }
    }).catch(err => {
        console.log(err);
    });
}

function setOcppClient(occpClient) {
    ocppClients.push(occpClient)
}

function spawnClient(endpoint, stationId, setOcppClient) {
    const wss = new WebSocket.Server({ noServer: true });
    wss.on('connection', (ws, req) => {
        try {
            console.log(`OCPP Socket Server Connected to ` + req.url);
            // init response handler
            const resHandler = partial(responseHandler, stationId, ws);

            // create OCPP client
            const ocppClient = OCPPClient(CP[stationId], resHandler, ws);

            // callback
            setOcppClient(ocppClient);

            ws.on('close', () => {

                console.log('closed');
                // close the ocpp client if the UI disconnects
                //ocppClient.ws.close();
            });

            ws.on('error', (error) => console.log(error));

            ws.on('message', (raw) => {
                let msg;
                if (Buffer.isBuffer(raw)) {
                    msg = raw.toString();
                }
                console.log(JSON.parse(msg));
                // pass requests from client to the handler
                requestHandler(stationId, JSON.parse(msg), ocppClient, ws);
            });
        }
        catch (err) {
            console.log(err)
        }
    });
    return wss;
}

async function cleanup() {
    console.log('Cleaning up before exit...');

    const res = ocppClients.map(client => {
        return new Promise(async (resolve, reject) => {
            if (client) {
                let activeTransaction = client.getActiveTransaction();

                console.log('activeTransaction before exit', JSON.stringify(activeTransaction, null, 4));

                if (activeTransaction) {
                    // create a dummy StopTransaction request to kill the tx
                    let { messageId, transactionId, idTag } = activeTransaction;
                    let payload = {
                        meterStop: 0,
                        timestamp: new Date().toISOString(),
                        transactionId,
                        idTag,
                        reason: 'Local'
                    };
                    let message = [2, messageId, 'StopTransaction', payload];

                    client.ws.send(JSON.stringify(message), () => {
                        // add to queue for handling StopTransaction conf
                        let pendingReq = { messageId, action: 'StopTransaction', ...payload };
                        client.addToQueue(pendingReq);
                    });
                }
            } else {
                console.error('Client undefined');
            }

            // do not close ws until the client receives the StopTransaction conf
            await setTimeoutPromise(1000);
            resolve(client.ws.close());
        });
    });

    await Promise.all(res);
    console.log('Exited cleanly');
}

module.exports = {
    wsDict,
    ocppClients,
    pathnames,
    cleanup,
    intiateOCPPServers
}