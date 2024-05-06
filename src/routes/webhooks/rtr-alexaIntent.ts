import express, { NextFunction, Request, Response } from "express";

import { askAdapter } from "../../middleware/intents/mw-alexa-intent";

const router = express.Router();

// router.post("/alexa/skills/handler", askAdapter.getRequestHandlers());

export default router;
