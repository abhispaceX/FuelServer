import { Meta, ValidationChain, validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";

import { extractNestedStrings } from "@/core/controllers/api/action/utils";
import { ErrorCodes, ServerError } from "@/core/utils/errors/errorHandler";

export const isAccountValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Accounts && request.req.cluster.Accounts.length > 0) {
		const accountIds = request.req.cluster.Accounts.map((account) => account.id);
		if (accountIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isVendorValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Vendors && request.req.cluster.Vendors.length > 0) {
		const vendorIds = request.req.cluster.Vendors.map((vendor) => vendor.id);
		if (vendorIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isProjectValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Projects && request.req.cluster.Projects.length > 0) {
		const projectIds = request.req.cluster.Projects.map((project) => project.id);
		if (projectIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isParameterValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Parameters && request.req.cluster.Parameters.length > 0) {
		const parameterIds = request.req.cluster.Parameters.map((parameter) => parameter.id);
		if (parameterIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isItemTypeValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.ItemTypes && request.req.cluster.ItemTypes.length > 0) {
		const itemTypeIds = request.req.cluster.ItemTypes.map((itemType) => itemType.id);
		if (itemTypeIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isItemValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Items && request.req.cluster.Items.length > 0) {
		const itemIds = request.req.cluster.Items.map((item) => item.id);
		if (itemIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isCommunicationPolicyValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.CommunicationPolicies && request.req.cluster.CommunicationPolicies.length > 0) {
		const communicationPolicyIds = request.req.cluster.CommunicationPolicies.map((communicationPolicy) => communicationPolicy.id);
		if (communicationPolicyIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const isDeviceValid = (val: string, request: Meta) => {
	if (request.req.cluster && request.req.cluster.Devices && request.req.cluster.Devices.length > 0) {
		const deviceIds = request.req.cluster.Devices.map((device) => device.id);
		if (deviceIds.includes(val)) {
			return true;
		} else {
			return false;
		}
	} else {
		return false;
	}
};

export const sanitizeAndValidate = (validations: ValidationChain[]) => {
	return async (req: Request, res: Response, next: NextFunction) => {
		for (let validation of validations) {
			const result = await validation.run(req);
			if (!result.isEmpty()) break;
		}

		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			let err = new ServerError(
				"Request is not appropriately structured for this Route. Review the API Documents.",
				ErrorCodes.REQUEST_INVALID_STRUCTURE,
				errors.array()
			);
			next(err);
			// return res.status(422).json({
			// 	error: errors.array(),
			// 	message: "Request is not appropriately structured for this Route. Review the API Documents.",
			// 	data: null,
			// 	cache: false,
			// });
		}
		if (errors.isEmpty()) {
			next();
		}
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

export * from "@/core/utils/route-validations";
