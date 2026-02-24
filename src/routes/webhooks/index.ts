/**
 * This file contains routes related to webhook router
 */

import askIntentRouter from "./rtr-askSkills";
import googleIntentRouter from "./rtr-googleSkills";
import express from "express";
import vendorRouter from "./rtr-vendor";

const router = express.Router();

router.use("/ask", askIntentRouter);
router.use("/google", googleIntentRouter);
// /hooks/aws/rule removed — messages are now received directly via MQTT listener
router.use("/vendor", vendorRouter);

export default router;
