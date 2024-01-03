import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

export const validateCommunicationPolicyCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("CommunicationPolicy array must not be empty").trim(),
		body("protocol").isString().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("itemTypeId").isString().notEmpty().withMessage("Invalid ItemType Id").trim(),
		body("isFirmwareControl").optional().isBoolean().notEmpty().withMessage("Invalid isFirmwareControl Value").trim(),
	];
};

export const validateCommunicationPoliciesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("CommunicationPolicy Name must not be Empty").trim(),
		body("data.*.protocol").isString().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("data.*.itemTypeId").isString().notEmpty().withMessage("Invalid ItemType Id").trim(),
		body("data.*.isFirmwareControl").optional().isBoolean().notEmpty().withMessage("Invalid isFirmwareControl Value").trim(),
	];
};

export const validateCommunicationPolicyRead = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
	];
};

export const validateCommunicationPoliciesReadMany = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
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

export const validateCommunicationPolicyUpdate = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		body("name").optional().isString().notEmpty().withMessage("Name needs to be a string and not empty.").trim(),
		body("protocol")
			.optional()
			.isString()
			.notEmpty()
			.isIn(Object.keys($Enums.ProtocolType))
			.withMessage("Name needs to be a string and not empty."),
		body("itemTypeId").optional().isString().notEmpty().withMessage("Invalid ItemType Id").trim(),
		body("version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
	];
};

export const validateCommunicationPoliciesUpdateMany = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Name needs to be a string and not empty.").trim(),
		body("data.*.protocol")
			.optional()
			.isString()
			.notEmpty()
			.isIn(Object.keys($Enums.ProtocolType))
			.withMessage("Name needs to be a string and not empty."),
		body("data.*.itemTypeId").optional().isString().notEmpty().withMessage("Invalid ItemType Id").trim(),
		body("data.*.version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),

	];
};

export const validateCommunicationPolicyDelete = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
	];
};

export const validateCommunicationPoliciesDeleteMany = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		body("where")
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

export const validateMessagingPolicyCreate = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		body("topic").isString().notEmpty().withMessage("Topic Name is required").trim(),
		body("QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").isArray(),
		body("payloadFormats").isString().trim(),
		body("confPayloadFormats").isString().trim(),
		body("commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("retain").optional().isBoolean(),
		body("messageExpiry").optional().isInt(),
		body("correlationData").optional().isString().trim(),
		body("frequency").optional().isInt(),
		body("isLoggedMessage").optional().isBoolean(),
	];
};

export const validateMessagingPolicyCreateMany = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.topic").isString().notEmpty().withMessage("Topic Name is required").trim(),
		body("data.*.QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("data.*.messageType").isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("data.*.policyType").isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("data.*.parameterIds").isArray(),
		body("data.*.payloadFormats").isString().trim(),
		body("data.*.confPayloadFormats").isString().trim(),
		body("data.*.commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("data.*.retain").optional().isBoolean(),
		body("data.*.messageExpiry").optional().isInt(),
		body("data.*.correlationData").optional().isString().trim(),
		body("data.*.frequency").optional().isInt(),
		body("data.*.isLoggedMessage").optional().isBoolean(),
	];
};


export const validateMessagingPolicyRead = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key").trim(),
	];
};

export const validateMessagingPolicyUpdate = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key").trim(),
		body("topic").optional().isString().notEmpty().withMessage("Topic Name is required").trim(),
		body("QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").optional().isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").optional().isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").optional().isArray().not().isEmpty(),
		body("payloadFormats").optional().isString().trim(),
		body("confPayloadFormats").optional().isString().trim(),
		body("commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("retain").optional().isBoolean(),
		body("messageExpiry").optional().isInt(),
		body("correlationData").optional().isString().trim(),
		body("frequency").optional().isInt(),
		body("isLoggedMessage").optional().isBoolean(),
	];
};

export const validateMessagingPolicyDelete = () => {
	let messagingPolicyFields = mongo.messagingPolicy.fields;
	let validFields = Object.keys(messagingPolicyFields);
	return [
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("Messaging Policy Id cannot be empty")
			.isMongoId()
			.withMessage("Messaging Policy Id needs to be a Database ID Key").trim(),
	];
};

export const validateMessagingPoliciesUpdateMany = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key").trim(),
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key").trim(),
		body("data.*.topic").optional().isString().notEmpty().withMessage("Topic Name is required").trim(),
		body("data.*.QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("data.*.messageType").optional().isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("data.*.policyType").optional().isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("data.*.parameterIds").optional().isArray().not().isEmpty(),
		body("data.*.payloadFormats").optional().isString().trim(),
		body("data.*.confPayloadFormats").optional().isString().trim(),
		body("data.*.commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("data.*.retain").optional().isBoolean(),
		body("data.*.messageExpiry").optional().isInt(),
		body("data.*.correlationData").optional().isString().trim(),
		body("data.*.frequency").optional().isInt(),
		body("data.*.isLoggedMessage").optional().isBoolean(),
	];
};

export const validateMessagingPoliciesDeleteMany = () => {
	let messagingPolicyFields = mongo.messagingPolicy.fields;
	let validFields = Object.keys(messagingPolicyFields);
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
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
	];
};
