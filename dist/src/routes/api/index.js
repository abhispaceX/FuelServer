"use strict";
/**
 * This file contains routes related to API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const rtr_action_1 = __importDefault(require("./rtr-action"));
const rtr_communicationPolicy_1 = __importDefault(require("./rtr-communicationPolicy"));
const rtr_device_1 = __importDefault(require("./rtr-device"));
const rtr_firmware_1 = __importDefault(require("./rtr-firmware"));
const rtr_item_1 = __importDefault(require("./rtr-item"));
const rtr_itemType_1 = __importDefault(require("./rtr-itemType"));
const rtr_parameter_1 = __importDefault(require("./rtr-parameter"));
const protected_1 = __importDefault(require("./protected"));
const rtr_gateway_1 = __importDefault(require("./rtr-gateway"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.use("/:organizationId/protected", protected_1.default);
router.use("/:organizationId/firmware", rtr_firmware_1.default);
router.use("/:organizationId/action", rtr_action_1.default);
router.use("/:organizationId/parameter", rtr_parameter_1.default);
router.use("/:organizationId/itemType", rtr_itemType_1.default);
router.use("/:organizationId/item", rtr_item_1.default);
router.use("/:organizationId/communicationPolicy", rtr_communicationPolicy_1.default);
router.use("/:organizationId/device", rtr_device_1.default);
router.use("/:organizationId/gateway", rtr_gateway_1.default);
router.param("organizationId", async (req, res, next) => {
    try {
        let org = await (0, services_1.srvcOrganizationReadById)(req.params.organizationId);
        if (!org)
            throw new Error("Could not find Organization. Check your url parameters.");
        else {
            let vendors = org.Vendors.map((e) => e.id);
            let accounts = org.Accounts.map((e) => e.id);
            let projects = org.Projects.map((e) => e.id);
            req.organization = { ...org, VendorIds: vendors, AccountIds: accounts, ProjectIds: projects };
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Organization. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLGtEQUE2RjtBQUU3Riw4REFBd0M7QUFDeEMsd0ZBQWtFO0FBQ2xFLDhEQUF3QztBQUN4QyxrRUFBNEM7QUFDNUMsMERBQW9DO0FBQ3BDLGtFQUE0QztBQUM1QyxvRUFBOEM7QUFDOUMsNERBQTBDO0FBQzFDLGdFQUEwQztBQUMxQyx1RUFBb0U7QUFFcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLDRCQUE0QixFQUFFLG1CQUFlLENBQUMsQ0FBQztBQUMxRCxNQUFNLENBQUMsR0FBRyxDQUFDLDJCQUEyQixFQUFFLHNCQUFjLENBQUMsQ0FBQztBQUN4RCxNQUFNLENBQUMsR0FBRyxDQUFDLHlCQUF5QixFQUFFLG9CQUFZLENBQUMsQ0FBQztBQUNwRCxNQUFNLENBQUMsR0FBRyxDQUFDLDRCQUE0QixFQUFFLHVCQUFlLENBQUMsQ0FBQztBQUMxRCxNQUFNLENBQUMsR0FBRyxDQUFDLDJCQUEyQixFQUFFLHNCQUFjLENBQUMsQ0FBQztBQUN4RCxNQUFNLENBQUMsR0FBRyxDQUFDLHVCQUF1QixFQUFFLGtCQUFVLENBQUMsQ0FBQztBQUNoRCxNQUFNLENBQUMsR0FBRyxDQUFDLHNDQUFzQyxFQUFFLGlDQUF5QixDQUFDLENBQUM7QUFDOUUsTUFBTSxDQUFDLEdBQUcsQ0FBQyx5QkFBeUIsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDcEQsTUFBTSxDQUFDLEdBQUcsQ0FBQywwQkFBMEIsRUFBRSxxQkFBYSxDQUFDLENBQUM7QUFFdEQsTUFBTSxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUN2RCxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUcsR0FBaUMsTUFBTSxJQUFBLG1DQUF3QixFQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDbEcsSUFBSSxDQUFDLEdBQUc7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHlEQUF5RCxDQUFDLENBQUM7YUFDaEYsQ0FBQztZQUNMLElBQUksT0FBTyxHQUFhLEdBQUcsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDckQsSUFBSSxRQUFRLEdBQWEsR0FBRyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUN2RCxJQUFJLFFBQVEsR0FBYSxHQUFHLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ3ZELEdBQUcsQ0FBQyxZQUFZLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxTQUFTLEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRSxRQUFRLEVBQUUsVUFBVSxFQUFFLFFBQVEsRUFBRSxDQUFDO1lBQzlGLElBQUksRUFBRSxDQUFDO1FBQ1IsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE9BQU8sRUFBRSx1RUFBdUUsRUFBRSxDQUFDLENBQUM7SUFDdEgsQ0FBQztBQUNGLENBQUMsQ0FBQyxDQUFDO0FBRUgsa0JBQWUsTUFBTSxDQUFDIn0=