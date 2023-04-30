const { ChargingStationSession } = require('../data/db/models/mdl-chargingStationSession');

exports.deleteManySessions = (req, res, next) => {
    ChargingStationSession.deleteMany({status: 'open'}).then((deleteStatus) => {
        res.status(200).json({count: deleteStatus})
    }).catch(err => {
        res.status(500).json({error: err})
    })
}