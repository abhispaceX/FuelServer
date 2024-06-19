import { body, param } from "express-validator";
import { isItemValid, isParameterValid, objectFieldCheck } from ".";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { isDeviceValid } from "./index";

export const validateActionTemplateCreate = () => {
	return [
		body("name").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
		body("utterences").isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
		body("messagingPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("messagingPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Messaging Policy Id"),
		body("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
		body("type").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ParameterType)).withMessage("type must be a non-empty string"),
		body("componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
		body("actionTemplateType")
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ActionTemplateType))
			.withMessage("Invalid actionTemplateType"),
		body("actionTemplateParameters").optional().isArray().withMessage("actionTemplateParameters should be an array"),
		body("actionTemplateParameters.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("actionTemplateParameters.*.name").optional().isString().withMessage("Name must be a string").trim(),
		body("actionTemplateParameters.*.value").optional(),
		body("actionTemplateParameters.*.isParamsPredefined")
			.isBoolean()
			.notEmpty()
			.withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplateUpdate = () => {
	return [
		body("name").optional().isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
		body("utterences").optional().isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
		body("messagingPolicyId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("messagingPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Messaging Policy Id"),
		body("itemId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
		body("actionTemplateType")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ActionTemplateType))
			.withMessage("Invalid actionTemplateType"),
		body("type").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ParameterType)).withMessage("type must be a non-empty string"),
		body("componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
	];
};

export const validateActionTemplateRead = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid ActionTemplate Id, This ActionTemplate Does not exist within Organization"),
	];
};

export const validateActionTemplateDelete = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
	];
};

export const validateActionTemplateTrigger = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		param("deviceId")
			.isString()
			.notEmpty()
			.withMessage("deviceId must be in string format")
			.isMongoId()
			.withMessage("DeviceId Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization")
	];
};

export const validateDeviceTrigger = () => {
	return [
		param("deviceId")
			.isString()
			.notEmpty()
			.withMessage("deviceId must be in string format")
			.isMongoId()
			.withMessage("DeviceId Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization")
	];
};

export const validateActionTemplatesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.name").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
		body("data.*.utterences").isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
		body("data.*.messagingPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("messagingPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Messaging Policy Id"),
		body("data.*.itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
		body("data.*.actionTemplateType")
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ActionTemplateType))
			.withMessage("Invalid actionTemplateType"),
		body("data.*.type").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ParameterType)).withMessage("type must be a non-empty string"),
		body("data.*.componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
		body("data.*.actionTemplateParameters").optional().isArray().withMessage("actionTemplateParameters should be an array"),
		body("data.*.actionTemplateParameters.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.actionTemplateParameters.*.name").optional().isString().withMessage("Name must be a string").trim(),
		body("data.*.actionTemplateParameters.*.value").optional(),
		body("data.*.actionTemplateParameters.*.isParamsPredefined")
			.isBoolean()
			.notEmpty()
			.withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplatesReadMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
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

export const validateActionTemplatesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.id").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
		body("data.*.name").optional().isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
		body("data.*.utterences").optional().isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
		body("data.*.isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
		body("data.*.messagingPolicyId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("messagingPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Messaging Policy Id"),
		body("data.*.itemId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
		body("data.*.actionTemplateType")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ActionTemplateType))
			.withMessage("Invalid actionTemplateType"),
		body("data.*.type").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ParameterType)).withMessage("type must be a non-empty string"),
		body("data.*.componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
	];
};

export const validateActionTemplatesDeleteMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid ActionTemplate Id in Ids Array"),
	];
};

export const validateActionTemplateParameterCreate = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("name").optional().isString().withMessage("Name must be a string").trim(),
		body("value").optional(),
		body("isParamsPredefined").isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplateParameterUpdate = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("parameterId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("name").optional().isString().withMessage("Name must be a string").trim(),
		body("value").optional(),
		body("isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplateParameterRead = () => {
	return [
		param("actionTemplateParameterId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateParameter Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplateParameter Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid ActionTemplateParameter Id, This ActionTemplateParameter Does not exist within Organization"),
	];
};

export const validateActionTemplateParameterDelete = () => {
	return [
		param("actionTemplateParameterId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateParameter Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplateParameter Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid ActionTemplateParameter Id, This ActionTemplateParameter Does not exist within Organization"),
	];
};

export const validateActionTemplateParametersCreateMany = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.name").optional().isString().withMessage("Name must be a string").trim(),
		body("data.*.value").optional(),
		body("data.*.isParamsPredefined").isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplateParametersUpdateMany = () => {
	return [
		param("actionTemplateId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.parameterId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in actionTemplateParameters")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.name").optional().isString().withMessage("Name must be a string").trim(),
		body("data.*.value").optional(),
		body("data.*.isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
	];
};

export const validateActionTemplateParametersReadMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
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

export const validateActionTemplateParametersDeleteMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid ActionTemplate Id in Ids Array"),
	];
};
