"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_alexa_intent_1 = require("../../controllers/webhook/ctrl-alexa-intent");
const router = express_1.default.Router();
router.post("/alexa/skills/handler", ctrl_alexa_intent_1.askAdapter.getRequestHandlers());
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFsZXhhSW50ZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy93ZWJob29rcy9ydHItYWxleGFJbnRlbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxzREFBbUU7QUFFbkUsbUZBQXlFO0FBRXpFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLElBQUksQ0FBQyx1QkFBdUIsRUFBRSw4QkFBVSxDQUFDLGtCQUFrQixFQUFFLENBQUMsQ0FBQztBQUV0RSxrQkFBZSxNQUFNLENBQUMifQ==