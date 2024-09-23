import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";

import { postgres } from "../../core/prisma";

export const validateAddressCreate = () => {
	return [
		body("zip").isInt().withMessage("Invalid Zip"),
		body("house").optional().isString().withMessage("Invalid House"),
		body("block").optional().isString().withMessage("Invalid Block"),
		body("street").optional().isString().withMessage("Invalid Street"),
		body("city").optional().isString().withMessage("Invalid City"),
		body("state").optional().isString().withMessage("Invalid State"),
		body("country").optional().isString().withMessage("Invalid Country"),
	];
};

export const validateAddressRead = () => {
	return [
		param("addressId")
			.isString()
			.notEmpty()
			.withMessage("Address Id Address must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
	];
};

export const validateAddressUpdate = () => {
	return [
		param("addressId")
			.isString()
			.notEmpty()
			.withMessage("Address Id Address must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
		body("zip").optional().isInt().withMessage("Invalid Zip"),
		body("house").optional().isString().withMessage("Invalid House"),
		body("block").optional().isString().withMessage("Invalid Block"),
		body("street").optional().isString().withMessage("Invalid Street"),
		body("city").optional().isString().withMessage("Invalid City"),
		body("state").optional().isString().withMessage("Invalid State"),
		body("country").optional().isString().withMessage("Invalid Country"),
	];
};

export const validateAddressDelete = () => {
	return [
		param("addressId")
			.isString()
			.notEmpty()
			.withMessage("Address Id Address must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
	];
};

export const validateAddresssCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Address Array must not be Empty"),
		body("data.*.zip").isInt().withMessage("Invalid Zip"),
		body("data.*.house").optional().isString().withMessage("Invalid House"),
		body("data.*.block").optional().isString().withMessage("Invalid Block"),
		body("data.*.street").optional().isString().withMessage("Invalid Street"),
		body("data.*.city").optional().isString().withMessage("Invalid City"),
		body("data.*.state").optional().isString().withMessage("Invalid State"),
		body("data.*.country").optional().isString().withMessage("Invalid Country"),
	];
};

export const validateAddresssReadMany = () => {
	const addressFields = postgres.address.fields;
	const validFields = Object.keys(addressFields);
	return [
		body("where")
			.isObject()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
		body("orderBy")
			.optional()
			.isObject()
			.withMessage("OrderBy needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in OrderBy clause, please review schema."),
		body("select")
			.optional()
			.isObject()
			.withMessage("Select needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Select clause, please review schema."),
		body("skip").optional().isInt().notEmpty().withMessage("Skip must be a Number"),
		body("take").optional().isInt().notEmpty().withMessage("Take must be a Number"),
	];
};

export const validateAddresssUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Address Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("AddressId Address must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
		body("data.*.zip").optional().isInt().withMessage("Invalid Zip"),
		body("data.*.house").optional().isString().withMessage("Invalid House"),
		body("data.*.block").optional().isString().withMessage("Invalid Block"),
		body("data.*.street").optional().isString().withMessage("Invalid Street"),
		body("data.*.city").optional().isString().withMessage("Invalid City"),
		body("data.*.state").optional().isString().withMessage("Invalid State"),
		body("data.*.country").optional().isString().withMessage("Invalid Country"),
	];
};

export const validateAddresssDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Invalid Address Id in Ids Array")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
	];
};

export const validateAddressTrigger = () => {
	return [
		param("addressId")
			.isString()
			.notEmpty()
			.withMessage("Address Id must be in string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Address Id should be a valid PostgresId"),
	];
};
