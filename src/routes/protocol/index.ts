/**
 * This file contains routes related to Protocol router
 */

import MQTTRouter from "./rtr-mqtt";
import express from "express";

const router = express.Router();

router.use("/mqtt", MQTTRouter);
// router.use('/ws', WSRouter);
// router.use('/:protocolName', HTTPRouter)

export default router;
