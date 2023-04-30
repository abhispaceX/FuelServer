const { ChargingStation } = require('../data/db/models/mdl-chargingStation');

exports.updateDeviceSchema = (req, res, next) => {
    ChargingStation.updateMany({}, { $rename: { "activeStatusCode": "statusNotification" } }, (err1, response1) => {
        if (err1) res.send(err1);
        console.log(response1)
        ChargingStation.updateMany({}, { statusNotification: 'Unavailable' }, (err2, response2) => {
            if (err2) res.send(err2);
            else res.json(response2);
        });
    })
}