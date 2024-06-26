"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSessionConfigDelete = exports.validateSessionConfigRead = exports.validateSessionConfigCreate = exports.validateMessagingPoliciesDeleteMany = exports.validateMessagingPoliciesUpdateMany = exports.validateMessagingPolicyDelete = exports.validateMessagingPolicyUpdate = exports.validateMessagingPolicyRead = exports.validateMessagingPolicyCreateMany = exports.validateMessagingPolicyCreate = exports.validateCommunicationPoliciesDeleteMany = exports.validateCommunicationPolicyDelete = exports.validateCommunicationPoliciesUpdateMany = exports.validateCommunicationPolicyUpdate = exports.validateCommunicationPoliciesReadMany = exports.validateCommunicationPolicyRead = exports.validateCommunicationPoliciesCreateMany = exports.validateCommunicationPolicyCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateCommunicationPolicyCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().trim().notEmpty().withMessage("CommunicationPolicy name must not be empty"),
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
        (0, express_validator_1.body)("messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("centric").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.Centric)).withMessage("Invalid Centric Type"),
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
        (0, express_validator_1.body)("data.*.messageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.confMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.defaultConfMessage").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.centric").isString().optional().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.Centric)).withMessage("Invalid Centric Type"),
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
        (0, express_validator_1.body)("payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("centric").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.Centric)).withMessage("Invalid Centric Type"),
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
        (0, express_validator_1.body)("data.*.payloadCentricMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.payloadCentricConfMessageStructure").optional().isString().trim().notEmpty().withMessage("messageStructure array must not be empty"),
        (0, express_validator_1.body)("data.*.payloadCentricTopics").optional().isArray().notEmpty().withMessage("Topics needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.centric").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.Centric)).withMessage("Invalid Centric Type"),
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
        (0, express_validator_1.body)("isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
        (0, express_validator_1.body)("payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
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
            .custom(_1.isValidPayloadType)
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("isPreFilled").optional().isBoolean(),
        (0, express_validator_1.body)("headers")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Headers format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Headers format is Invalid!"),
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
        (0, express_validator_1.body)("data.*.isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
        (0, express_validator_1.body)("data.*.payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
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
            .custom(_1.isValidPayloadType)
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.isPreFilled").optional().isBoolean(),
        (0, express_validator_1.body)("data.*.headers")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Headers format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Headers format is Invalid!"),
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
        (0, express_validator_1.body)("isTopicUnique").optional().isBoolean().withMessage("isTopicUnique must be Boolean"),
        (0, express_validator_1.body)("payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
        (0, express_validator_1.body)("QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("messageType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("policyType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("parameterIds").optional().custom(_1.parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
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
            .custom(_1.isValidPayloadType)
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("headers")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Headers format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Headers format is Invalid!"),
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
        (0, express_validator_1.body)("data.*.payloadCentricTopic").optional().isString().trim().withMessage("Third Party Topic cannot be empty"),
        (0, express_validator_1.body)("data.*.QOS").optional().isInt().isIn([0, 1, 2, 3]).withMessage("QOS Needs to be an Integer 0-3, and is required."),
        (0, express_validator_1.body)("data.*.messageType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid MessageType"), // Assuming MessageType is a string enum
        (0, express_validator_1.body)("data.*.policyType").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.PolicyType)).withMessage("Invalid PolicyType"), // Assuming PolicyType is a string enum
        (0, express_validator_1.body)("data.*.parameterIds").optional().custom(_1.parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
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
            .custom(_1.isValidPayloadType)
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.headers")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Headers format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Headers format is Invalid!"),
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
        (0, express_validator_1.body)("updates").isArray().withMessage("Update must be an array of strings"),
        (0, express_validator_1.body)("updates.*").isString().withMessage("Update Messages must be a non-empty string"),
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBZ0Q7QUFDaEQsd0JBQTBLO0FBRTFLLHlFQUFpRTtBQUNqRSw4Q0FBMEM7QUFFbkMsTUFBTSxpQ0FBaUMsR0FBRyxHQUFHLEVBQUU7SUFDckQsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsNENBQTRDLENBQUM7UUFDbkcsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLG9CQUFNLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsa0JBQWtCLENBQUM7UUFDcEgsSUFBQSx3QkFBSSxFQUFDLFlBQVksQ0FBQzthQUNoQixRQUFRLEVBQUU7YUFDVixJQUFJLEVBQUU7YUFDTixRQUFRLEVBQUU7YUFDVixTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMscUJBQXFCLENBQUM7YUFDbEMsTUFBTSxDQUFDLGtCQUFlLENBQUM7YUFDdkIsV0FBVyxDQUFDLDhGQUE4RixDQUFDO1FBQzdHLElBQUEsd0JBQUksRUFBQyxzQkFBc0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFNBQVMsRUFBRSxDQUFDLFdBQVcsQ0FBQyxpQ0FBaUMsQ0FBQztRQUNsRyxJQUFBLHdCQUFJLEVBQUMsa0JBQWtCLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUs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