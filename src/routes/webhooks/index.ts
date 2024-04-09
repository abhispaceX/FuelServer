/**
 * This file contains routes related to webhook router
 */

import awsRulesRouter from './rtr-awsRules'
import express from 'express';
import onBoardingRouter from './rtr-onboarding'
import vendorAuthRouter from './rtr-vendorAuth';

const router = express.Router();

router.use('/aws/rule', awsRulesRouter);
router.use('/onboarding', onBoardingRouter);
// router.use('/google/intent', awsRulesRouter);
// router.use('/alexa/skill', awsRulesRouter);
router.use('/vendor', vendorAuthRouter);

export default router;