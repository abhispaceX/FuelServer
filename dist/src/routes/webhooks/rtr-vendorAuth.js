"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const axios_1 = __importDefault(require("axios"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_vendorAuthToken_1 = require("../../data/services/srvc-vendorAuthToken");
const services_1 = require("../../data/services");
const router = express_1.default.Router();
router.get("/fetch/token/:vendorId", async (req, res, next) => {
    try {
        if (!req.vendor)
            throw new Error("Error: Invalid URL. Invalid Vendor Id Provided");
        if (!req.vendor.VendorAuthToken)
            throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
        let vendorAuthToken = await (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenRead)({
            where: { vendorId: req.vendor.id },
            select: { clientId: true, clientSecret: true, expiresOn: true, refreshToken: true, tokenType: true, requestAccessBodyFormat: true },
        });
        const authorizationCode = req.query.code;
        if (authorizationCode && vendorAuthToken?.clientId && vendorAuthToken.clientSecret && vendorAuthToken.clientId) {
            const requestBody = {
                grant_type: "authorization_code",
                code: authorizationCode,
                redirect_uri: process.env.FUELSERVERURL,
                client_id: vendorAuthToken?.clientId,
                client_secret: vendorAuthToken?.clientSecret,
            };
            let authBody = await axios_1.default.post("https://partner.feturtles.com/oauth/token", requestBody, {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            });
            serverLogger_1.serverLogger.info(`Received Authorization Code: ${authorizationCode}`);
        }
        else {
            throw new Error("Error: No authorization code provided.");
        }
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLXZlbmRvckF1dGguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL3J0ci12ZW5kb3JBdXRoLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEsc0RBQW1FO0FBRW5FLGtEQUEwQjtBQUMxQix1RUFBb0U7QUFDcEUsbUZBQW1GO0FBQ25GLGtEQUF5RDtBQUV6RCxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDLE1BQU0sQ0FBQyxHQUFHLENBQUMsd0JBQXdCLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEVBQUU7SUFDN0QsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxNQUFNO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxnREFBZ0QsQ0FBQyxDQUFDO1FBQ25GLElBQUksQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDLGVBQWU7WUFDOUIsTUFBTSxJQUFJLEtBQUssQ0FBQyxnSEFBZ0gsQ0FBQyxDQUFDO1FBQ25JLElBQUksZUFBZSxHQUFHLE1BQU0sSUFBQSw4Q0FBdUIsRUFBQztZQUNuRCxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsR0FBRyxDQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDbEMsTUFBTSxFQUFFLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxZQUFZLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFLHVCQUF1QixFQUFFLElBQUksRUFBRTtTQUNuSSxDQUFDLENBQUM7UUFDSCxNQUFNLGlCQUFpQixHQUFHLEdBQUcsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1FBQ3pDLElBQUksaUJBQWlCLElBQUksZUFBZSxFQUFFLFFBQVEsSUFBSSxlQUFlLENBQUMsWUFBWSxJQUFJLGVBQWUsQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUNoSCxNQUFNLFdBQVcsR0FBRztnQkFDbkIsVUFBVSxFQUFFLG9CQUFvQjtnQkFDaEMsSUFBSSxFQUFFLGlCQUFpQjtnQkFDdkIsWUFBWSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYTtnQkFDdkMsU0FBUyxFQUFFLGVBQWUsRUFBRSxRQUFRO2dCQUNwQyxhQUFhLEVBQUUsZUFBZSxFQUFFLFlBQVk7YUFDNUMsQ0FBQztZQUNGLElBQUksUUFBUSxHQUFHLE1BQU0sZUFBSyxDQUFDLElBQUksQ0FBQywyQ0FBMkMsRUFBRSxXQUFXLEVBQUU7Z0JBQ3pGLE9BQU8sRUFBRTtvQkFDUixjQUFjLEVBQUUsbUNBQW1DO2lCQUNuRDthQUNELENBQUMsQ0FBQztZQUNILDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxpQkFBaUIsRUFBRSxDQUFDLENBQUM7UUFDeEUsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksS0FBSyxDQUFDLHdDQUF3QyxDQUFDLENBQUM7UUFDM0QsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQVEsRUFBRSxDQUFDO1FBQ25CLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE9BQU8sRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDO0lBQ2hHLENBQUM7QUFDRixDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxFQUFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNsRixJQUFJLENBQUM7UUFDSixJQUFJLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUMzRCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsaUVBQWlFLENBQUMsQ0FBQzthQUMzRixDQUFDO1lBQ0wsR0FBRyxDQUFDLE1BQU0sR0FBRyxNQUFNLENBQUM7WUFDcEIsSUFBSSxFQUFFLENBQUM7UUFDUixDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUN4QixHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsT0FBTyxFQUFFLGlFQUFpRSxFQUFFLENBQUMsQ0FBQztJQUNoSCxDQUFDO0FBQ0YsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxNQUFNLENBQUMifQ==