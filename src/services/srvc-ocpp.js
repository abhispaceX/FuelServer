const { OcppChargePoint } = require('../db/models/mdl-ocppChargePoint');

function createChargePoint(req, res, next) {
    OcppChargePoint.create(req.body).then(cp => {
        cp.save((err, saveStatus) => {
            if (err) {
                res.status(400).json({ CP: null, err: err | null, status: null })
            }
            else {
                res.status(200).json({ CP: cp, err: err, status: saveStatus })
            }
        });
    }).catch((err) => {
        res.status(400).json({ CP: null, err: err | null, status: null })
    })
}

function readAllChargePoints(req, res, next) {
    OcppChargePoint.find({}).then((err, cps) => {
        if (err || !cps) {
            res.status(400).json({
                CP: null,
                error: err,
                status: 400
            })
        }
        else {
            res.status(200).json({ CP: cps, error: null, status: 200 })
        }
    }).catch(err => {
        res.status(400).json({
            CP: null,
            error: err,
            status: 400
        })
    });
}

module.exports = {
    createChargePoint, readAllChargePoints
}