import { NextFunction, Request, Response } from "express";
import { ValidationChain, validationResult } from "express-validator";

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

export const isPostgresId = (value: string) => {
	return value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/g);
};

export const isValidPayload = (string: string) => {
	try {
		string = string.replace(/\$\{([^}]+)\}/g, (match: string) => `"${match}"`);
		string = string.replace(/\@\{([^}]+)\}/g, (match: string) => `"${match}"`);
		JSON.parse(string);
		return true;
	} catch (err) {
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
		if (errors.isEmpty()) {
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
