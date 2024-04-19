"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleOauth2 = exports.handleVendorOAuth = void 0;
const srvc_vendorAuthToken_1 = require("../../data/services/srvc-vendorAuthToken");
const axios_1 = __importDefault(require("axios"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
async function handleVendorOAuth(vendor, type, authCode) {
    try {
        if (!vendor || !vendor.VendorAuthToken) {
            serverLogger_1.serverLogger.error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
            throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
        }
        let vendorAuthToken = await (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenRead)({
            where: { vendorId: vendor.id },
            select: {
                id: true,
                clientId: true,
                clientSecret: true,
                expiresOn: true,
                refreshToken: true,
                tokenType: true,
                requestAccessBodyFormat: true,
            },
        });
        if (vendorAuthToken && vendorAuthToken?.clientId && vendorAuthToken.clientSecret && vendorAuthToken.clientId && vendorAuthToken.tokenUrl) {
            if (type === "OAUTH2") {
                return await handleOauth2(vendorAuthToken, authCode);
            }
            else if (type === "Credentials") {
                return null;
            }
            else {
                serverLogger_1.serverLogger.error("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS");
                throw new Error("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS");
            }
        }
        else {
            serverLogger_1.serverLogger.error("Error: No authorization code provided.");
            throw new Error("Error: No authorization code provided.");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
}
exports.handleVendorOAuth = handleVendorOAuth;
async function handleOauth2(vendorAuthToken, authorizationCode) {
    try {
        let expirationTime = vendorAuthToken.expiresOn ? vendorAuthToken.expiresOn.getTime() : null;
        let isExpired = checkTokenExpiration(expirationTime, vendorAuthToken);
        if (isExpired && vendorAuthToken.refreshToken) {
            return await handleRefreshToken(vendorAuthToken);
        }
        else if (!isExpired && authorizationCode) {
            return await handleAuthorizationCode(authorizationCode, vendorAuthToken);
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
            throw new Error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
}
exports.handleOauth2 = handleOauth2;
function checkTokenExpiration(expirationTime, vendorAuthToken) {
    if (expirationTime && Date.now() >= expirationTime)
        return false;
    else
        return true;
}
async function handleAuthorizationCode(authorizationCode, vendorAuthToken) {
    let today = new Date();
    if (!authorizationCode || !vendorAuthToken) {
        serverLogger_1.serverLogger.error("Invalid Autorization Request, could not handle Oauth");
        throw new Error("Invalid Autorization Request, could not handle Oauth");
    }
    if (!vendorAuthToken.tokenUrl) {
        serverLogger_1.serverLogger.error("Vendor does not have a Token URL, to request access token.");
        throw new Error("Vendor does not have a Token URL, to request access token.");
    }
    let requestBody = {
        grant_type: "authorization_code",
        code: authorizationCode,
        redirect_uri: process.env.FUELSERVERURL,
        client_id: vendorAuthToken?.clientId,
        client_secret: vendorAuthToken?.clientSecret,
    };
    let respBody = await axios_1.default.post(vendorAuthToken.tokenUrl, requestBody, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });
    if (respBody.status === 200) {
        let expiryDate = today.getTime() + respBody.data["expires_in"] * 1000;
        let tokenVerification = {
            accessToken: respBody.data["access_token"],
            tokenType: respBody.data["token_type"],
            expiresOn: new Date(today.getTime() + respBody.data["expires_in"] * 1000),
            refreshToken: respBody.data["refresh_token"],
        };
        return await (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenUpdate)({ where: { id: vendorAuthToken.id }, data: { ...tokenVerification } });
    }
    else {
        throw respBody;
    }
}
async function handleRefreshToken(vendorAuthToken) {
    let today = new Date();
    if (!vendorAuthToken || !vendorAuthToken.tokenUrl) {
        serverLogger_1.serverLogger.error("Invalid Refresh Auth Request, could not handle Oauth.");
        throw new Error("Invalid Refresh Auth Request, could not handle Oauth.");
    }
    let requestBody = {
        grant_type: "refresh_token",
        refresh_token: vendorAuthToken.refreshToken,
        client_id: vendorAuthToken.clientId,
        client_secret: vendorAuthToken.clientSecret,
    };
    let respBody = await axios_1.default.post(vendorAuthToken.tokenUrl, requestBody, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });
    if (respBody.status === 200 && respBody.data.refresh_token) {
        if (!respBody.data["expires_in"]) {
            serverLogger_1.serverLogger.error("Invalid Response, no Expiration Time set");
            throw new Error("Invalid Response, no Expiration Time set");
        }
        let expiryDate = today.getTime() + respBody.data["expires_in"] * 1000;
        let tokenVerification = {
            accessToken: respBody.data["access_token"],
            tokenType: respBody.data["token_type"],
            expiresOn: new Date(today.getTime() + respBody.data["expires_in"] * 1000),
            refreshToken: respBody.data["refresh_token"],
        };
        return await (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenUpdate)({ where: { id: vendorAuthToken.id }, data: { ...tokenVerification } });
    }
    else {
        throw respBody;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC12ZW5kb3JBdXRoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtdmVuZG9yQXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSxtRkFBK0k7QUFHL0ksa0RBQTBCO0FBQzFCLHVFQUFvRTtBQUc3RCxLQUFLLFVBQVUsaUJBQWlCLENBQ3RDLE1BQThCLEVBQzlCLElBQWMsRUFDZCxRQUE0RTtJQUU1RSxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsTUFBTSxJQUFJLENBQUMsTUFBTSxDQUFDLGVBQWUsRUFBRSxDQUFDO1lBQ3hDLDJCQUFZLENBQUMsS0FBSyxDQUFDLGdIQUFnSCxDQUFDLENBQUM7WUFDckksTUFBTSxJQUFJLEtBQUssQ0FBQyxnSEFBZ0gsQ0FBQyxDQUFDO1FBQ25JLENBQUM7UUFDRCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOENBQXVCLEVBQUM7WUFDbkQsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDOUIsTUFBTSxFQUFFO2dCQUNQLEVBQUUsRUFBRSxJQUFJO2dCQUNSLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFlBQVksRUFBRSxJQUFJO2dCQUNsQixTQUFTLEVBQUUsSUFBSTtnQkFDZixZQUFZLEVBQUUsSUFBSTtnQkFDbEIsU0FBUyxFQUFFLElBQUk7Z0JBQ2YsdUJBQXVCLEVBQUUsSUFBSTthQUM3QjtTQUNELENBQUMsQ0FBQztRQUNILElBQUksZUFBZSxJQUFJLGVBQWUsRUFBRSxRQUFRLElBQUksZUFBZSxDQUFDLFlBQVksSUFBSSxlQUFlLENBQUMsUUFBUSxJQUFJLGVBQWUsQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUMxSSxJQUFJLElBQUksS0FBSyxRQUFRLEVBQUUsQ0FBQztnQkFDdkIsT0FBTyxNQUFNLFlBQVksQ0FBQyxlQUFlLEVBQUUsUUFBUSxDQUFDLENBQUM7WUFDdEQsQ0FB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