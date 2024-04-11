"use strict";
/**
 * This file contains routes related to webhook router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rtr_awsRules_1 = __importDefault(require("./rtr-awsRules"));
const express_1 = __importDefault(require("express"));
const rtr_onboarding_1 = __importDefault(require("./rtr-onboarding"));
const rtr_vendorAuth_1 = __importDefault(require("./rtr-vendorAuth"));
const router = express_1.default.Router();
router.use('/aws/rule', rtr_awsRules_1.default);
router.use('/onboarding', rtr_onboarding_1.default);
// router.use('/google/intent', awsRulesRouter);
// router.use('/alexa/skill', awsRulesRouter);
router.use('/vendor', rtr_vendorAuth_1.default);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxrRUFBMkM7QUFDM0Msc0RBQThCO0FBQzlCLHNFQUErQztBQUMvQyxzRUFBZ0Q7QUFFaEQsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLFdBQVcsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxhQUFhLEVBQUUsd0JBQWdCLENBQUMsQ0FBQztBQUM1QyxnREFBZ0Q7QUFDaEQsOENBQThDO0FBQzlDLE1BQU0sQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLHdCQUFnQixDQUFDLENBQUM7QUFFeEMsa0JBQWUsTUFBTSxDQUFDIn0=