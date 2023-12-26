import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

export const validateCreateCommunicationPolicy = () => {
	return [
		body("name").isString().notEmpty().withMessage("CommunicationPolicy array must not be empty"),
		body("protocol").isString().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("itemTypeId").isString().notEmpty().withMessage("Invalid ItemType Id"),
		body("version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
	];
};

export const validateCreateManyCommunicationPolicies = () => {
	return [
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("CommunicationPolicy array must not be empty"),
		body("data.*.protocol").isString().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("data.*.itemTypeId").isString().notEmpty().withMessage("Invalid ItemType Id"),
	];
};

export const validateReadCommunicationPolicy = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
	];
};

export const validateReadManyCommunicationPolicies = () => {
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
		body("skip").optional().isNumeric().notEmpty().withMessage("Skip must be a Number"),
		body("take").optional().isNumeric().notEmpty().withMessage("Take must be a Number"),
	];
};

export const validateUpdateCommunicationPolicy = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		body("name").optional().isString().notEmpty().withMessage("Name needs to be a string and not empty."),
		body("protocol")
			.optional()
			.isString()
			.notEmpty()
			.isIn(Object.keys($Enums.ProtocolType))
			.withMessage("Name needs to be a string and not empty."),
		body("itemTypeId").optional().isString().notEmpty().withMessage("Invalid ItemType Id"),
		body("version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
	];
};

export const validateUpdateManyCommunicationPolicies = () => {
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
		body("data")
			.isObject()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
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
	];
};

export const validateDeleteCommunicationPolicy = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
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
	];
};

export const validateDeleteManyCommunicationPolicies = () => {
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

export const validateCreateMessagingPolicy = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
		body("topic").isString().notEmpty().withMessage("Topic Name is required"),
		body("QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").isArray().not().isEmpty(),
		body("payloadFormats").isString(),
		body("confPayloadFormats").isString(),
		body("commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("retain").optional().isBoolean(),
		body("messageExpiry").optional().isInt(),
		body("correlationData").optional().isString(),
		body("frequency").optional().isInt(),
		body("isLoggedMessage").optional().isBoolean(),
	];
};

export const validateReadMessagingPolicy = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key"),
	];
};

export const validateUpdateMessagingPolicy = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key"),
		body("topic").optional().isString().notEmpty().withMessage("Topic Name is required"),
		body("QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").optional().isString().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").optional().isString().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").optional().isArray().not().isEmpty(),
		body("payloadFormats").optional().isString(),
		body("confPayloadFormats").optional().isString(),
		body("commandType").optional().isString().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
		body("retain").optional().isBoolean(),
		body("messageExpiry").optional().isInt(),
		body("correlationData").optional().isString(),
		body("frequency").optional().isInt(),
		body("isLoggedMessage").optional().isBoolean(),
	];
};

export const validateDeleteMessagingPolicy = () => {
	let messagingPolicyFields = mongo.messagingPolicy.fields;
	let validFields = Object.keys(messagingPolicyFields);
	return [
		param("messagingPolicyId")
			.isString()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key"),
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
	];
};

export const validateUpdateManyMessagingPolicies = () => {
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
		body("data")
			.isObject()
			.withMessage("Data needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
	];
};

export const validateDeleteManyMessagingPolicies = () => {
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
