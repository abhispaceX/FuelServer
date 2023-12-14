/**
 * This file contains routes related to API router
 */

import express, { NextFunction, Request, Response } from 'express';

import actionRouter from './rtr-action'
import firmwareRouter from './rtr-firmware';
import protectedRouter from './protected'

const router = express.Router();

router.use('/protected', protectedRouter);
router.use('/firmware', firmwareRouter)
router.use('/action', actionRouter)


export default router;