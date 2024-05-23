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
const rtr_gateway_1 = __importDefault(require("./rtr-gateway"));
const rtr_item_1 = __importDefault(require("./rtr-item"));
const rtr_itemType_1 = __importDefault(require("./rtr-itemType"));
const rtr_parameter_1 = __importDefault(require("./rtr-parameter"));
const rtr_actionTemplate_1 = __importDefault(require("./rtr-actionTemplate"));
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
router.use("/:organizationId/gateway", rtr_gateway_1.default);
router.use("/:organizationId/actionTemplate", rtr_actionTemplate_1.default);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQThCO0FBQzlCLGtEQUE2RjtBQUU3Riw4REFBd0M7QUFDeEMsd0ZBQWtFO0FBQ2xFLDhEQUF3QztBQUN4QyxrRUFBNEM7QUFDNUMsZ0VBQTBDO0FBQzFDLDBEQUFvQztBQUNwQyxrRUFBNEM7QUFDNUMsb0VBQThDO0FBQzlDLDhFQUF3RDtBQUN4RCw0REFBMEM7QUFDMUMsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyw0QkFBNEIsRUFBRSxtQkFBZSxDQUFDLENBQUM7QUFDMUQsTUFBTSxDQUFDLEdBQUcsQ0FBQywyQkFBMkIsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyx5QkFBeUIsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDcEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyw0QkFBNEIsRUFBRSx1QkFBZSxDQUFDLENBQUM7QUFDMUQsTUFBTSxDQUFDLEdBQUcsQ0FBQywyQkFBMkIsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyx1QkFBdUIsRUFBRSxrQkFBVSxDQUFDLENBQUM7QUFDaEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxzQ0FBc0MsRUFBRSxpQ0FBeUIsQ0FBQyxDQUFDO0FBQzlFLE1BQU0sQ0FBQyxHQUFHLENBQUMseUJBQXlCLEVBQUUsb0JBQVksQ0FBQyxDQUFDO0FBQ3BELE1BQU0sQ0FBQyxHQUFHLENBQUMsMEJBQTBCLEVBQUUscUJBQWEsQ0FBQyxDQUFDO0FBQ3RELE1BQU0sQ0FBQyxHQUFHLENBQUMsaUNBQWlDLEVBQUUsNEJBQW9CLENBQUMsQ0FBQztBQUVwRSxNQUFNLENBQUMsS0FBSyxDQUFDLGdCQUFnQixFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0lBQ3ZELElBQUksQ0FBQztRQUNKLElBQUksR0FBRyxHQUFpQyxNQUFNLElBQUEsbUNBQXdCLEVBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUMsQ0FBQztRQUNsRyxJQUFJLENBQUMsR0FBRztZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMseURBQXlELENBQUMsQ0FBQzthQUNoRixDQUFDO1lBQ0wsSUFBSSxPQUFPLEdBQWEsR0FBRyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUNyRCxJQUFJLFFBQVEsR0FBYSxHQUFHLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ3ZELElBQUksUUFBUSxHQUFhLEdBQUcsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDdkQsR0FBRyxDQUFDLFlBQVksR0FBRyxFQUFFLEdBQUcsR0FBRyxFQUFFLFNBQVMsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFFBQVEsRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLENBQUM7WUFDOUYsSUFBSSxFQUFFLENBQUM7UUFDUixDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUN4QixHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsT0FBTyxFQUFFLHVFQUF1RSxFQUFFLENBQUMsQ0FBQztJQUN0SCxDQUFDO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==