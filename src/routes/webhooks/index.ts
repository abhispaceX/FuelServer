/**
 * This file contains routes related to webhook router
 */

import askIntentRouter from './rtr-askIntent';
import awsRulesRouter from './rtr-awsRules'
import cookieParser from 'cookie-parser';
import express from 'express';
import { extendResponseJSON } from '../../middleware/communication/mw-response';
import onBoardingRouter from './rtr-onboarding'
import vendorAuthRouter from './rtr-vendorAuth';

const router = express.Router();

//!Place before any other parsers for the alexa adapter to function accordingly
router.use('/ask', askIntentRouter);

//Initiate other body and cookie parsers.
router.use(cookieParser());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(extendResponseJSON);

router.use('/aws/rule', awsRulesRouter);
router.use('/onboarding', onBoardingRouter);
router.use('/vendor', vendorAuthRouter);

export default router;