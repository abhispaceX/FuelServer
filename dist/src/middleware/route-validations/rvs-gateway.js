"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateGatewaysDeleteMany = exports.validateGatewaysUpdateMany = exports.validateGatewaysReadMany = exports.validateGatewaysCreateMany = exports.validateGatewayDelete = exports.validateGatewayRead = exports.validateGatewayUpdate = exports.validateGatewayCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateGatewayCreate = () => {
    return [
        (0, express_validator_1.body)("gatewayName").isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
        (0, express_validator_1.body)("itemName").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
        (0, express_validator_1.body)("primaryItemId")
            .optional()
            .isString()
            .trim()
            .withMessage("Primary Item Id must be a string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("connectionProtocol").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("metadata").optional().isObject(),
        (0, express_validator_1.body)("tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
    ];
};
exports.validateGatewayCreate = validateGatewayCreate;
const validateGatewayUpdate = () => {
    return [
        (0, express_validator_1.param)("gatewayId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Gateway Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Gateway Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
        (0, express_validator_1.body)("communicationPolicyId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("connectionProtocol").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("description").optional().optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("metadata").optional().isObject(),
        (0, express_validator_1.body)("tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
    ];
};
exports.validateGatewayUpdate = validateGatewayUpdate;
const validateGatewayRead = () => {
    return [
        (0, express_validator_1.param)("gatewayId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Gateway Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Gateway Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Organization"),
    ];
};
exports.validateGatewayRead = validateGatewayRead;
const validateGatewayDelete = () => {
    return [
        (0, express_validator_1.param)("gatewayId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Gateway Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Gateway Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Organization"),
    ];
};
exports.validateGatewayDelete = validateGatewayDelete;
const validateGatewaysCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.gatewayName").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.ItemName").isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.primaryItemId")
            .optional()
            .isString()
            .trim()
            .withMessage("Primary Item Id must be a string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.connectionProtocol").isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ProtocolType)).withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject(),
        (0, express_validator_1.body)("data.*.tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
    ];
};
exports.validateGatewaysCreateMany = validateGatewaysCreateMany;
const validateGatewaysReadMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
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
exports.validateGatewaysReadMany = validateGatewaysReadMany;
const validateGatewaysUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").optional().isString().trim().notEmpty().withMessage("Gateway Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.communicationPolicyId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.connectionProtocol")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ProtocolType))
            .withMessage("Invalid Protocol"),
        (0, express_validator_1.body)("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject(),
        (0, express_validator_1.body)("data.*.tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
    ];
};
exports.validateGatewaysUpdateMany = validateGatewaysUpdateMany;
const validateGatewaysDeleteMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Gateway Id in Ids Array")
            .withMessage("Unauthorized Request: Invalid Gateway Id, This Gateway Does not exist within Organization"),
    ];
};
exports.validateGatewaysDeleteMany = validateGatewaysDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWdhdGV3YXkuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtZ2F0ZXdheS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBZ0Q7QUFDaEQsd0JBQThFO0FBRTlFLHlFQUFpRTtBQUNqRSw4Q0FBMEM7QUFFbkMsTUFBTSxxQkFBcUIsR0FBRyxHQUFHLEVBQUU7SUFDekMsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMseUNBQXlDLENBQUM7UUFDdkcsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQyxzQ0FBc0MsQ0FBQztRQUNqRyxJQUFBLHdCQUFJLEVBQUMsZUFBZSxDQUFDO2FBQ25CLFFBQVEsRUFBRTthQUNWLFFBQVEsRUFBRTthQUNWLElBQUksRUFBRTthQUNOLFdBQVcsQ0FBQyxrQ0FBa0MsQ0FBQzthQUMvQyxTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMsaUJBQWlCLENBQUM7YUFDOUIsTUFBTSxDQUFDLGNBQVcsQ0FBQzthQUNuQixXQUFXLENBQUMscUZBQXFGLENBQUM7UUFDcEcsSUFBQSx3QkFBSSxFQUFDLHVCQUF1QixDQUFDO2FBQzNCLFFBQVEsRUFBRTthQUNWLElBQUksRUFBRTthQUNOLFFBQVEsRUFBRTthQUNWLFdBQVcsQ0FBQyxtREFBbUQsQ0FBQzthQUNoRSxTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMsaUNBQWlDLENBQUM7YUFDOUMsTUFBTSxDQUFDLDZCQUEwQixDQUFDO2FBQ2xDLFdBQVcsQ0FBQyxvSEFBb0gsQ0FBQztRQUNuSSxJQUFBLHdCQUFJLEVBQUMsb0JBQW9CLENBQUMsQ0FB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