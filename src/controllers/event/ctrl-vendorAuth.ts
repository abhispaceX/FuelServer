import { AuthType, VendorAuthToken } from "../../data/prisma/generated/postgresClient";
import QueryString, { ParsedQs } from "qs";
import { srvcVendorAuthTokenRead, srvcVendorAuthTokenUpdate } from "../../data/services/srvc-vendorAuthToken";

import axios from "axios";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcVendorReadByIdType } from "../../data/services";
import { ServerError, handleError } from "../../middleware/errors/errorHandler";

export async function handleVendorOAuth(
	vendor: srvcVendorReadByIdType,
	type: AuthType,
	authCode?: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined
) {
	try {
		if (!vendor || !vendor.VendorAuthToken) {
			serverLogger.error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
			throw new ServerError("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
		}
		let vendorAuthToken = await srvcVendorAuthTokenRead({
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
			} else if (type === "Credentials") {
				return null;
			} else {
				serverLogger.error("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS");
				throw new ServerError("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS");
			}
		} else {
			serverLogger.error("Error: No authorization code provided.");
			throw new ServerError("Error: No authorization code provided.");
		}
	} catch (err) {
		handleError({err, shouldThrow: true})
		//! Unreachable - Required because typescript is dumb.
		throw err
	}
}

export async function handleOauth2(
	vendorAuthToken: VendorAuthToken,
	authorizationCode?: ParsedQs[string] | QueryString.ParsedQs | string[] | QueryString.ParsedQs[] | undefined
) {
	try {
		let expirationTime = vendorAuthToken.expiresOn ? vendorAuthToken.expiresOn.getTime() : null;
		let isExpired = checkTokenExpiration(expirationTime, vendorAuthToken);
		if (isExpired && vendorAuthToken.refreshToken) {
			return await handleRefreshToken(vendorAuthToken);
		} else if (authorizationCode) {
			return await handleAuthorizationCode(authorizationCode, vendorAuthToken);
		} else {
			serverLogger.error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
			throw new ServerError("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
		}
	} catch (err) {
		handleError({err, shouldThrow: true})
		//! Unreachable - Required because typescript is dumb.
		throw err
	}
}

function checkTokenExpiration(expirationTime: number | null, vendorAuthToken: VendorAuthToken) {
	if (expirationTime && Date.now() >= expirationTime) return false;
	else return true;
}

async function handleAuthorizationCode(
	authorizationCode: ParsedQs[string] | QueryString.ParsedQs | string[] | QueryString.ParsedQs[] | undefined,
	vendorAuthToken: VendorAuthToken | null
) {
	let today: Date = new Date();
	if (!authorizationCode || !vendorAuthToken) {
		serverLogger.error("Invalid Autorization Request, could not handle Oauth");
		throw new ServerError("Invalid Autorization Request, could not handle Oauth");
	}
	if (!vendorAuthToken.tokenUrl) {
		serverLogger.error("Vendor does not have a Token URL, to request access token.");
		throw new ServerError("Vendor does not have a Token URL, to request access token.");
	}
	let requestBody = {
		grant_type: "authorization_code",
		code: authorizationCode,
		redirect_uri: vendorAuthToken.redirectUri,
		client_id: vendorAuthToken?.clientId,
		client_secret: vendorAuthToken?.clientSecret,
	};
	let respBody = await axios.post(vendorAuthToken.tokenUrl, requestBody, {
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
		return await srvcVendorAuthTokenUpdate({ where: { id: vendorAuthToken.id }, data: { ...tokenVerification } });
	} else {
		throw respBody;
	}
}

async function handleRefreshToken(vendorAuthToken: VendorAuthToken) {
	let today: Date = new Date();
	if (!vendorAuthToken || !vendorAuthToken.tokenUrl) {
		serverLogger.error("Invalid Refresh Auth Request, could not handle Oauth.");
		throw new ServerError("Invalid Refresh Auth Request, could not handle Oauth.");
	}
	let requestBody = {
		grant_type: "refresh_token",
		refresh_token: vendorAuthToken.refreshToken,
		client_id: vendorAuthToken.clientId,
		client_secret: vendorAuthToken.clientSecret,
	};
	let respBody = await axios.post(vendorAuthToken.tokenUrl, requestBody, {
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
		},
	});
	if (respBody.status === 200 && respBody.data.refresh_token) {
		if (!respBody.data["expires_in"]) {
			serverLogger.error("Invalid Response, no Expiration Time set");
			throw new ServerError("Invalid Response, no Expiration Time set");
		}
		let expiryDate = today.getTime() + respBody.data["expires_in"] * 1000;
		let tokenVerification = {
			accessToken: respBody.data["access_token"],
			tokenType: respBody.data["token_type"],
			expiresOn: new Date(today.getTime() + respBody.data["expires_in"] * 1000),
			refreshToken: respBody.data["refresh_token"],
		};
		return await srvcVendorAuthTokenUpdate({ where: { id: vendorAuthToken.id }, data: { ...tokenVerification } });
	} else {
		throw respBody;
	}
}
