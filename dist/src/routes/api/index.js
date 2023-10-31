"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const rtr_action_1 = __importDefault(require("./rtr-action"));
const rtr_communicationPolicy_1 = __importDefault(require("./rtr-communicationPolicy"));
const rtr_device_1 = __importDefault(require("./rtr-device"));
const rtr_firmware_1 = __importDefault(require("./rtr-firmware"));
const rtr_item_1 = __importDefault(require("./rtr-item"));
const rtr_itemType_1 = __importDefault(require("./rtr-itemType"));
const rtr_messagingPolicy_1 = __importDefault(require("./rtr-messagingPolicy"));
const rtr_transaction_1 = __importDefault(require("./rtr-transaction"));
const router = express_1.default.Router();
router.use('/item', rtr_item_1.default);
router.use('/itemType', rtr_itemType_1.default);
router.use('/device', rtr_device_1.default);
router.use('/action', rtr_action_1.default);
router.use('/transaction', rtr_transaction_1.default);
router.use('/communicationPolicy', rtr_communicationPolicy_1.default);
router.use('/messagingPolicy', rtr_messagingPolicy_1.default);
router.use('/firmware', rtr_firmware_1.default);
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLHNEQUFtRTtBQUVuRSw4REFBdUM7QUFDdkMsd0ZBQWlFO0FBQ2pFLDhEQUF1QztBQUN2QyxrRUFBMkM7QUFDM0MsMERBQW9DO0FBQ3BDLGtFQUEyQztBQUMzQyxnRkFBeUQ7QUFDekQsd0VBQWlEO0FBRWpELE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxPQUFPLEVBQUUsa0JBQVUsQ0FBQyxDQUFDO0FBQ2hDLE1BQU0sQ0FBQyxHQUFHLENBQUMsV0FBVyxFQUFFLHNCQUFjLENBQUMsQ0FBQztBQUN4QyxNQUFNLENBQUMsR0FBRyxDQUFDLFNBQVMsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDcEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxTQUFTLEVBQUUsb0JBQVksQ0FBQyxDQUFDO0FBQ3BDLE1BQU0sQ0FBQyxHQUFHLENBQUMsY0FBYyxFQUFFLHlCQUFpQixDQUFDLENBQUM7QUFDOUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsRUFBRSxpQ0FBeUIsQ0FBQyxDQUFDO0FBQzlELE1BQU0sQ0FBQyxHQUFHLENBQUMsa0JBQWtCLEVBQUUsNkJBQXFCLENBQUMsQ0FBQztBQUN0RCxNQUFNLENBQUMsR0FBRyxDQUFDLFdBQVcsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFFeEMsa0JBQWUsTUFBTSxDQUFDIn0=