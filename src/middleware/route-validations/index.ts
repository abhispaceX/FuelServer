import { Meta, ValidationChain, validationResult } from "express-validator";
import { NextFunction, Request, Response } from "express";

import { extractNestedStrings } from "@/core/controllers/api/action/utils";
import { ErrorCodes, ServerError } from "@/core/utils/errors/errorHandler";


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

export * from "@/core/utils/route-validations";
