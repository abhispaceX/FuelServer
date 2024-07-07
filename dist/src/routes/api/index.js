"use strict";
/**
 * This file contains routes related to API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const services_1 = require("../../core/services");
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
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
const router = express_1.default.Router();
router.use("/:clusterId/protected", protected_1.default);
router.use("/:clusterId/firmware", rtr_firmware_1.default);
router.use("/:clusterId/action", rtr_action_1.default);
router.use("/:clusterId/parameter", rtr_parameter_1.default);
router.use("/:clusterId/itemType", rtr_itemType_1.default);
router.use("/:clusterId/item", rtr_item_1.default);
router.use("/:clusterId/communicationPolicy", rtr_communicationPolicy_1.default);
router.use("/:clusterId/device", rtr_device_1.default);
router.use("/:clusterId/gateway", rtr_gateway_1.default);
router.use("/:clusterId/actionTemplate", rtr_actionTemplate_1.default);
router.param("clusterId", async (req, res, next) => {
    try {
        let cluster = await (0, services_1.srvcClusterReadById)(req.params.clusterId);
        if (!cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Check your url parameters.");
        else {
            let vendors = cluster.Vendors.map((e) => e.id);
            let accounts = cluster.Accounts.map((e) => e.id);
            let projects = cluster.Projects.map((e) => e.id);
            req.cluster = { ...cluster, VendorIds: vendors, AccountIds: accounts, ProjectIds: projects };
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUE7O0dBRUc7Ozs7O0FBRUgsc0RBQThCO0FBQzlCLGtEQUFvRjtBQUVwRiw4REFBd0M7QUFDeEMsd0ZBQWtFO0FBQ2xFLDhEQUF3QztBQUN4QyxrRUFBNEM7QUFDNUMsZ0VBQTBDO0FBQzFDLDBEQUFvQztBQUNwQyxrRUFBNEM7QUFDNUMsb0VBQThDO0FBQzlDLDhFQUF3RDtBQUN4RCw0REFBMEM7QUFDMUMsdUVBQWdGO0FBRWhGLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyx1QkFBdUIsRUFBRSxtQkFBZSxDQUFDLENBQUM7QUFDckQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDbkQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxvQkFBb0IsRUFBRSxvQkFBWSxDQUFDLENBQUM7QUFDL0MsTUFBTSxDQUFDLEdBQUcsQ0FBQyx1QkFBdUIsRUFBRSx1QkFBZSxDQUFDLENBQUM7QUFDckQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsRUFBRSxzQkFBYyxDQUFDLENBQUM7QUFDbkQsTUFBTSxDQUFDLEdBQUcsQ0FBQyxrQkFBa0IsRUFBRSxrQkFBVSxDQUFDLENBQUM7QUFDM0MsTUFBTSxDQUFDLEdBQUcsQ0FBQyxpQ0FBaUMsRUFBRSxpQ0FBeUIsQ0FBQyxDQUFDO0FBQ3pFLE1BQU0sQ0FBQyxHQUFHLENBQUMsb0JBQW9CLEVBQUUsb0JBQVksQ0FBQyxDQUFDO0FBQy9DLE1BQU0sQ0FBQyxHQUFHLENBQUMscUJBQXFCLEVBQUUscUJBQWEsQ0FBQyxDQUFDO0FBQ2pELE1BQU0sQ0FBQyxHQUFHLENBQUMsNEJBQTRCLEVBQUUsNEJBQW9CLENBQUMsQ0FBQztBQUUvRCxNQUFNLENBQUMsS0FBSyxDQUFDLFdBQVcsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUNsRCxJQUFJLENBQUM7UUFDSixJQUFJLE9BQU8sR0FBNEIsTUFBTSxJQUFBLDhCQUFtQixFQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsU0FBUyxDQUFDLENBQUM7UUFDdkYsSUFBSSxDQUFDLE9BQU87WUFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxvREFBb0QsQ0FBQyxDQUFDO2FBQ3JGLENBQUM7WUFDTCxJQUFJLE9BQU8sR0FBYSxPQUFPLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ3pELElBQUksUUFBUSxHQUFhLE9BQU8sQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDM0QsSUFBSSxRQUFRLEdBQWEsT0FBTyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUMzRCxHQUFHLENBQUMsT0FBTyxHQUFHLEVBQUUsR0FBRyxPQUFPLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLFVBQVUsRUFBRSxRQUFRLEVBQUUsQ0FBQztZQUM3RixJQUFJLEVBQUUsQ0FBQztRQUNSLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQTtJQUNWLENBQUM7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILGtCQUFlLE1BQU0sQ0FBQyJ9