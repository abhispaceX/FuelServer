"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const rtr_action_1 = __importDefault(require("./rtr-action"));
const rtr_communicationPolicy_1 = __importDefault(require("./rtr-communicationPolicy"));
const rtr_device_1 = __importDefault(require("./rtr-device"));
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
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLHNEQUFtRTtBQUVuRSw4REFBdUM7QUFDdkMsd0ZBQWlFO0FBQ2pFLDhEQUF1QztBQUN2QywwREFBb0M7QUFDcEMsa0VBQTJDO0FBQzNDLGdGQUF5RDtBQUN6RCx3RUFBaUQ7QUFFakQsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLE9BQU8sRUFBRSxrQkFBVSxDQUFDLENBQUM7QUFDaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxXQUFXLEVBQUUsc0JBQWMsQ0FBQyxDQUFDO0FBQ3hDLE1BQU0sQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLG9CQUFZLENBQUMsQ0FBQztBQUNwQyxNQUFNLENBQUMsR0FBRyxDQUFDLFNBQVMsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDcEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFjLEVBQUUseUJBQWlCLENBQUMsQ0FBQztBQUM5QyxNQUFNLENBQUMsR0FBRyxDQUFDLHNCQUFzQixFQUFFLGlDQUF5QixDQUFDLENBQUM7QUFDOUQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxrQkFBa0IsRUFBRSw2QkFBcUIsQ0FBQyxDQUFDO0FBRXRELGtCQUFlLE1BQU0sQ0FBQyJ9