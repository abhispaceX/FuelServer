import { body, param } from "express-validator";
import { isParameterValid, isVendorValid, objectFieldCheck } from ".";

import { $Enums } from "../../core/prisma/generated/mongoClient";

import { mongo } from "@/core/prisma";

export const validateParameterCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("type").isString().notEmpty().trim().isIn(Object.keys($Enums.VariableType)).withMessage("Invalid Variable Type"),
		body("vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("value").optional(),
		body("pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
		body("pinType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.PinType)).withMessage("Invalid PinType"),
	];
};

export const validateParameterRead = () => {
	return [
		param("parameterId")
			.isString()
			.notEmpty()
			.withMessage("Parameter Id Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Parameter Id needs to be a Database ID Key")
			.trim()
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateParameterUpdate = () => {
	return [
		param("parameterId")
			.isString()
			.notEmpty()
			.withMessage("Parameter Id Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Parameter Id needs to be a Database ID Key")
			.trim()
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("type").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.VariableType)).withMessage("Invalid Variable Type"),
		body("value").optional(),
		body("pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
		body("pinType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.PinType)).withMessage("Invalid PinType"),
	];
};

export const validateParameterDelete = () => {
	return [
		param("parameterId")
			.isString()
			.notEmpty()
			.withMessage("Parameter Id Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Parameter Id needs to be a Database ID Key")
			.trim()
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};

export const validateParametersCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.type").isString().notEmpty().trim().isIn(Object.keys($Enums.VariableType)).withMessage("Invalid Variable Type"),
		body("data.*.vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("data.*.vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
		body("data.*.pinType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.PinType)).withMessage("Invalid PinType"),
	];
};

export const validateParametersReadMany = () => {
	let parameterFields = mongo.parameter.fields;
	let validFields = Object.keys(parameterFields);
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

export const validateParametersUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("ParameterId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Parameter Id needs to be a Database ID Key")
			.trim()
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.type").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.VariableType)).withMessage("Invalid Variable Type"),
		body("data.*.value").optional(),
		body("data.*.vendorIds").optional().isArray().withMessage("Vendor Ids must be a non-empty Array"),
		body("data.*.vendorIds.*")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
		body("data.*.pinType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.PinType)).withMessage("Invalid PinType"),
	];
};

export const validateParametersDeleteMany = () => {
	let parameterFields = mongo.parameter.fields;
	let validFields = Object.keys(parameterFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in Ids Array")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
	];
};
