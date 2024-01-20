import QueryString, { ParsedQs } from "qs";
import { srvcVendorAuthTokenRead, srvcVendorAuthTokenReadByIdType, srvcVendorAuthTokenUpdate } from "../../data/services/srvc-vendorAuthToken";

import { Request } from "express";
import { VendorAuthToken } from "../../data/prisma/generated/postgresClient";
import axios from "axios";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcVendorReadByIdType } from "../../data/services";

export async function handleVendorOAuth(
	vendor: srvcVendorReadByIdType,
	type: "OAUTH2" | "CREDENTIALS",
	authCode?: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined
) {
	try {
		if (!vendor || !vendor.VendorAuthToken)
			throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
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
			},
		});
		if (vendorAuthToken && vendorAuthToken?.clientId && vendorAuthToken.clientSecret && vendorAuthToken.clientId && vendorAuthToken.tokenUrl) {
			if (type === "OAUTH2") {
				return await handleOauth2(vendorAuthToken, authCode);
			}
			else if(type === "CREDENTIALS") {
				return null
			}
			else {
				throw new Error("Invalid Auth Type, Available Auth Types include: OAUTH2 | CREDENTIALS")
			}
		} else {
			throw new Error("Error: No authorization code provided.");
		}
	} catch (err) {
		throw err;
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
		} else if (!isExpired && authorizationCode) {
			return await handleAuthorizationCode(authorizationCode, vendorAuthToken);
		} else {
			throw new Error("Invalid Oauth Request, Vendor Auth Token may not be setup properly. Contact admin.");
		}
	} catch (err) {
		throw err;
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
	if (!authorizationCode || !vendorAuthToken) throw new Error("Invalid Autorization Request, could not handle Oauth");
	if (!vendorAuthToken.tokenUrl) throw new Error("Vendor does not have a Token URL, to request access token.");
	let requestBody = {
		grant_type: "authorization_code",
		code: authorizationCode,
		redirect_uri: process.env.FUELSERVERURL,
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
	if (!vendorAuthToken || !vendorAuthToken.tokenUrl) throw new Error("Invalid Refresh Auth Request, could not handle Oauth.");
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
		if (!respBody.data["expires_in"]) throw new Error("Invalid Response, no Expiration Time set");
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
