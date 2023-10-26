import express, { NextFunction, Request, Response } from 'express';

import actionRouter from './rtr-action'
import communicationPolicyRouter from './rtr-communicationPolicy'
import deviceRouter from './rtr-device'
import firmwareRouter from './rtr-firmware'
import itemRouter from './rtr-item';
import itemTypeRouter from './rtr-itemType'
import messagingPolicyRouter from './rtr-messagingPolicy'
import transactionRouter from './rtr-transaction'

const router = express.Router();

router.use('/item', itemRouter);
router.use('/itemType', itemTypeRouter);
router.use('/device', deviceRouter);
router.use('/action', actionRouter);
router.use('/transaction', transactionRouter);
router.use('/communicationPolicy', communicationPolicyRouter);
router.use('/messagingPolicy', messagingPolicyRouter);
router.use('/firmware', firmwareRouter);

export default router;