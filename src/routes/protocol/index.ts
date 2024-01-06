/**
 * This file contains routes related to Protocol router
 */

import MQTTRouter from './rtr-mqtt';
import express from 'express'

// import OCPPRouter from './rtr-ocpp';


// import OCPPRouter from './rtr-ocpp';


const router = express.Router();

//router.use('/ocpp', OCPPRouter);
router.use('/mqtt', MQTTRouter);
// router.use('/ws', WSRouter);
// router.use('/ocpp', OCPPRouter);
// router.use('/:protocolName', HTTPRouter)

export default router