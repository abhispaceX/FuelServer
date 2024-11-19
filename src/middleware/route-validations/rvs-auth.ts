import { body } from "express-validator";

import { postgres } from "@/core/prisma";
import { ServerError } from "../../core/utils/errors/errorHandler";

export const validateAdminSignup = () => {
	return [
		body("clusterName")
			.exists()
			.notEmpty()
			.withMessage("Invalid Cluster Name")
			.isString()
			.trim()
			.toLowerCase()
			.custom(async (val) => {
				let org = await postgres.cluster.findFirst({
					where: {
						name: val,
					},
					select: {
						name: true,
					},
				});
				if (org) throw new ServerError("Cluster Name Duplicate: Value Already Exists...");
			}),
		body("email").exists().notEmpty().isString().trim().isEmail(),
		body("phoneNumber").exists().notEmpty().isString().trim().isMobilePhone("any"),
		body("fullName").exists().notEmpty().isString(),
		body("industry").exists().notEmpty().isString(),
	];
};

export const validateSignin = () => {
	return [
		body("clusterName")
			.exists()
			.notEmpty()
			.trim()
			.isString()
			.withMessage("Invalid Cluster Name")
			.custom(async (val) => {
				let org = await postgres.cluster.findFirst({
					where: {
						name: val,
					},
					select: {
						name: true,
					},
				});
				if (!org) throw new ServerError("Cluster Name doesn't Exist");
			}),
		body("email").exists().notEmpty().isString().trim().isEmail(),
		body("password")
			.isLength({ min: 6 })
			.withMessage("Password must be at least 6 digits.")
			.matches(/\d/)
			.withMessage("Current Password must contain at least one number."),
	];
};
