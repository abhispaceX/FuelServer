"use strict";
/**
 * This file contains routes related to webhook router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rtr_askSkills_1 = __importDefault(require("./rtr-askSkills"));
const rtr_awsRules_1 = __importDefault(require("./rtr-awsRules"));
const express_1 = __importDefault(require("express"));
const rtr_vendor_1 = __importDefault(require("./rtr-vendor"));
const router = express_1.default.Router();
router.use('/ask', rtr_askSkills_1.default);
router.use('/aws/rule', rtr_awsRules_1.default);
router.use('/vendor', rtr_vendor_1.default);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxvRUFBOEM7QUFDOUMsa0VBQTJDO0FBQzNDLHNEQUE4QjtBQUM5Qiw4REFBd0M7QUFFeEMsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSx1QkFBZSxDQUFDLENBQUM7QUFDcEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUUsc0JBQWMsQ0FBQyxDQUFDO0FBQ3hDLE1BQU0sQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLG9CQUFZLENBQUMsQ0FBQztBQUVwQyxrQkFBZSxNQUFNLENBQUMifQ==