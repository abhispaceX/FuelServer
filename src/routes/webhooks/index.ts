/**
 * This file contains routes related to webhook router
 */

import awsRulesRouter from './rtr-awsRules'
import express from 'express';
import vendorAuthRouter from './rtr-vendorAuth'

const router = express.Router();

router.use('/aws/rule', awsRulesRouter);
// router.use('/google/intent', awsRulesRouter);
// router.use('/alexa/skill', awsRulesRouter);
router.use('/vendor/auth', vendorAuthRouter);

export default router;