"use strict";
/**
 * This file contains Protected routes related to API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const rtr_data_1 = __importDefault(require("./rtr-data"));
// import generatorRouter from './rtr-generators'
const router = express_1.default.Router();
router.use('/data', rtr_data_1.default);
// router.use('/generator', generatorRouter);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9wcm90ZWN0ZWQvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUVILHNEQUFtRTtBQUVuRSwwREFBbUM7QUFFbkMsaURBQWlEO0FBRWpELE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxPQUFPLEVBQUUsa0JBQVUsQ0FBQyxDQUFDO0FBQ2hDLDZDQUE2QztBQUU3QyxrQkFBZSxNQUFNLENBQUMifQ==