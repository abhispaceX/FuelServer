"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
const router = express_1.default.Router();
router.get("/fetch/token/:vendorId", async (req, res, next) => {
    try {
        if (!req.vendor)
            throw new Error("Error: Invalid URL. Invalid Vendor Id Provided");
        // if (!req.vendor.VendorAuthToken)
        // 	throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
        // const authorizationCode = req.query.code;
        // let authBody = await axios.post("https://partner.feturtles.com/oauth/token", requestBody, {
        // 	headers: {
        // 		"Content-Type": "application/x-www-form-urlencoded",
        // 	},
        // });
        // if (authorizationCode) {
        // 	serverLogger.info(`Received Authorization Code: ${authorizationCode}`);
        // } else {
        // 	throw new Error("Error: No authorization code provided.");
        // }
    }
    catch (err) {
        res.status(400).json({ data: null, err: err, message: err.message ? err.message : undefined });
    }
});
router.param("vendorId", async (req, res, next) => {
    try {
        let vendor = await (0, services_1.srvcVendorReadById)(req.params.vendorId);
        if (!vendor)
            throw new Error("Could not find the specified Vendor. Check your url parameters.");
        else {
            req.vendor = vendor;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLXZlbmRvckF1dGguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL3J0ci12ZW5kb3JBdXRoLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEsc0RBQW1FO0FBR25FLHVFQUFvRTtBQUNwRSxrREFBeUQ7QUFFekQsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQyxNQUFNLENBQUMsR0FBRyxDQUFDLHdCQUF3QixFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFO0lBQzdELElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxHQUFHLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsZ0RBQWdELENBQUMsQ0FBQztRQUNuRixtQ0FBbUM7UUFDbkMsc0lBQXNJO1FBQ3RJLDRDQUE0QztRQUM1Qyw4RkFBOEY7UUFDOUYsY0FBYztRQUNkLHlEQUF5RDtRQUN6RCxNQUFNO1FBQ04sTUFBTTtRQUNOLDJCQUEyQjtRQUMzQiwyRUFBMkU7UUFDM0UsV0FBVztRQUNYLDhEQUE4RDtRQUM5RCxJQUFJO0lBQ0wsQ0FBQztJQUFDLE9BQU8sR0FBUSxFQUFFLENBQUM7UUFDbkIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsT0FBTyxFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUM7SUFDaEcsQ0FBQztBQUNGLENBQUMsQ0FBQyxDQUFDO0FBRUgsTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ2xGLElBQUksQ0FBQztRQUNKLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxHQUFHLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQzNELElBQUksQ0FBQyxNQUFNO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxpRUFBaUUsQ0FBQyxDQUFDO2FBQzNGLENBQUM7WUFDTCxHQUFHLENBQUMsTUFBTSxHQUFHLE1BQU0sQ0FBQztZQUNwQixJQUFJLEVBQUUsQ0FBQztRQUNSLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsaUVBQWlFLEVBQUUsQ0FBQyxDQUFDO0lBQ2hILENBQUM7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILGtCQUFlLE1BQU0sQ0FBQyJ9