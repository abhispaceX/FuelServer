import { askAdapter } from "../../middleware/intents/mw-alexa-intent";
import express from "express";

const router = express.Router();

router.post("/skills/handler", askAdapter.getRequestHandlers());

export default router;
