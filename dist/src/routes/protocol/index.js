"use strict";
/**
 * This file contains routes related to Protocol router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rtr_mqtt_1 = __importDefault(require("./rtr-mqtt"));
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.use('/mqtt', rtr_mqtt_1.default);
// router.use('/ws', WSRouter);
// router.use('/:protocolName', HTTPRouter)
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3Byb3RvY29sL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCwwREFBb0M7QUFFcEMsc0RBQTZCO0FBRzdCLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxPQUFPLEVBQUUsa0JBQVUsQ0FBQyxDQUFDO0FBQ2hDLCtCQUErQjtBQUMvQiwyQ0FBMkM7QUFFM0Msa0JBQWUsTUFBTSxDQUFBIn0=