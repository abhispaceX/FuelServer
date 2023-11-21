import express, { NextFunction, Request, Response } from 'express';

import awsRulesRouter from './rtr-awsRules'

const router = express.Router();

router.use('/aws/rule', awsRulesRouter);

export default router;