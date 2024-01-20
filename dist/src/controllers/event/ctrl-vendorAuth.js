"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleOauth2 = exports.handleVendorOAuth = void 0;
const srvc_vendorAuthToken_1 = require("../../data/services/srvc-vendorAuthToken");
const axios_1 = __importDefault(require("axios"));
async function handleVendorOAuth(vendor, type, authCode) {
    try {
        if (!vendor || !vendor.VendorAuthToken)
            throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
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
            else if (type === "CREDENTIALS") {
                return null;
            }
            else {
                throw new Error("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS");
            }
        }
        else {
            throw new Error("Error: No authorization code provided.");
        }
    }
    catch (err) {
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
            throw new Error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
        }
    }
    catch (err) {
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
    if (!authorizationCode || !vendorAuthToken)
        throw new Error("Invalid Autorization Request, could not handle Oauth");
    if (!vendorAuthToken.tokenUrl)
        throw new Error("Vendor does not have a Token URL, to request access token.");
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
    if (!vendorAuthToken || !vendorAuthToken.tokenUrl)
        throw new Error("Invalid Refresh Auth Request, could not handle Oauth.");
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
        if (!respBody.data["expires_in"])
            throw new Error("Invalid Response, no Expiration Time set");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC12ZW5kb3JBdXRoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtdmVuZG9yQXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFDQSxtRkFBK0k7QUFJL0ksa0RBQTBCO0FBSW5CLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsTUFBOEIsRUFDOUIsSUFBOEIsRUFDOUIsUUFBNEU7SUFFNUUsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDLE1BQU0sQ0FBQyxlQUFlO1lBQ3JDLE1BQU0sSUFBSSxLQUFLLENBQUMsZ0hBQWdILENBQUMsQ0FBQztRQUNuSSxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOENBQXVCLEVBQUM7WUFDbkQsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDOUIsTUFBTSxFQUFFO2dCQUNQLEVBQUUsRUFBRSxJQUFJO2dCQUNSLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFlBQVksRUFBRSxJQUFJO2dCQUNsQixTQUFTLEVBQUUsSUFBSTtnQkFDZixZQUFZLEVBQUUsSUFBSTtnQkFDbEIsU0FBUyxFQUFFLElBQUk7Z0JBQ2YsdUJBQXVCLEVBQUUsSUFBSTthQUM3QjtTQUNELENBQUMsQ0FBQztRQUNILElBQUksZUFBZSxJQUFJLGVBQWUsRUFBRSxRQUFRLElBQUksZUFBZSxDQUFDLFlBQVksSUFBSSxlQUFlLENBQUMsUUFBUSxJQUFJLGVBQWUsQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUMxSSxJQUFJLElBQUksS0FBSyxRQUFRLEVBQUUsQ0FBQztnQkFDdkIsT0FBTyxNQUFNLFlBQVksQ0FBQyxlQUFlLEVBQUUsUUFBUSxDQUFDLENBQUM7WUFDdEQsQ0FBQztpQkFDSSxJQUFHLElBQUksS0FBSyxhQUFhLEVBQUUsQ0FBQztnQkFDaEMsT0FBTyxJQUFJLENBQUE7WUFDWixDQUFDO2lCQUNJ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