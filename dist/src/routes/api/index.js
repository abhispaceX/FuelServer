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
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const rtr_device_1 = __importDefault(require("./rtr-device"));
const mw_response_1 = require("../../middleware/communication/mw-response");
const rtr_firmware_1 = __importDefault(require("./rtr-firmware"));
const rtr_gateway_1 = __importDefault(require("./rtr-gateway"));
const rtr_item_1 = __importDefault(require("./rtr-item"));
const rtr_itemType_1 = __importDefault(require("./rtr-itemType"));
const rtr_parameter_1 = __importDefault(require("./rtr-parameter"));
const protected_1 = __importDefault(require("./protected"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.use((0, cookie_parser_1.default)());
router.use(express_1.default.json());
router.use(express_1.default.urlencoded({ extended: true }));
router.use(mw_response_1.extendResponseJSON);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQW1FO0FBQ25FLGtEQUE2RjtBQUU3Riw4REFBd0M7QUFDeEMsd0ZBQWtFO0FBQ2xFLGtFQUF5QztBQUN6Qyw4REFBd0M7QUFDeEMsNEVBQWdGO0FBQ2hGLGtFQUE0QztBQUM1QyxnRUFBMEM7QUFDMUMsMERBQW9DO0FBQ3BDLGtFQUE0QztBQUM1QyxvRUFBOEM7QUFDOUMsNERBQTBDO0FBQzFDLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDLE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBQSx1QkFBWSxHQUFFLENBQUMsQ0FBQztBQUMzQixNQUFNLENBQUMsR0FBRyxDQUFDLGlCQUFPLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUMzQixNQUFNLENBQUMsR0FBRyxDQUFDLGlCQUFPLENBQUMsVUFBVSxDQUFDLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQztBQUNuRCxNQUFNLENBQUMsR0FBRyxDQUFDLGdDQUFrQixDQUFDLENBQUM7QUFFL0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyw0QkFBNEIsRUFBRSxtQkFBZSxDQUFDLENBQUM7QUFDMUQsTUFBTSxDQUFDLEdBQUcsQ0FBQywyQkFBMkIsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyx5QkFBeUIsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDcEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyw0QkFBNEIsRUFBRSx1QkFBZSxDQUFDLENBQUM7QUFDMUQsTUFBTSxDQUFDLEdBQUcsQ0FBQywyQkFBMkIsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDeEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyx1QkFBdUIsRUFBRSxrQkFBVSxDQUFDLENBQUM7QUFDaEQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxzQ0FBc0MsRUFBRSxpQ0FBeUIsQ0FBQyxDQUFDO0FBQzlFLE1BQU0sQ0FBQyxHQUFHLENBQUMseUJBQXlCLEVBQUUsb0JBQVksQ0FBQyxDQUFDO0FBQ3BELE1BQU0sQ0FBQyxHQUFHLENBQUMsMEJBQTBCLEVBQUUscUJBQWEsQ0FBQyxDQUFDO0FBRXRELE1BQU0sQ0FBQyxLQUFLLENBQUMsZ0JBQWdCLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEVBQUU7SUFDdkQsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHLEdBQWlDLE1BQU0sSUFBQSxtQ0FBd0IsRUFBQyxHQUFHLENBQUMsTUFBTSxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQ2xHLElBQUksQ0FBQyxHQUFHO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx5REFBeUQsQ0FBQyxDQUFDO2FBQ2hGLENBQUM7WUFDTCxJQUFJLE9BQU8sR0FBYSxHQUFHLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ3JELElBQUksUUFBUSxHQUFhLEdBQUcsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDdkQsSUFBSSxRQUFRLEdBQWEsR0FBRyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUN2RCxHQUFHLENBQUMsWUFBWSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLFVBQVUsRUFBRSxRQUFRLEVBQUUsQ0FBQztZQUM5RixJQUFJLEVBQUUsQ0FBQztRQUNSLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsdUVBQXVFLEVBQUUsQ0FBQyxDQUFDO0lBQ3RILENBQUM7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILGtCQUFlLE1BQU0sQ0FBQyJ9