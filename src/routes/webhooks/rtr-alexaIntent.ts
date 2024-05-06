import { askAdapter } from "../../middleware/intents/mw-alexa-intent";
import bodyParser from "body-parser";
import express from "express";

const router = express.Router();

router.use("/skills/handler", bodyParser.text({ type: "*/*" }));

router.post("/skills/handler", askAdapter.getRequestHandlers());

export default router;
