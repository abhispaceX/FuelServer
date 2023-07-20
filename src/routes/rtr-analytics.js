const router = require('express').Router();
const session = require('../data/db/services/data-srvc-session');

router.post('/get/sessions', async (req, res, next) => {
    let result = await session.getSessions(req, res, next);
    res.status(200).json({sessions: result});
})

router.post('/chargingSessions/sessions/amounts', (req, res, next) => {
    session.getAmounts(req, res, next);
})

//Total charge sessions
//Average Charge Time
//Total energy Consumed
//UtilizationRate
router.post('/chargingSessions/sessions/statistics', (req, res, next) => {
    session.getStatistics(req, res, next);
})

//Light, Heavy
router.post('/chargingSessions/sessions/usageByDuration', (req, res, next) => {
    session.getDurations(req, res, next);
})

//Total money made by charger per month
router.post('/chargingSessions/sessions/monthBymonthRevenue', (req, res, next) => {
    session.getMonthByMonthRevenue(req, res, next);
})

module.exports = router