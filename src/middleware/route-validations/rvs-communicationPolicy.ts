import { body, param } from "express-validator";
import { isCommunicationPolicyValid, isItemTypeValid, isMongoId, isParameterValid, isValidPayload, isValidPayloadType, objectFieldCheck, parameterIdsTypeCheck } from ".";

import { $Enums } from "../../core/prisma/generated/mongoClient";
import { mongo } from "../../core/prisma";

export const validateCommunicationPolicyCreate = () => {
	return [
		body("name").isString().trim().notEmpty().withMessage("CommunicationPolicy name must not be empty"),
		body("protocol").isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("itemTypeId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid ItemType Id")
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
		body("isFirmwareControlled").optional().isBoolean().withMessage("Invalid isFirmwareControl Value"),
		body("messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
		body("centric").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.Centric)).withMessage("Invalid Centric Type"),
		body("messageFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.MessageFormat))
			.withMessage("Invalid Message Structure"),
	];
};

export const validateCommunicationPoliciesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.name").isString().trim().notEmpty().withMessage("CommunicationPolicy Name must not be Empty"),
		body("data.*.protocol").isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol"),
		body("data.*.itemTypeId")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid ItemType Id")
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
		body("data.*.isFirmwareControlled").optional().isBoolean().withMessage("Invalid isFirmwareControl Value"),
		body("data.*.messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
		body("data.*.centric").isString().optional().trim().notEmpty().isIn(Object.keys($Enums.Centric)).withMessage("Invalid Centric Type"),
		body("data.*.messageFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.MessageFormat))
			.withMessage("Invalid Message Structure"),
	];
};

export const validateCommunicationPolicyRead = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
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
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("name").optional().isString().trim().notEmpty().withMessage("Name needs to be a string and not empty."),
		body("protocol").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.ProtocolType)).withMessage("Invalid Protocol sent!"),
		body("itemTypeId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid ItemType Id is Sent!")
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
		body("version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
		body("messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
		body("centric").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.Centric)).withMessage("Invalid Centric Type"),
		body("messageFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.MessageFormat))
			.withMessage("Invalid Message Structure"),
	];
};

export const validateCommunicationPoliciesUpdateMany = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.id")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("data.*.name").optional().isString().trim().notEmpty().withMessage("Name needs to be a string and not empty."),
		body("data.*.protocol")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ProtocolType))
			.withMessage("Name needs to be a string and not empty."),
		body("data.*.itemTypeId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid ItemType Id")
			.custom(isItemTypeValid)
			.withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
		body("data.*.version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
		body("data.*.messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
		body("data.*.payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
		body("data.*.centric").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.Centric)).withMessage("Invalid Centric Type"),
		body("data.*.messageFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.MessageFormat))
			.withMessage("Invalid Message Structure"),
	];
};

export const validateCommunicationPolicyDelete = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
	];
};

export const validateCommunicationPoliciesDeleteMany = () => {
	let communicationPolicyFields = mongo.communicationPolicy.fields;
	let validFields = Object.keys(communicationPolicyFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Item Id in Ids Array")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
	];
};

export const validateMessagingPolicyCreate = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("topic").isString().trim().notEmpty().withMessage("Topic Name is required"),
		body("isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
		body("payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
		body("QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").isString().trim().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").isString().trim().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("parameterIds.*")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("payloadFormat")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Payload format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("confPayloadFormat")
			.optional()
			.custom(isValidPayloadType)
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("isPreFilled").optional().isBoolean(),
		body("headers")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Headers format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Headers format is Invalid!"),
		body("stopMessagingPolicy").optional().isString().custom(isMongoId).trim().notEmpty().withMessage("stopMessagingPolicy needs to be a string"),
		body("updateMessagingPolicy").optional().isArray().withMessage("updateMessagingPolicy needs to be an array"),
		body("updateMessagingPolicy.*")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
			.custom(isMongoId)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("commandType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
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
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.topic").isString().trim().notEmpty().withMessage("Topic Name is required"),
		body("data.*.isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
		body("data.*.payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
		body("data.*.QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("data.*.messageType").isString().trim().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("data.*.policyType").isString().trim().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("data.*.parameterIds").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.*.parameterIds.*")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
			.custom(isParameterValid)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.payloadFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Payload format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("data.*.confPayloadFormat")
			.optional()
			.custom(isValidPayloadType)
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("data.*.isPreFilled").optional().isBoolean(),
		body("data.*.headers")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Headers format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Headers format is Invalid!"),
		body("data.*.stopMessagingPolicy")
			.optional()
			.isString()
			.custom(isMongoId)
			.trim()
			.notEmpty()
			.withMessage("stopMessagingPolicy needs to be a string"),
		body("data.*.updateMessagingPolicy").optional().isArray().withMessage("updateMessagingPolicy needs to be an array"),
		body("data.*.updateMessagingPolicy.*")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
			.custom(isMongoId)
			.withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.commandType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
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
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		param("messagingPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key"),
	];
};

export const validateMessagingPolicyUpdate = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		param("messagingPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key"),
		body("topic").optional().isString().trim().notEmpty().withMessage("Topic Name is required"),
		body("isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
		body("payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
		body("QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("messageType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("policyType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("parameterIds").optional().custom(parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("payloadFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Payload format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("confPayloadFormat")
			.optional()
			.custom(isValidPayloadType)
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("headers")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Headers format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Headers format is Invalid!"),
		body("commandType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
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
			.trim()
			.notEmpty()
			.withMessage("Messaging Policy Id cannot be empty")
			.isMongoId()
			.withMessage("Messaging Policy Id needs to be a Database ID Key"),
	];
};

export const validateMessagingPoliciesUpdateMany = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicy Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
		body("data.*.id")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("MessagingPolicy Id needs to be a Database ID Key"),
		body("data.*.topic").optional().isString().trim().notEmpty().withMessage("Topic Name is required"),
		body("data.*.payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
		body("data.*.QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
		body("data.*.messageType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
		body("data.*.policyType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
		body("data.*.parameterIds").optional().custom(parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
		body("data.*.payloadFormat")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Payload format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("data.*.confPayloadFormat")
			.optional()
			.custom(isValidPayloadType)
			.custom(isValidPayload)
			.withMessage("Payload format is Invalid!"),
		body("data.*.headers")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Headers format is sent Empty!")
			.custom(isValidPayload)
			.withMessage("Headers format is Invalid!"),
		body("data.*.commandType").optional().isString().trim().notEmpty().isIn(Object.keys($Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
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
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*").isString().isMongoId().notEmpty().isMongoId().withMessage("Invalid Item Id in Ids Array"),
	];
};

export const validateSessionConfigCreate = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		body("updates").isArray().withMessage("Update must be an array of strings"),
		body("updates.*").isString().withMessage("Update Messages must be a non-empty string"),
		body("start").notEmpty().isString().withMessage("Start Messages must be a non-empty string"),
		body("stop").notEmpty().isString().withMessage("Stop Messages must be a non-empty string"),
		body("timeout").optional().isNumeric().withMessage("Timeout must be a number, provide a number in seconds."),
	];
};

export const validateSessionConfigRead = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		param("sessionConfigId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("SessionConfigId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("SessionConfigId Id needs to be a Database ID Key"),
	];
};

export const validateSessionConfigDelete = () => {
	return [
		param("communicationPolicyId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("CommunicationPolicy Id needs to be a Database ID Key")
			.custom(isCommunicationPolicyValid)
			.withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
		param("sessionConfigId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("SessionConfigId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("SessionConfigId Id needs to be a Database ID Key"),
	];
};
