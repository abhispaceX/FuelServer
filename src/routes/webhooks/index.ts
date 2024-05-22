/**
 * This file contains routes related to webhook router
 */

import askIntentRouter from './rtr-askSkills';
import awsRulesRouter from './rtr-awsRules'
import express from 'express';
import onBoardingRouter from './rtr-onboarding'
import vendorAuthRouter from './rtr-vendorAuth';

const router = express.Router();

router.use('/ask', askIntentRouter);
router.use('/aws/rule', awsRulesRouter);
router.use('/onboarding', onBoardingRouter);
router.use('/vendor', vendorAuthRouter);

export default router;