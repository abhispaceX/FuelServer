import { NextFunction, Request, Response } from "express";
import { ValidationChain, body, matchedData, validationResult } from "express-validator";

import { postgres } from "../../data/prisma";
import { readOneOrganization } from "../../data/services/srvc-organization";

export const validateAdminSignup = () => {
	return [
		body('organizationName').exists().notEmpty().withMessage('Invalid Organization Name').isString().trim().toLowerCase().custom(async val => {
			let org = await postgres.organization.findUnique({
				where: {
					name: val,
				},
				select: {
					name: true,
				},
			})
			if(org) throw new Error('Organization Name Duplicate: Value Already Exists...');
		}),
		body('email').exists().notEmpty().isString().trim().isEmail(),
		body('phoneNumber').exists().notEmpty().isString().trim().isMobilePhone('any'),
		body('fullName').exists().notEmpty().isString(),
		body('industry').exists().notEmpty().isString()
	]
};

export const validateSignin = () => {
	return [
		body("organizationName").exists().notEmpty().trim().isString().withMessage("Invalid Organization Name").custom(async val => {
			let org = await postgres.organization.findUnique({
				where: {
					name: val,
				},
				select: {
					name: true,
				},
			})
			if(!org) throw new Error("Organization Name doesn't Exist");
		}),
		body("email").exists().notEmpty().isString().trim().isEmail(),
		body("password")
			.isLength({ min: 6 })
			.withMessage("Password must be at least 6 digits.")
			.matches(/\d/)
			.withMessage("Current Password must contain at least one number."),
	];
};
