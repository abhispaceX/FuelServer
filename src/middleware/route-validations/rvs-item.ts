import { body, param } from "express-validator";
import { isCommunicationPolicyValid, isItemValid, isParameterValid, isS3Url, isVendorValid, objectFieldCheck } from ".";

import { $Enums } from "../../core/prisma/generated/mongoClient";

import { mongo } from "@/core/prisma";

export const validateItemCreate = () => {
	return [
		body("name").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Communication Policy Id")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Cluster"),
		body("vendorId")
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
		body("image")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.isURL()
			.withMessage("Image URL is Invalid")
			.custom(isS3Url)
			.withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
		body("isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
		body("metadata").optional().isObject(),
		body("tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
		body("componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
		body("parameterConfiguration.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in Parameter Configuration")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
		body("parameterConfiguration.*.pins.*"),
		body("parameterConfiguration.*.type")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ParameterType))
			.withMessage("Type sent is invalid, in parameter configuration."),
		body("parameterConfiguration.*.componentNumber")
			.optional()
			.isNumeric()
			.withMessage("Component Number must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Component Number must be between 1 and 20"),
	];
};

export const validateItemUpdate = () => {
	return [
		param("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
		body("name").optional().isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("communicationPolicyId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Communication Policy Id")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Cluster"),
		body("vendorId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("description").optional().optional().isString().trim().withMessage("Invalid Item Description"),
		body("itemCode").optional().optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
		body("image")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.isURL()
			.withMessage("Image URL is Invalid")
			.custom(isS3Url)
			.withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
		body("isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
		body("metadata").optional().isObject(),
		body("tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
		body("componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
		body("parameterConfiguration.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in Parameter Configuration")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
		body("parameterConfiguration.*.pins.*"),
		body("parameterConfiguration.*.type")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ParameterType))
			.withMessage("Type sent is invalid, in parameter configuration."),
		body("parameterConfiguration.*.componentNumber")
			.optional()
			.isNumeric()
			.withMessage("Component Number must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Component Number must be between 1 and 20"),
	];
};

export const validateItemRead = () => {
	return [
		param("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
	];
};

export const validateItemDelete = () => {
	return [
		param("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
	];
};

export const validateItemsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.name").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("data.*.communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Communication Policy Id")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Cluster"),
		body("data.*.vendorId")
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("data.*.itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
		body("data.*.image")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.isURL()
			.withMessage("Image URL is Invalid")
			.custom(isS3Url)
			.withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
		body("data.*.isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
		body("data.*.metadata").optional().isObject(),
		body("data.*.tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
		body("data.*.componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("data.*.parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
		body("data.*.parameterConfiguration.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in Parameter Configuration")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("data.*.parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
		body("data.*.parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
		body("data.*.parameterConfiguration.*.type")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ParameterType))
			.withMessage("Type sent is invalid, in parameter configuration."),
		body("data.*.parameterConfiguration.*.componentNumber")
			.optional()
			.isNumeric()
			.withMessage("Component Number must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Component Number must be between 1 and 20"),
	];
};

export const validateItemsReadMany = () => {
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

export const validateItemsUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.name").optional().isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("data.*.communicationPolicyId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid Communication Policy Id")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Cluster"),
		body("data.*.vendorId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Vendor Id must be a non-empty string")
			.trim()
			.custom(isVendorValid)
			.withMessage("Invalid Vendor Id, This Vendor Does not exist within Cluster"),
		body("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("data.*.itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
		body("data.*.image")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.isURL()
			.withMessage("Image URL is Invalid")
			.custom(isS3Url)
			.withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
		body("data.*.isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
		body("data.*.metadata").optional().isObject(),
		body("data.*.tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
		body("data.*.componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("data.*.parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
		body("data.*.parameterConfiguration.*.parameterId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Parameter Id in Parameter Configuration")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Cluster"),
		body("data.*.parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
		body("data.*.parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
		body("data.*.parameterConfiguration.*.type")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ParameterType))
			.withMessage("Type sent is invalid, in parameter configuration."),
		body("data.*.parameterConfiguration.*.componentNumber")
			.optional()
			.isNumeric()
			.withMessage("Component Number must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Component Number must be between 1 and 20"),
	];
};

export const validateItemsDeleteMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Item Id in Ids Array")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
	];
};
