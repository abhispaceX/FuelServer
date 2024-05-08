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
const express_1 = __importDefault(require("express"));
const rtr_onboarding_1 = __importDefault(require("./rtr-onboarding"));
const rtr_vendorAuth_1 = __importDefault(require("./rtr-vendorAuth"));
const router = express_1.default.Router();
//!Place before any other parsers for the alexa adapter to function accordingly
router.use('/ask', rtr_askIntent_1.default);
router.use('/aws/rule', rtr_awsRules_1.default);
router.use('/onboarding', rtr_onboarding_1.default);
router.use('/vendor', rtr_vendorAuth_1.default);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxvRUFBOEM7QUFDOUMsa0VBQTJDO0FBRTNDLHNEQUE4QjtBQUU5QixzRUFBK0M7QUFDL0Msc0VBQWdEO0FBRWhELE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsK0VBQStFO0FBQy9FLE1BQU0sQ0FBQyxHQUFHLENBQUMsTUFBTSxFQUFFLHVCQUFlLENBQUMsQ0FBQztBQUNwQyxNQUFNLENBQUMsR0FBRyxDQUFDLFdBQVcsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxhQUFhLEVBQUUsd0JBQWdCLENBQUMsQ0FBQztBQUM1QyxNQUFNLENBQUMsR0FBRyxDQUFDLFNBQVMsRUFBRSx3QkFBZ0IsQ0FBQyxDQUFDO0FBRXhDLGtCQUFlLE1BQU0sQ0FBQyJ9