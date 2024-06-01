import { Meta, ValidationChain, validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";

import { extractNestedStrings } from "../../controllers/api/action";

export const objectFieldCheck = (object: any, validFields: any) => {
	let keys = Object.keys(object);
	let validatorArray = keys.map((e: any) => {
		if (validFields.includes(e)) return true;
		else {
			return false;
		}
	});
	if (validatorArray.includes(false)) return false;
	return true;
};

export const isAccountValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.AccoundIds &&
		request.req.organization.AccoundIds.length > 0 &&
		request.req.organization.AccoundIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isVendorValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.VendorIds &&
		request.req.organization.VendorIds.length > 0 &&
		request.req.organization.VendorIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isProjectValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.ProjectIds &&
		request.req.organization.ProjectIds.length > 0 &&
		request.req.organization.ProjectIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isParameterValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.ParameterIds &&
		request.req.organization.ParameterIds.length > 0 &&
		request.req.organization.ParameterIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isItemTypeValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.ItemTypeIds &&
		request.req.organization.ItemTypeIds.length > 0 &&
		request.req.organization.ItemTypeIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isItemValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.ItemIds &&
		request.req.organization.ItemIds.length > 0 &&
		request.req.organization.ItemIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isCommunicationPolicyValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.CommunicationPolicyIds &&
		request.req.organization.CommunicationPolicyIds.length > 0 &&
		request.req.organization.CommunicationPolicyIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isDeviceValid = (val: string, request: Meta) => {
	if (
		request.req.organization &&
		request.req.organization.DeviceIds &&
		request.req.organization.DeviceIds.length > 0 &&
		request.req.organization.DeviceIds.includes(val)
	) {
		return true;
	} else {
		return false;
	}
};

export const isPostgresId = (value: any) => {
	if (typeof value === "object") {
		value = JSON.stringify(value);
	} else if (typeof value !== "string") {
		value = "" + value;
	}
	return value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/g);
};

export const isMongoId = (value: any) => {
	if (typeof value === "object") {
		value = JSON.stringify(value);
	} else if (typeof value !== "string") {
		value = "" + value;
	}
	return value.match(/^[0-9a-fA-F]{24}$/g);
};

export const isValidPayload = (string: string) => {
	try {
		if (string !== null) {
			let matches = extractNestedStrings(string.trim());

			for (let i = 0; i < matches.length; ++i) {
				if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
					let result = i + "";
					for (let j = i + 1; j < matches.length; ++j) {
						while (matches[j].includes(matches[i])) {
							matches[j] = matches[j].replace(matches[i], result);
						}
					}
					while (string.includes(matches[i])) {
						string = string.replace(matches[i], result);
					}
				}
			}
			string = string.replace(/\.\.\./g, "");
			JSON.parse(string);
		}
		return true;
	} catch (err) {
		return false;
	}
};

export const isValidPayloadType = (value: string) => {
	if (value === null || typeof value === "string") {
		return true;
	} else {
		return false;
	}
};

export const isS3Url = (value: string) => {
	// S3 URL format: https://s3.amazonaws.com/bucket/key
	const s3UrlRegex = /^https:\/\/s3\.amazonaws\.com\/[\w-]+\/[\w-]+$/;
	if (!s3UrlRegex.test(value)) {
		return false;
	}
	return true;
};

export const sanitizeAndValidate = (validations: ValidationChain[]) => {
	return async (req: Request, res: Response, next: NextFunction) => {
		for (let validation of validations) {
			const result = await validation.run(req);
			if (!result.isEmpty()) break;
		}

		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ errors: errors.array() });
		}
		if (errors.isEmpty()) {
			const validatedFields = validationResult(req).mapped();
			const newBody: Record<string, any> = {};
	
			// Only keep validated fields
			for (const key in validatedFields) {
				if (validatedFields.hasOwnProperty(key) && req.body[key] !== undefined) {
					newBody[key] = req.body[key];
				}
			}
			req.body = newBody;
			return next();
		}
		res.status(422).json({
			error: errors.array(),
			message: "Request is not appropriately structured for this Route. Review the API Documents.",
			data: null,
			cache: false,
		});
	};
};

export const parameterIdsTypeCheck = (parameters: string[] | { push?: string[]; pop?: string[] }, request: Meta) => {
	let result = true;
	if (parameters instanceof Array) {
		parameters.map((e) => {
			if (!isParameterValid(e, request)) {
				result = false;
			}
		});
	} else {
		let parameterIds: string[] = [];
		if (parameters && parameters.push) {
			parameters.push.map((e: string) => {
				if (!parameterIds.includes(e)) {
					parameterIds.push(e);
				}
			});
		}
		if (parameters && parameters.pop) {
			parameters.pop.map((e: string) => {
				if (parameterIds.includes(e)) {
					let index = parameterIds.indexOf(e);
					parameterIds.splice(index, 1);
				}
			});
		}
		parameterIds.map((e) => {
			if (!isParameterValid(e, request)) {
				result = false;
			}
		});
	}
	return result;
};
