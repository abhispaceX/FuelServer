"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSessionConfigDelete = exports.validateSessionConfigRead = exports.validateSessionConfigCreate = exports.validateMessagingPoliciesDeleteMany = exports.validateMessagingPoliciesUpdateMany = exports.validateMessagingPolicyDelete = exports.validateMessagingPolicyUpdate = exports.validateMessagingPolicyRead = exports.validateMessagingPolicyCreateMany = exports.validateMessagingPolicyCreate = exports.validateCommunicationPoliciesDeleteMany = exports.validateCommunicationPolicyDelete = exports.validateCommunicationPoliciesUpdateMany = exports.validateCommunicationPolicyUpdate = exports.validateCommunicationPoliciesReadMany = exports.validateCommunicationPolicyRead = exports.validateCommunicationPoliciesCreateMany = exports.validateCommunicationPolicyCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateCommunicationPolicyCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().trim().notEmpty().withMessage("CommunicationPolicy array must not be empty"),
        (0, express_validator_1.body)("protocol").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("itemTypeId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid ItemType Id")
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
        (0, express_validator_1.body)("isFirmwareControlled").optional().isBoolean().withMessage("Invalid isFirmwareControl Value"),
        (0, express_validator_1.body)("messageStructure").isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("confMessageStructure").isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("messageFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.MessageFormat))
            .withMessage("Invalid Message Structure"),
    ];
};
exports.validateCommunicationPolicyCreate = validateCommunicationPolicyCreate;
const validateCommunicationPoliciesCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").isString().trim().notEmpty().withMessage("CommunicationPolicy Name must not be Empty"),
        (0, express_validator_1.body)("data.*.protocol").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("data.*.itemTypeId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid ItemType Id")
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.isFirmwareControlled").optional().isBoolean().withMessage("Invalid isFirmwareControl Value"),
        (0, express_validator_1.body)("data.*.messageStructure").isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.confMessageStructure").isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.messageFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.MessageFormat))
            .withMessage("Invalid Message Structure"),
    ];
};
exports.validateCommunicationPoliciesCreateMany = validateCommunicationPoliciesCreateMany;
const validateCommunicationPolicyRead = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
    ];
};
exports.validateCommunicationPolicyRead = validateCommunicationPolicyRead;
const validateCommunicationPoliciesReadMany = () => {
    let communicationPolicyFields = prisma_1.mongo.communicationPolicy.fields;
    let validFields = Object.keys(communicationPolicyFields);
    return [
        (0, express_validator_1.body)("where")
            .isObject()
            .withMessage("Where needs to be an object and cannot be empty")
            .custom((object) => {
            if (Object.keys(object).length === 0) {
                return false;
            }
            return (0, _1.objectFieldCheck)(object, validFields);
        })
            .withMessage("Invalid Fields in Where clause, please review schema."),
        (0, express_validator_1.body)("orderBy")
            .optional()
            .isObject()
            .withMessage("OrderBy needs to be an object and cannot be empty")
            .custom((object) => {
            if (Object.keys(object).length === 0) {
                return false;
            }
            return (0, _1.objectFieldCheck)(object, validFields);
        })
            .withMessage("Invalid Fields in OrderBy clause, please review schema."),
        (0, express_validator_1.body)("select")
            .optional()
            .isObject()
            .withMessage("Select needs to be an object and cannot be empty")
            .custom((object) => {
            if (Object.keys(object).length === 0) {
                return false;
            }
            return (0, _1.objectFieldCheck)(object, validFields);
        })
            .withMessage("Invalid Fields in Select clause, please review schema."),
        (0, express_validator_1.body)("skip").optional().isInt().notEmpty().withMessage("Skip must be a Number"),
        (0, express_validator_1.body)("take").optional().isInt().notEmpty().withMessage("Take must be a Number"),
    ];
};
exports.validateCommunicationPoliciesReadMany = validateCommunicationPoliciesReadMany;
const validateCommunicationPolicyUpdate = () => {
    let communicationPolicyFields = prisma_1.mongo.communicationPolicy.fields;
    let validFields = Object.keys(communicationPolicyFields);
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().trim().notEmpty().withMessage("Name needs to be a string and not empty."),
        (0, express_validator_1.body)("protocol").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol sent!"),
        (0, express_validator_1.body)("itemTypeId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid ItemType Id is Sent!")
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
        (0, express_validator_1.body)("version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
        (0, express_validator_1.body)("messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("messageFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.MessageFormat))
            .withMessage("Invalid Message Structure"),
    ];
};
exports.validateCommunicationPolicyUpdate = validateCommunicationPolicyUpdate;
const validateCommunicationPoliciesUpdateMany = () => {
    let communicationPolicyFields = prisma_1.mongo.communicationPolicy.fields;
    let validFields = Object.keys(communicationPolicyFields);
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.name").optional().isString().trim().notEmpty().withMessage("Name needs to be a string and not empty."),
        (0, express_validator_1.body)("data.*.protocol")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ProtocolType))
            .withMessage("Name needs to be a string and not empty."),
        (0, express_validator_1.body)("data.*.itemTypeId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid ItemType Id")
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid Item Type Id, This ItemType Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.version").optional().isFloat().notEmpty().withMessage("Version needs to be a Float Variable and cannot be Empty."),
        (0, express_validator_1.body)("data.*.messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.messageFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.MessageFormat))
            .withMessage("Invalid Message Structure"),
    ];
};
exports.validateCommunicationPoliciesUpdateMany = validateCommunicationPoliciesUpdateMany;
const validateCommunicationPolicyDelete = () => {
    let communicationPolicyFields = prisma_1.mongo.communicationPolicy.fields;
    let validFields = Object.keys(communicationPolicyFields);
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
    ];
};
exports.validateCommunicationPolicyDelete = validateCommunicationPolicyDelete;
const validateCommunicationPoliciesDeleteMany = () => {
    let communicationPolicyFields = prisma_1.mongo.communicationPolicy.fields;
    let validFields = Object.keys(communicationPolicyFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Item Id in Ids Array")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
    ];
};
exports.validateCommunicationPoliciesDeleteMany = validateCommunicationPoliciesDeleteMany;
const validateMessagingPolicyCreate = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("topic").isString().trim().notEmpty().withMessage("Topic Name is required"),
        (0, express_validator_1.body)("QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("messageType").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("policyType").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("parameterIds").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("parameterIds.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("payloadFormat")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("confPayloadFormat")
            .optional()
            .isString()
            .trim()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("stopMessagingPolicy").optional().isString().custom(_1.isMongoId).trim().notEmpty().withMessage("stopMessagingPolicy needs to be a string"),
        (0, express_validator_1.body)("updateMessagingPolicy").optional().isArray().withMessage("updateMessagingPolicy needs to be an array"),
        (0, express_validator_1.body)("updateMessagingPolicy.*")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isMongoId)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("commandType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
        (0, express_validator_1.body)("retain").optional().isBoolean(),
        (0, express_validator_1.body)("messageExpiry").optional().isInt(),
        (0, express_validator_1.body)("correlationData").optional().isString().trim(),
        (0, express_validator_1.body)("frequency").optional().isInt(),
        (0, express_validator_1.body)("isLoggedMessage").optional().isBoolean(),
    ];
};
exports.validateMessagingPolicyCreate = validateMessagingPolicyCreate;
const validateMessagingPolicyCreateMany = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
        (0, express_validator_1.body)("data.*.topic").isString().trim().notEmpty().withMessage("Topic Name is required"),
        (0, express_validator_1.body)("data.*.QOS").isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("data.*.messageType").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("data.*.policyType").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("data.*.parameterIds").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.parameterIds.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.payloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.confPayloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.stopMessagingPolicy")
            .optional()
            .isString()
            .custom(_1.isMongoId)
            .trim()
            .notEmpty()
            .withMessage("stopMessagingPolicy needs to be a string"),
        (0, express_validator_1.body)("data.*.updateMessagingPolicy").optional().isArray().withMessage("updateMessagingPolicy needs to be an array"),
        (0, express_validator_1.body)("data.*.updateMessagingPolicy.*")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isMongoId)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.commandType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
        (0, express_validator_1.body)("data.*.retain").optional().isBoolean(),
        (0, express_validator_1.body)("data.*.messageExpiry").optional().isInt(),
        (0, express_validator_1.body)("data.*.correlationData").optional().isString().trim(),
        (0, express_validator_1.body)("data.*.frequency").optional().isInt(),
        (0, express_validator_1.body)("data.*.isLoggedMessage").optional().isBoolean(),
    ];
};
exports.validateMessagingPolicyCreateMany = validateMessagingPolicyCreateMany;
const validateMessagingPolicyRead = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.param)("messagingPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("MessagingPolicy Id needs to be a Database ID Key"),
    ];
};
exports.validateMessagingPolicyRead = validateMessagingPolicyRead;
const validateMessagingPolicyUpdate = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.param)("messagingPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("MessagingPolicy Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("topic").optional().isString().trim().notEmpty().withMessage("Topic Name is required"),
        (0, express_validator_1.body)("QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("messageType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("policyType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("parameterIds").optional().isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("parameterIds.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("payloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("confPayloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("commandType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
        (0, express_validator_1.body)("retain").optional().isBoolean(),
        (0, express_validator_1.body)("messageExpiry").optional().isInt(),
        (0, express_validator_1.body)("correlationData").optional().isString().trim(),
        (0, express_validator_1.body)("frequency").optional().isInt(),
        (0, express_validator_1.body)("isLoggedMessage").optional().isBoolean(),
    ];
};
exports.validateMessagingPolicyUpdate = validateMessagingPolicyUpdate;
const validateMessagingPolicyDelete = () => {
    let messagingPolicyFields = prisma_1.mongo.messagingPolicy.fields;
    let validFields = Object.keys(messagingPolicyFields);
    return [
        (0, express_validator_1.param)("messagingPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Messaging Policy Id cannot be empty")
            .isMongoId()
            .withMessage("Messaging Policy Id needs to be a Database ID Key"),
    ];
};
exports.validateMessagingPolicyDelete = validateMessagingPolicyDelete;
const validateMessagingPoliciesUpdateMany = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("CommunicationPolicies Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("MessagingPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("MessagingPolicy Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("data.*.topic").optional().isString().trim().notEmpty().withMessage("Topic Name is required"),
        (0, express_validator_1.body)("data.*.QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("data.*.messageType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("data.*.policyType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("data.*.parameterIds").optional().isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.parameterIds.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid parameter Id is sent in parameterIds. Check the invalid Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.payloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.confPayloadFormat")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.commandType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.CommandType)).withMessage("Invalid CommandType"), // Assuming CommandType is a string enum
        (0, express_validator_1.body)("data.*.retain").optional().isBoolean(),
        (0, express_validator_1.body)("data.*.messageExpiry").optional().isInt(),
        (0, express_validator_1.body)("data.*.correlationData").optional().isString().trim(),
        (0, express_validator_1.body)("data.*.frequency").optional().isInt(),
        (0, express_validator_1.body)("data.*.isLoggedMessage").optional().isBoolean(),
    ];
};
exports.validateMessagingPoliciesUpdateMany = validateMessagingPoliciesUpdateMany;
const validateMessagingPoliciesDeleteMany = () => {
    let messagingPolicyFields = prisma_1.mongo.messagingPolicy.fields;
    let validFields = Object.keys(messagingPolicyFields);
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*").isString().isMongoId().notEmpty().isMongoId().withMessage("Invalid Item Id in Ids Array"),
    ];
};
exports.validateMessagingPoliciesDeleteMany = validateMessagingPoliciesDeleteMany;
const validateSessionConfigCreate = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("update").isArray().withMessage("Update must be an array of strings"),
        (0, express_validator_1.body)("update.*").isString().withMessage("Update Messages must be a non-empty string"),
        (0, express_validator_1.body)("start").notEmpty().isString().withMessage("Start Messages must be a non-empty string"),
        (0, express_validator_1.body)("stop").notEmpty().isString().withMessage("Stop Messages must be a non-empty string"),
        (0, express_validator_1.body)("timeout").optional().isNumeric().withMessage("Timeout must be a number, provide a number in seconds."),
    ];
};
exports.validateSessionConfigCreate = validateSessionConfigCreate;
const validateSessionConfigRead = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.param)("sessionConfigId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("SessionConfigId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("SessionConfigId Id needs to be a Database ID Key"),
    ];
};
exports.validateSessionConfigRead = validateSessionConfigRead;
const validateSessionConfigDelete = () => {
    return [
        (0, express_validator_1.param)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicyId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("CommunicationPolicy Id needs to be a Database ID Key")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid Communication Policy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.param)("sessionConfigId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("SessionConfigId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("SessionConfigId Id needs to be a Database ID Key"),
    ];
};
exports.validateSessionConfigDelete = validateSessionConfigDelete;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBZ0Q7QUFDaEQsd0JBQStIO0FBRS9ILHlFQUFpRTtBQUNqRSw4Q0FBMEM7QUFFbkMsTUFBTSxpQ0FBaUMsR0FBRyxHQUFHLEVBQUU7SUFDckQsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsNkNBQTZDLENBQUM7UUFDcEcsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLG9CQUFNLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsa0JBQWtCLENBQUM7UUFDcEgsSUFBQSx3QkFBSSxFQUFDLFlBQVksQ0FBQzthQUNoQixRQUFRLEVBQUU7YUFDVixJQUFJLEVBQUU7YUFDTixRQUFRLEVBQUU7YUFDVixTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMscUJBQXFCLENBQUM7YUFDbEMsTUFBTSxDQUFDLGtCQUFlLENBQUM7YUFDdkIsV0FBVyxDQUFDLDhGQUE4RixDQUFDO1FBQzdHLElBQUEsd0JBQUksRUFBQyxzQkFBc0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFNBQVMsRUFBRSxDQUFDLFdBQVcsQ0FBQyxpQ0FBaUMsQ0FBQztRQUNsRyxJQUFBLHdCQUFJLEVBQUMsa0JBQWtCLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMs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