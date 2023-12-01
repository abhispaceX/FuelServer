import express, { NextFunction, Request, Response } from 'express';

import ocppRouter from "./rtr-ocpp"

const router = express.Router();

router.use('/ocpp', ocppRouter);

export default router;