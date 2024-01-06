/**
 * This file contains routes related to API router
 */

import express, { NextFunction, Request, Response } from 'express';

import actionRouter from './rtr-action';
import communicationPolicyRouter from './rtr-communicationPolicy';
import firmwareRouter from './rtr-firmware';
import itemTypeRouter from './rtr-itemType';
import itemRouter from './rtr-item';
import parameterRouter from './rtr-parameter';
import protectedRouter from './protected';

const router = express.Router();

router.use('/protected', protectedRouter);
router.use('/firmware', firmwareRouter)
router.use('/action', actionRouter)
router.use('/parameter', parameterRouter)
router.use('/itemType', itemTypeRouter)
router.use('/communicationPolicy', communicationPolicyRouter)
router.use('/item', itemRouter)


export default router;