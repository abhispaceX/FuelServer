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
                tokenUrl: true,
                redirectUri: true,
                accessToken: true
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
        else if (authorizationCode) {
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
        redirect_uri: vendorAuthToken.redirectUri,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC12ZW5kb3JBdXRoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtdmVuZG9yQXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSxtRkFBOEc7QUFFOUcsa0RBQTBCO0FBQzFCLHVFQUFvRTtBQUc3RCxLQUFLLFVBQVUsaUJBQWlCLENBQ3RDLE1BQThCLEVBQzlCLElBQWMsRUFDZCxRQUE0RTtJQUU1RSxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsTUFBTSxJQUFJLENBQUMsTUFBTSxDQUFDLGVBQWUsRUFBRSxDQUFDO1lBQ3hDLDJCQUFZLENBQUMsS0FBSyxDQUFDLGdIQUFnSCxDQUFDLENBQUM7WUFDckksTUFBTSxJQUFJLEtBQUssQ0FBQyxnSEFBZ0gsQ0FBQyxDQUFDO1FBQ25JLENBQUM7UUFDRCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOENBQXVCLEVBQUM7WUFDbkQsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDOUIsTUFBTSxFQUFFO2dCQUNQLEVBQUUsRUFBRSxJQUFJO2dCQUNSLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFlBQVksRUFBRSxJQUFJO2dCQUNsQixTQUFTLEVBQUUsSUFBSTtnQkFDZixZQUFZLEVBQUUsSUFBSTtnQkFDbEIsU0FBUyxFQUFFLElBQUk7Z0JBQ2YsdUJBQXVCLEVBQUUsSUFBSTtnQkFDN0IsUUFBUSxFQUFFLElBQUk7Z0JBQ2QsV0FBVyxFQUFFLElBQUk7Z0JBQ2pCLFdBQVcsRUFBRSxJQUFJO2FBQ2pCO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxlQUFlLElBQUksZUFBZSxFQUFFLFFBQVEsSUFBSSxlQUFlLENBQUMsWUFBWSxJQUFJLGVBQWUsQ0FBQyxRQUFRLElBQUksZUFBZSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQzFJLElBQUksSUFBSSxLQUFLLFFBQVEsRUFBRSxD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