"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mw_alexa_intent_1 = require("../../middleware/intents/mw-alexa-intent");
const body_parser_1 = __importDefault(require("body-parser"));
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.use("/skills/handler", body_parser_1.default.text({ type: "*/*" }));
router.post("/skills/handler", mw_alexa_intent_1.askAdapter.getRequestHandlers());
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFza0ludGVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvd2ViaG9va3MvcnRyLWFza0ludGVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDhFQUFzRTtBQUN0RSw4REFBcUM7QUFDckMsc0RBQThCO0FBRTlCLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBaUIsRUFBRSxxQkFBVSxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFFaEUsTUFBTSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsRUFBRSw0QkFBVSxDQUFDLGtCQUFrQixFQUFFLENBQUMsQ0FBQztBQUVoRSxrQkFBZSxNQUFNLENBQUMifQ==