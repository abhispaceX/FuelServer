"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMessagingPoliciesDeleteMany = exports.validateMessagingPoliciesUpdateMany = exports.validateMessagingPolicyDelete = exports.validateMessagingPolicyUpdate = exports.validateMessagingPolicyRead = exports.validateMessagingPolicyCreateMany = exports.validateMessagingPolicyCreate = exports.validateCommunicationPoliciesDeleteMany = exports.validateCommunicationPolicyDelete = exports.validateCommunicationPoliciesUpdateMany = exports.validateCommunicationPolicyUpdate = exports.validateCommunicationPoliciesReadMany = exports.validateCommunicationPolicyRead = exports.validateCommunicationPoliciesCreateMany = exports.validateCommunicationPolicyCreate = void 0;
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
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Payload format is sent Empty!")
            .custom(_1.isValidPayload)
            .withMessage("Payload format is Invalid!"),
        (0, express_validator_1.body)("data.*.confPayloadFormat")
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
            .withMessage("MessagingPolicy Id needs to be a Database ID Key")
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWNvbW11bmljYXRpb25Qb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtY29tbXVuaWNhdGlvblBvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBZ0Q7QUFDaEQsd0JBQW9IO0FBRXBILHlFQUFpRTtBQUNqRSw4Q0FBMEM7QUFFbkMsTUFBTSxpQ0FBaUMsR0FBRyxHQUFHLEVBQUU7SUFDckQsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsNkNBQTZDLENBQUM7UUFDcEcsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLG9CQUFNLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsa0JBQWtCLENBQUM7UUFDcEgsSUFBQSx3QkFBSSxFQUFDLFlBQVksQ0FBQzthQUNoQixRQUFRLEVBQUU7YUFDVixJQUFJLEVBQUU7YUFDTixRQUFRLEVBQUU7YUFDVixTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMscUJBQXFCLENBQUM7YUFDbEMsTUFBTSxDQUFDLGtCQUFlLENBQUM7YUFDdkIsV0FBVyxDQUFDLDhGQUE4RixDQUFDO1FBQzdHLElBQUEsd0JBQUksRUFBQyxzQkFBc0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFNBQVMsRUFBRSxDQUFDLFdBQVcsQ0FBQyxpQ0FBaUMsQ0FBQztRQUNsRyxJQUFBLHdCQUFJLEVBQUMsa0JBQWtCLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMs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