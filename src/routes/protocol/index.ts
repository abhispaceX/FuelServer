import MQTTRouter from './rtr-mqtt';
// import OCPPRouter from './rtr-ocpp';
import express from 'express'

const HTTPRouter = express.Router();
const WSRouter = express.Router();
const router = express.Router();

//router.use('/ocpp', OCPPRouter);
router.use('/mqtt', MQTTRouter);
router.use('/ws', WSRouter);
router.use('/:protocolName', HTTPRouter)

export default router