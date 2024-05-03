/**
 * This file contains routes related to webhook router
 */

import awsRulesRouter from './rtr-awsRules'
import express from 'express';
import intentRouter from './rtr-intent';
import onBoardingRouter from './rtr-onboarding'
import vendorAuthRouter from './rtr-vendorAuth';

const router = express.Router();

router.use('/aws/rule', awsRulesRouter);
router.use('/onboarding', onBoardingRouter);
router.use('/intent/alexa', intentRouter);
router.use('/vendor', vendorAuthRouter);

export default router;