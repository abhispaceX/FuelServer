/**
 * This file contains routes related to API router
 */

import express, { NextFunction, Request, Response } from 'express';

import firmwareRouter from './rtr-firmware';
import protectedRouter from './protected'

const router = express.Router();

router.use('/protected', protectedRouter);
router.use('/firmware', firmwareRouter)

export default router;