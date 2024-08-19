/**
 * This file contains routes related to webhook router
 */

import askIntentRouter from "./rtr-askSkills";
import googleIntentRouter from "./rtr-googleSkills";
import awsRulesRouter from "./rtr-awsRules";
import express from "express";
import vendorRouter from "./rtr-vendor";

const router = express.Router();

router.use("/ask", askIntentRouter);
router.use("/google", googleIntentRouter);
router.use("/aws/rule", awsRulesRouter);
router.use("/vendor", vendorRouter);

export default router;
