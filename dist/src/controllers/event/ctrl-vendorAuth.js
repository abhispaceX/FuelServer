"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleOauth2 = exports.handleVendorOAuth = void 0;
const srvc_vendorAuthToken_1 = require("../../data/services/srvc-vendorAuthToken");
const axios_1 = __importDefault(require("axios"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
async function handleVendorOAuth(vendor, type, authCode) {
    try {
        if (!vendor || !vendor.VendorAuthToken) {
            throw new errorHandler_1.ServerError("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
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
            serverLogger_1.serverLogger.info("Vendor Oauth Flow Started: Successfully Read Vendor by " + vendor.id, {
                documentId: vendor.id,
                documentName: vendor.name,
                documentType: 'VENDOR',
                operation: "UPDATE",
                context: { organizationId: vendor.organizationId, type: vendor.industry },
            });
            if (type === "OAUTH2") {
                return await handleOauth2(vendorAuthToken, authCode);
            }
            else if (type === "Credentials") {
                return null;
            }
            else {
                throw new errorHandler_1.ServerError("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS", errorHandler_1.ErrorCodes.BAD_REQUEST);
            }
        }
        else {
            throw new errorHandler_1.ServerError("No authorization code provided for Oauth Flow.", errorHandler_1.ErrorCodes.BAD_REQUEST);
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
            serverLogger_1.serverLogger.info(`Vendor Oauth Flow: Processing Refresh Token ${vendorAuthToken.refreshToken}`);
            return await handleRefreshToken(vendorAuthToken);
        }
        else if (authorizationCode) {
            serverLogger_1.serverLogger.info(`Vendor Oauth Flow: Processing Auth Code ${authorizationCode}`);
            return await handleAuthorizationCode(authorizationCode, vendorAuthToken);
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
            throw new errorHandler_1.ServerError("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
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
    try {
        let today = new Date();
        if (!authorizationCode || !vendorAuthToken) {
            serverLogger_1.serverLogger.error("Invalid Autorization Request, could not handle Oauth");
            throw new errorHandler_1.ServerError("Invalid Autorization Request, could not handle Oauth");
        }
        if (!vendorAuthToken.tokenUrl) {
            serverLogger_1.serverLogger.error("Vendor does not have a Token URL, to request access token.");
            throw new errorHandler_1.ServerError("Vendor does not have a Token URL, to request access token.");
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
            throw new errorHandler_1.ServerError(respBody.statusText, errorHandler_1.ErrorCodes.THIRD_PARTY_API_ERROR);
        }
    }
    catch (err) {
        throw err;
    }
}
async function handleRefreshToken(vendorAuthToken) {
    try {
        let today = new Date();
        if (!vendorAuthToken || !vendorAuthToken.tokenUrl) {
            serverLogger_1.serverLogger.error("Invalid Refresh Auth Request, could not handle Oauth.");
            throw new errorHandler_1.ServerError("Invalid Refresh Auth Request, could not handle Oauth.");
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
                throw new errorHandler_1.ServerError("Invalid Response, no Expiration Time set");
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
            throw new errorHandler_1.ServerError(respBody.statusText, errorHandler_1.ErrorCodes.THIRD_PARTY_API_ERROR);
        }
    }
    catch (err) {
        throw err;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC12ZW5kb3JBdXRoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2V2ZW50L2N0cmwtdmVuZG9yQXV0aC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSxtRkFBOEc7QUFFOUcsa0RBQTBCO0FBQzFCLHVFQUFvRTtBQUVwRSx1RUFBNEY7QUFFckYsS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxNQUE4QixFQUM5QixJQUFjLEVBQ2QsUUFBNEU7SUFFNUUsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDLE1BQU0sQ0FBQyxlQUFlLEVBQUUsQ0FBQztZQUN4QyxNQUFNLElBQUksMEJBQVcsQ0FBQyxnSEFBZ0gsRUFBRSx5QkFBVSxDQUFDLHFCQUFxQixDQUFDLENBQUM7UUFDM0ssQ0FBQztRQUNELElBQUksZUFBZSxHQUFHLE1BQU0sSUFBQSw4Q0FBdUIsRUFBQztZQUNuRCxLQUFLLEVBQUUsRUFBRSxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRTtZQUM5QixNQUFNLEVBQUU7Z0JBQ1AsRUFBRSxFQUFFLElBQUk7Z0JBQ1IsUUFBUSxFQUFFLElBQUk7Z0JBQ2QsWUFBWSxFQUFFLElBQUk7Z0JBQ2xCLFNBQVMsRUFBRSxJQUFJO2dCQUNmLFlBQVksRUFBRSxJQUFJO2dCQUNsQixTQUFTLEVBQUUsSUFBSTtnQkFDZix1QkFBdUIsRUFBRSxJQUFJO2dCQUM3QixRQUFRLEVBQUUsSUFBSTtnQkFDZCxXQUFXLEVBQUUsSUFBSTtnQkFDakIsV0FBVyxFQUFFLElBQUk7YUFDakI7U0FDRCxDQUFDLENBQUM7UUFDSCxJQUFJLGVBQWUsSUFBSSxlQUFlLEVBQUUsUUFBUSxJQUFJLGVBQWUsQ0FBQyxZQUFZLElBQUksZUFBZSxDQUFDLFFBQVEsSUFBSSxlQUFlLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDMUksMkJBQVksQ0FBQyxJQUFJLENBQUMseURBQXlELEdBQUcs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