"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_alexa_skills_1 = require("../../controllers/webhook/skills/ctrl-alexa-skills");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.post("/skills/handler", ctrl_alexa_skills_1.askAdapter.getRequestHandlers());
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFza1NraWxscy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvd2ViaG9va3MvcnRyLWFza1NraWxscy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDBGQUFnRjtBQUNoRixzREFBOEI7QUFFOUIsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixFQUFFLDhCQUFVLENBQUMsa0JBQWtCLEVBQUUsQ0FBQyxDQUFDO0FBRWhFLGtCQUFlLE1BQU0sQ0FBQyJ9