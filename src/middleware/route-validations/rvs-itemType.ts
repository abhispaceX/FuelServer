import { body, param } from "express-validator";
import { isItemTypeValid, isParameterValid, isPostgresId, isVendorValid, objectFieldCheck, parameterIdsTypeCheck } from ".";

import { postgres } from "@/core/prisma";

export const validateItemTypeCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("description").optional().isString().withMessage("Invalid Item Type Description").trim(),
		body("parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("parameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateItemTypeRead = () => {
	return [
		param("itemTypeId")
			.isString()
			.notEmpty()
			.withMessage("ItemType Id Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ItemType Id needs to be a Database ID Key")
			.trim()
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Cluster"),
	];
};

export const validateItemTypeUpdate = () => {
	return [
		body("name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("description").optional().isString().withMessage("Invalid Item Type Description").trim(),
		body("vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("parameterIds")
			.optional()
			.custom(parameterIdsTypeCheck)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateItemTypeDelete = () => {
	return [
		param("itemTypeId")
			.isString()
			.notEmpty()
			.withMessage("ItemType Id Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ItemType Id needs to be a Database ID Key")
			.trim()
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Cluster"),
	];
};

export const validateItemTypesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("data.*.vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.description").optional().isString().withMessage("Invalid Item Type Description").trim(),
		body("data.*.parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("data.*.parameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateItemTypesReadMany = () => {
	let itemTypeFields = postgres.itemType.fields;
	let validFields = Object.keys(itemTypeFields);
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

export const validateItemTypesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.id")
			.isString()
			.isMongoId()
			.notEmpty()
			.withMessage("Item Type Id must be a non-empty string")
			.trim()
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Cluster"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.description").optional().isString().withMessage("Invalid Item Type Description").trim(),
		body("data.*.vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("data.*.vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.parameterIds")
			.optional()
			.custom(parameterIdsTypeCheck)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateItemTypesDeleteMany = () => {
	let itemTypeFields = postgres.itemType.fields;
	let validFields = Object.keys(itemTypeFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.isMongoId()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Item Id in Ids Array")
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Cluster"),
	];
};
