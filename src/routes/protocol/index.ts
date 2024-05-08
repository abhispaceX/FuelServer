/**
 * This file contains routes related to Protocol router
 */

import MQTTRouter from './rtr-mqtt';
import cookieParser from 'cookie-parser';
import express from 'express'
import { extendResponseJSON } from '../../middleware/communication/mw-response';

const router = express.Router();

router.use(cookieParser());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(extendResponseJSON);

router.use('/mqtt', MQTTRouter);
// router.use('/ws', WSRouter);
// router.use('/:protocolName', HTTPRouter)

export default router