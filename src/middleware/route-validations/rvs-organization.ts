import { NextFunction, Request, Response } from "express";
import { ValidationChain, body, matchedData, validationResult } from "express-validator";

import { postgres } from "../../data/prisma";
import { readOneOrganization } from "../../data/services/srvc-organization";

export const validateCreateVendor = () => {
	return [
		body("name").exists().notEmpty().trim().isString().withMessage("Invalid Vendor Name"),
        body('industry').exists().notEmpty().isString(),
        body('apiToken').optional().isString(),
	];
};
