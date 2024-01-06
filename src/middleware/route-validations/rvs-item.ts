import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { min } from "lodash";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

const isS3Url = (value: string) => {
	// S3 URL format: https://s3.amazonaws.com/bucket/key
	const s3UrlRegex = /^https:\/\/s3\.amazonaws\.com\/[\w-]+\/[\w-]+$/;
	if (!s3UrlRegex.test(value)) {
		return false;
	}
	return true;
};

export const validateItemCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Item Name must be a non-empty string").trim(),
		body("communicationPolicyId").isString().notEmpty().withMessage("CommunicationPolicy Id must be a non-empty string").trim(),
		body("description").optional().isString().withMessage("Invalid Item Description").trim(),
		body("itemCode").optional().isString().notEmpty().withMessage("Item Code Name must be a non-empty string").trim(),
		body("image")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.trim()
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
		body("tags.*.key").isString().notEmpty().withMessage("Tag Key cannot be empty").trim(),
		body("tags.*.value").isString().notEmpty().withMessage("Tag Value cannot be empty").trim(),
		body("componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("parameterConfiguration").optional().isArray(),
		body("parameterConfiguration.*.parameterId").isString(),
		body("parameterConfiguration.*.pins").optional().isArray(),
		body("parameterConfiguration.*.pins.*").isNumeric(),
		body("parameterConfiguration.*.type").optional().isString().notEmpty().isIn(Object.keys($Enums.ParameterType)),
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
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.trim(),
		body("name").optional().isString().notEmpty().withMessage("Item Name must be a non-empty string").trim(),
		body("communicationPolicyId").optional().isString().notEmpty().withMessage("CommunicationPolicy Id must be a non-empty string").trim(),
		body("description").optional().isString().withMessage("Invalid Item Description").trim(),
		body("itemCode").optional().isString().notEmpty().withMessage("Item Code Name must be a non-empty string").trim(),
		body("image")
			.optional()	
			.isString()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.trim()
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
		body("tags.*.key").isString().notEmpty().withMessage("Tag Key cannot be empty").trim(),
		body("tags.*.value").isString().notEmpty().withMessage("Tag Value cannot be empty").trim(),
		body("componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("parameterConfiguration").optional().isArray(),
		body("parameterConfiguration.*.parameterId").isString(),
		body("parameterConfiguration.*.pins").optional().isArray(),
		body("parameterConfiguration.*.pins.*").isNumeric(),
		body("parameterConfiguration.*.type").optional().isString().notEmpty().isIn(Object.keys($Enums.ParameterType)),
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
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.trim(),
	];
};

export const validateItemDelete = () => {
	return [
		param("itemId")
			.isString()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.trim(),
	];
};

export const validateItemsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Item Name must be a non-empty string").trim(),
		body("data.*.communicationPolicyId").isString().notEmpty().withMessage("CommunicationPolicy Id must be a non-empty string").trim(),
		body("data.*.description").optional().isString().withMessage("Invalid Item Description").trim(),
		body("data.*.itemCode").optional().isString().notEmpty().withMessage("Item Code Name must be a non-empty string").trim(),
		body("data.*.image")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.trim()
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
		body("data.*.tags.*.key").isString().notEmpty().withMessage("Tag Key cannot be empty").trim(),
		body("data.*.tags.*.value").isString().notEmpty().withMessage("Tag Value cannot be empty").trim(),
		body("data.*.componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("data.*.parameterConfiguration").optional().isArray(),
		body("data.*.parameterConfiguration.*.parameterId").isString(),
		body("data.*.parameterConfiguration.*.pins").optional().isArray(),
		body("data.*.parameterConfiguration.*.pins.*").isNumeric(),
		body("data.*.parameterConfiguration.*.type").optional().isString().notEmpty().isIn(Object.keys($Enums.ParameterType)),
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
		body("data").isArray().isEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.id").isString().notEmpty().withMessage("Item Name must be a non-empty string").trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Item Name must be a non-empty string").trim(),
		body("data.*.communicationPolicyId").optional().isString().notEmpty().withMessage("CommunicationPolicy Id must be a non-empty string").trim(),
		body("data.*.description").optional().isString().withMessage("Invalid Item Description").trim(),
		body("data.*.itemCode").optional().isString().notEmpty().withMessage("Item Code Name must be a non-empty string").trim(),
		body("data.*.image")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Image URL must be a non-empty string")
			.trim()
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
		body("data.*.tags.*.key").isString().notEmpty().withMessage("Tag Key cannot be empty").trim(),
		body("data.*.tags.*.value").isString().notEmpty().withMessage("Tag Value cannot be empty").trim(),
		body("data.*.componentCount")
			.optional()
			.isNumeric()
			.withMessage("Component Count must be a number")
			.isInt({ min: 1, max: 20 })
			.withMessage("Count must be between 1 and 20"),
		body("data.*.parameterConfiguration").optional().isArray(),
		body("data.*.parameterConfiguration.*.parameterId").isString(),
		body("data.*.parameterConfiguration.*.pins").optional().isArray(),
		body("data.*.parameterConfiguration.*.pins.*").isNumeric(),
		body("data.*.parameterConfiguration.*.type").optional().isString().notEmpty().isIn(Object.keys($Enums.ParameterType)),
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
		body("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid Item Id in Ids Array"),
		body("data.where")
			.optional()
			.isObject()
			.notEmpty()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
	];
};
