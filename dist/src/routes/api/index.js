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
router.param('organizationId', async (req, res, next) => {
    try {
        let org = await (0, services_1.srvcOrganizationReadById)(req.params.organizationId);
        if (!org)
            throw new Error("Could not find Organization. Check your url parameters.");
        else {
            let vendors = org.Vendors.map(e => e.id);
            let accounts = org.Accounts.map(e => e.id);
            let projects = org.Projects.map(e => e.id);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLGtEQUE2RjtBQUU3Riw4REFBd0M7QUFDeEMsd0ZBQWtFO0FBQ2xFLDhEQUF3QztBQUN4QyxrRUFBNEM7QUFDNUMsMERBQW9DO0FBQ3BDLGtFQUE0QztBQUM1QyxvRUFBOEM7QUFDOUMsNERBQTBDO0FBQzFDLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDLE1BQU0sQ0FBQyxHQUFHLENBQUMsNEJBQTRCLEVBQUUsbUJBQWUsQ0FBQyxDQUFDO0FBQzFELE1BQU0sQ0FBQyxHQUFHLENBQUMsMkJBQTJCLEVBQUUsc0JBQWMsQ0FBQyxDQUFDO0FBQ3hELE1BQU0sQ0FBQyxHQUFHLENBQUMseUJBQXlCLEVBQUUsb0JBQVksQ0FBQyxDQUFDO0FBQ3BELE1BQU0sQ0FBQyxHQUFHLENBQUMsNEJBQTRCLEVBQUUsdUJBQWUsQ0FBQyxDQUFDO0FBQzFELE1BQU0sQ0FBQyxHQUFHLENBQUMsMkJBQTJCLEVBQUUsc0JBQWMsQ0FBQyxDQUFDO0FBQ3hELE1BQU0sQ0FBQyxHQUFHLENBQUMsdUJBQXVCLEVBQUUsa0JBQVUsQ0FBQyxDQUFDO0FBQ2hELE1BQU0sQ0FBQyxHQUFHLENBQUMsc0NBQXNDLEVBQUUsaUNBQXlCLENBQUMsQ0FBQztBQUM5RSxNQUFNLENBQUMsR0FBRyxDQUFDLHlCQUF5QixFQUFFLG9CQUFZLENBQUMsQ0FBQztBQUVwRCxNQUFNLENBQUMsS0FBSyxDQUFDLGdCQUFnQixFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0lBQ3ZELElBQUk7UUFDSCxJQUFJLEdBQUcsR0FBaUMsTUFBTSxJQUFBLG1DQUF3QixFQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDbEcsSUFBSSxDQUFDLEdBQUc7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHlEQUF5RCxDQUFDLENBQUM7YUFDaEY7WUFDSyxJQUFJLE9BQU8sR0FBYSxHQUFHLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUNuRCxJQUFJLFFBQVEsR0FBYSxHQUFHLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUNyRCxJQUFJLFFBQVEsR0FBYSxHQUFHLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUM5RCxHQUFHLENBQUMsWUFBWSxHQUFHLEVBQUMsR0FBRyxHQUFHLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLFVBQVUsRUFBRSxRQUFRLEVBQUMsQ0FBQztZQUM1RixJQUFJLEVBQUUsQ0FBQztTQUNQO0tBQ0Q7SUFBQyxPQUFPLEdBQUcsRUFBRTtRQUNiLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsdUVBQXVFLEVBQUUsQ0FBQyxDQUFDO0tBQ3JIO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==