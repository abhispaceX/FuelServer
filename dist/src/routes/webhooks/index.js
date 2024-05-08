"use strict";
/**
 * This file contains routes related to webhook router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rtr_askIntent_1 = __importDefault(require("./rtr-askIntent"));
const rtr_awsRules_1 = __importDefault(require("./rtr-awsRules"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_1 = __importDefault(require("express"));
const mw_response_1 = require("../../middleware/communication/mw-response");
const rtr_onboarding_1 = __importDefault(require("./rtr-onboarding"));
const rtr_vendorAuth_1 = __importDefault(require("./rtr-vendorAuth"));
const router = express_1.default.Router();
//!Place before any other parsers for the alexa adapter to function accordingly
router.use('/ask', rtr_askIntent_1.default);
//Initiate other body and cookie parsers.
router.use((0, cookie_parser_1.default)());
router.use(express_1.default.json());
router.use(express_1.default.urlencoded({ extended: true }));
router.use(mw_response_1.extendResponseJSON);
router.use('/aws/rule', rtr_awsRules_1.default);
router.use('/onboarding', rtr_onboarding_1.default);
router.use('/vendor', rtr_vendorAuth_1.default);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxvRUFBOEM7QUFDOUMsa0VBQTJDO0FBQzNDLGtFQUF5QztBQUN6QyxzREFBOEI7QUFDOUIsNEVBQWdGO0FBQ2hGLHNFQUErQztBQUMvQyxzRUFBZ0Q7QUFFaEQsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQywrRUFBK0U7QUFDL0UsTUFBTSxDQUFDLEdBQUcsQ0FBQyxNQUFNLEVBQUUsdUJBQWUsQ0FBQyxDQUFDO0FBRXBDLHlDQUF5QztBQUN6QyxNQUFNLENBQUMsR0FBRyxDQUFDLElBQUEsdUJBQVksR0FBRSxDQUFDLENBQUM7QUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBTyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7QUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBTyxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDbkQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxnQ0FBa0IsQ0FBQyxDQUFDO0FBRS9CLE1BQU0sQ0FBQyxHQUFHLENBQUMsV0FBVyxFQUFFLHNCQUFjLENBQUMsQ0FBQztBQUN4QyxNQUFNLENBQUMsR0FBRyxDQUFDLGFBQWEsRUFBRSx3QkFBZ0IsQ0FBQyxDQUFDO0FBQzVDLE1BQU0sQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLHdCQUFnQixDQUFDLENBQUM7QUFFeEMsa0JBQWUsTUFBTSxDQUFDIn0=