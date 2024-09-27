import { body, param } from "express-validator";
import { isCommunicationPolicyValid, isItemValid, isVendorValid, objectFieldCheck } from ".";

import { $Enums } from "../../core/prisma/generated/mongoClient";

import { mongo } from "@/core/prisma";

export const validateGatewayCreate = () => {
	return [
		body("gatewayName").isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
		body("itemName").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("primaryItemId")
			.optional()
			.isString()
			.trim()
			.withMessage("Primary Item Id must be a string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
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
		body("connectionProtocol").isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("metadata").optional().isObject(),
		body("tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
	];
};

export const validateGatewayUpdate = () => {
	return [
		param("gatewayId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Gateway Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Gateway Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Cluster"),
		body("name").optional().isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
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
		body("connectionProtocol").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("description").optional().optional().isString().trim().withMessage("Invalid Item Description"),
		body("metadata").optional().isObject(),
		body("tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
	];
};

export const validateGatewayRead = () => {
	return [
		param("gatewayId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Gateway Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Gateway Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Cluster"),
	];
};

export const validateGatewayDelete = () => {
	return [
		param("gatewayId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Gateway Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Gateway Id needs to be a Database ID Key")
			.withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Cluster"),
	];
};

export const validateGatewaysCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.gatewayName").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
		body("data.*.ItemName").isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
		body("data.*.primaryItemId")
			.optional()
			.isString()
			.trim()
			.withMessage("Primary Item Id must be a string")
			.isMongoId()
			.withMessage("Invalid Item Id")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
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
		body("data.*.connectionProtocol").isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("data.*.metadata").optional().isObject(),
		body("data.*.tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
	];
};

export const validateGatewaysReadMany = () => {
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

export const validateGatewaysUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
		body("data.*.name").optional().isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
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
		body("data.*.connectionProtocol")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ProtocolType))
			.withMessage("Invalid Protocol"),
		body("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
		body("data.*.metadata").optional().isObject(),
		body("data.*.tags")
			.optional()
			.isArray()
			.withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
		body("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
		body("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
		body("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
	];
};

export const validateGatewaysDeleteMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Gateway Id in Ids Array")
			.withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Cluster"),
	];
};
