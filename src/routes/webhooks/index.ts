/**
 * This file contains routes related to webhook router
 */

import awsRulesRouter from './rtr-awsRules'
import express from 'express';

const router = express.Router();

router.use('/aws/rule', awsRulesRouter);

export default router;