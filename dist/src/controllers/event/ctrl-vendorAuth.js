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
            else if (type === "Credentials") {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC12ZW5kb3JBdXRoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtdmVuZG9yQXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSxtRkFBK0k7QUFHL0ksa0RBQTBCO0FBSW5CLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsTUFBOEIsRUFDOUIsSUFBYyxFQUNkLFFBQTRFO0lBRTVFLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxNQUFNLElBQUksQ0FBQyxNQUFNLENBQUMsZUFBZTtZQUNyQyxNQUFNLElBQUksS0FBSyxDQUFDLGdIQUFnSCxDQUFDLENBQUM7UUFDbkksSUFBSSxlQUFlLEdBQUcsTUFBTSxJQUFBLDhDQUF1QixFQUFDO1lBQ25ELEtBQUssRUFBRSxFQUFFLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFO1lBQzlCLE1BQU0sRUFBRTtnQkFDUCxFQUFFLEVBQUUsSUFBSTtnQkFDUixRQUFRLEVBQUUsSUFBSTtnQkFDZCxZQUFZLEVBQUUsSUFBSTtnQkFDbEIsU0FBUyxFQUFFLElBQUk7Z0JBQ2YsWUFBWSxFQUFFLElBQUk7Z0JBQ2xCLFNBQVMsRUFBRSxJQUFJO2dCQUNmLHVCQUF1QixFQUFFLElBQUk7YUFDN0I7U0FDRCxDQUFDLENBQUM7UUFDSCxJQUFJLGVBQWUsSUFBSSxlQUFlLEVBQUUsUUFBUSxJQUFJLGVBQWUsQ0FBQyxZQUFZLElBQUksZUFBZSxDQUFDLFFBQVEsSUFBSSxlQUFlLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDMUksSUFBSSxJQUFJLEtBQUssUUFBUSxFQUFFLENBQUM7Z0JBQ3ZCLE9BQU8sTUFBTSxZQUFZLENBQUMsZUFBZSxFQUFFLFFBQVEsQ0FBQyxDQUFDO1lBQ3RELENBQUM7aUJBQ0ksSUFBRyxJQUFJLEtBQUssYUFBYSxFQUFFLENBQUM7Z0JBQ2hDLE9BQU8sSUFBSSxDQUFBO1lBQ1osQ0FBQztpQkFDSSxDQUFDO2dCQUNMLE1BQU0sSUFBSSxLQUFLLENBQUMsdUVBQXVFLENBQUMsQ0FBQTtZQUN6RixDQUFDO1FBQ0YsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksS0FBSyxDQUFDLHdDQUF3QyxDQUFDLENBQUM7UUFDM0QsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXBDRCw4Q0FvQ0M7QUFFTSxLQUFLLFVBQVUsWUFBWSxDQUNqQyxlQUFnQyxFQUNoQyxpQkFBMkc7SUFFM0csSUFBSSxDQUFDO1FBQ0osSUFBSSxjQUFjLEdBQUcsZUFBZSxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDLFNBQVMsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1FBQzVGLElBQUksU0FBUyxHQUFHLG9CQUFvQixDQUFDLGNBQWMsRUFBRSxlQUFlLENBQUMsQ0FBQztRQUN0RSxJQUFJLFNBQVMsSUFBSSxlQUFlLENBQUMsWUFBWSxFQUFFLENBQUM7WUFDL0MsT0FBTyxNQUFNLGtCQUFrQixDQUFDLGVBQWUsQ0FBQyxDQUFDO1FBQ2xELENBQUM7YUFBTSxJQUFJLENBQUMsU0FBUyxJQUFJLGlCQUFpQixFQUFFLENBQUM7WUFDNUMsT0FBTyxNQUFNLHVCQUF1QixDQUFDLGlCQUFpQixFQUFFLGVBQWUsQ0FBQyxDQUFDO1FBQzFFLENBQUM7YUFBTSxDQUFDO1lBQ1AsTUFBTSxJQUFJLEtBQUssQ0FBQyxvRkFBb0YsQ0FBQyxDQUFDO1FBQ3ZHLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFqQkQsb0NBaUJDO0FBRUQsU0FBUyxvQkFBb0IsQ0FBQyxjQUE2QixFQUFFLGVBQWdDO0lBQzVGLElBQUksY0FBYyxJQUFJLElBQUksQ0FBQyxHQUFHLEVBQUUsSUFBSSxjQUFjO1FBQUUsT0FBTyxLQUFLLENBQUM7O1FBQzVELE9BQU8sSUFBSSxDQUFDO0FBQ2xCLENBQUM7QUFFRCxLQUFLLFVBQVUsdUJBQXVCLENBQ3JDLGlCQUEwRyxFQUMxRyxlQUF1QztJQUV2QyxJQUFJLEtBQUssR0FBUyxJQUFJLElBQUksRUFBRSxDQUFDO0lBQzdCLElBQUksQ0FBQyxpQkFBaUIsSUFBSSxDQUFDLGVBQWU7UUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHNEQUFzRCxDQUFDLENBQUM7SUFDcEgsSUFBSSxDQUFDLGVBQWUsQ0FBQyxRQUFRO1FBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyw0REFBNEQsQ0FBQyxDQUFDO0lBQzdHLElBQUksV0FBVyxHQUFHO1FBQ2pCLFVBQVUsRUFBRSxvQkFBb0I7UUFDaEMsSUFBSSxFQUFFLGlCQUFpQjtRQUN2QixZQUFZLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhO1FBQ3ZDLFNBQVMsRUFBRSxlQUFlLEVBQUUsUUFBUTtRQUNwQyxhQUFhLEVBQUUsZUFBZSxFQUFFLFlBQVk7S0FDNUMsQ0FBQztJQUNGLElBQUksUUFBUSxHQUFHLE1BQU0sZUFBSyxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsUUFBUSxFQUFFLFdBQVcsRUFBRTtRQUN0RSxPQUFPLEVBQUU7WUFDUixjQUFjLEVBQUUsbUNBQW1DO1NBQ25EO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxRQUFRLENBQUMsTUFBTSxLQUFLLEdBQUcsRUFBRSxDQUFDO1FBQzdCLElBQUksVUFBVSxHQUFHLEtBQUssQ0FBQyxPQUFPLEVBQUUsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxHQUFHLElBQUksQ0FBQztRQUN0RSxJQUFJLGlCQUFpQixHQUFHO1lBQ3ZCLFdBQVcsRUFBRSxRQUFRLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQztZQUMxQyxTQUFTLEVBQUUsUUFBUSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUM7WUFDdEMsU0FBUyxFQUFFLElBQUksSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLEVBQUUsR0FBRyxRQUFRLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxHQUFHLElBQUksQ0FBQztZQUN6RSxZQUFZLEVBQUUsUUFBUSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUM7U0FDNUMsQ0FBQztRQUNGLE9BQU8sTUFBTSxJQUFBLGdEQUF5QixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLGVBQWUsQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxHQUFHLGlCQUFpQixFQUFFLEVBQUUsQ0FBQyxDQUFDO0lBQy9HLENBQUM7U0FBTSxDQUFDO1FBQ1AsTUFBTSxRQUFRLENBQUM7SUFDaEIsQ0FBQztBQUNGLENBQUM7QUFFRCxLQUFLLFVBQVUsa0JBQWtCLENBQUMsZUFBZ0M7SUFDakUsSUFBSSxLQUFLLEdBQVMsSUFBSSxJQUFJLEVBQUUsQ0FBQztJQUM3QixJQUFJLENBQUMsZUFBZSxJQUFJLENBQUMsZUFBZSxDQUFDLFFBQVE7UUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHVEQUF1RCxDQUFDLENBQUM7SUFDNUgsSUFBSSxXQUFXLEdBQUc7UUFDakIsVUFBVSxFQUFFLGVBQWU7UUFDM0IsYUFBYSxFQUFFLGVBQWUsQ0FBQyxZQUFZO1FBQzNDLFNBQVMsRUFBRSxlQUFlLENBQUMsUUFBUTtRQUNuQyxhQUFhLEVBQUUsZUFBZSxDQUFDLFlBQVk7S0FDM0MsQ0FBQztJQUNGLElBQUksUUFBUSxHQUFHLE1BQU0sZUFBSyxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsUUFBUSxFQUFFLFdBQVcsRUFBRTtRQUN0RSxPQUFPLEVBQUU7WUFDUixjQUFjLEVBQUUsbUNBQW1DO1NBQ25EO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxRQUFRLENBQUMsTUFBTSxLQUFLLEdBQUcsSUFBSSxRQUFRLENBQUMsSUFBSSxDQUFDLGFBQWEsRUFBRSxDQUFDO1FBQzVELElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQztZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMENBQTBDLENBQUMsQ0FBQztRQUM5RixJQUFJLFVBQVUsR0FBRyxLQUFLLENBQUMsT0FBTyxFQUFFLEdBQUcsUUFBUSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsR0FBRyxJQUFJLENBQUM7UUFDdEUsSUFBSSxpQkFBaUIsR0FBRztZQUN2QixXQUFXLEVBQUUsUUFBUSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUM7WUFDMUMsU0FBUyxFQUFFLFFBQVEsQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDO1lBQ3RDLFNBQVMsRUFBRSxJQUFJLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxFQUFFLEdBQUcsUUFBUSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsR0FBRyxJQUFJLENBQUM7WUFDekUsWUFBWSxFQUFFLFFBQVEsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDO1NBQzVDLENBQUM7UUFDRixPQUFPLE1BQU0sSUFBQSxnREFBeUIsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxlQUFlLENBQUMsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEVBQUUsR0FBRyxpQkFBaUIsRUFBRSxFQUFFLENBQUMsQ0FBQztJQUMvRyxDQUFDO1NBQU0sQ0FBQztRQUNQLE1BQU0sUUFBUSxDQUFDO0lBQ2hCLENBQUM7QUFDRixDQUFDIn0=