"use strict";
/**
 * This file contains routes related to Protocol router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rtr_mqtt_1 = __importDefault(require("./rtr-mqtt"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_1 = __importDefault(require("express"));
const mw_response_1 = require("../../middleware/communication/mw-response");
const router = express_1.default.Router();
router.use((0, cookie_parser_1.default)());
router.use(express_1.default.json());
router.use(express_1.default.urlencoded({ extended: true }));
router.use(mw_response_1.extendResponseJSON);
router.use('/mqtt', rtr_mqtt_1.default);
// router.use('/ws', WSRouter);
// router.use('/:protocolName', HTTPRouter)
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3Byb3RvY29sL2luZGV4LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCwwREFBb0M7QUFDcEMsa0VBQXlDO0FBQ3pDLHNEQUE2QjtBQUM3Qiw0RUFBZ0Y7QUFFaEYsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLElBQUEsdUJBQVksR0FBRSxDQUFDLENBQUM7QUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBTyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7QUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQkFBTyxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDbkQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxnQ0FBa0IsQ0FBQyxDQUFDO0FBRS9CLE1BQU0sQ0FBQyxHQUFHLENBQUMsT0FBTyxFQUFFLGtCQUFVLENBQUMsQ0FBQztBQUNoQywrQkFBK0I7QUFDL0IsMkNBQTJDO0FBRTNDLGtCQUFlLE1BQU0sQ0FBQSJ9