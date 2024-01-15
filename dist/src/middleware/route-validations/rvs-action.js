"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateActionsDeleteMany = exports.validateActionsUpdateMany = exports.validateActionsReadMany = exports.validateActionsCreateMany = exports.validateActionDelete = exports.validateActionUpdate = exports.validateActionRead = exports.validateActionCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateActionCreate = () => {
    return [
        (0, express_validator_1.body)("action").isArray().notEmpty().withMessage("Action array must not be empty"),
        (0, express_validator_1.body)("action.*.topic").isString().trim().notEmpty().withMessage("Topic must be a non-empty string"),
        (0, express_validator_1.body)("action.*.payload").isObject().withMessage("Payload must be a non-empty object"),
        (0, express_validator_1.body)("action.*.options").optional().isObject().withMessage("Options must be a non-empty string"),
        (0, express_validator_1.body)("action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
        (0, express_validator_1.body)("action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
        (0, express_validator_1.body)("action.*.options.messageExpiry")
            .optional()
            .isInt()
            .withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
        (0, express_validator_1.body)("isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
        (0, express_validator_1.body)("isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
        (0, express_validator_1.body)("accountId")
            .optional()
            .isString()
            .withMessage("AccountId must be a string")
            .trim()
            .custom(_1.isAccountValid)
            .withMessage("Unauthorized Request: Invalid Account Id, This Account Does not exist within Organization"),
        (0, express_validator_1.body)("actionType").optional().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid ActionType"),
        (0, express_validator_1.body)("metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
    ];
};
exports.validateActionCreate = validateActionCreate;
const validateActionRead = () => {
    return [
        (0, express_validator_1.param)("actionId")
            .notEmpty()
            .trim()
            .isString()
            .withMessage("ActionId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Action Id needs to be a Database ID Key"),
    ];
};
exports.validateActionRead = validateActionRead;
const validateActionUpdate = () => {
    return [
        (0, express_validator_1.param)("actionId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Action Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Action Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("status").optional().isBoolean().withMessage("status must be a boolean"),
        (0, express_validator_1.body)("isUserGenerated").optional().isBoolean().withMessage("isUserGenerated must be a boolean"),
        (0, express_validator_1.body)("isAutomated").optional().isBoolean().withMessage("isAutomated must be a boolean"),
        (0, express_validator_1.body)("isValid").optional().isBoolean().withMessage("isValid must be a boolean"),
        (0, express_validator_1.body)("metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
    ];
};
exports.validateActionUpdate = validateActionUpdate;
const validateActionDelete = () => {
    return [
        (0, express_validator_1.param)("actionId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("actionId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("actionId needs to be a Database ID Key"),
    ];
};
exports.validateActionDelete = validateActionDelete;
const validateActionsCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Actions Array must not be Empty"),
        (0, express_validator_1.body)("data.*.action").isArray().notEmpty().withMessage("Action array must not be empty"),
        (0, express_validator_1.body)("data.*.action.*.topic").isString().trim().notEmpty().withMessage("Topic must be a non-empty string"),
        (0, express_validator_1.body)("data.*.action.*.payload").isObject().notEmpty().withMessage("Payload must be a non-empty object"),
        (0, express_validator_1.body)("data.*.action.*.options").optional().isObject().withMessage("Options must be a non-empty object"),
        (0, express_validator_1.body)("data.*.action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
        (0, express_validator_1.body)("data.*.action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
        (0, express_validator_1.body)("data.*.action.*.options.messageExpiry")
            .optional()
            .isInt()
            .withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
        (0, express_validator_1.body)("data.*.isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
        (0, express_validator_1.body)("data.*.isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
        (0, express_validator_1.body)("data.*.accountId")
            .optional()
            .isString()
            .withMessage("AccountId must be a string")
            .trim()
            .custom(_1.isAccountValid)
            .withMessage("Unauthorized Request: Invalid Account Id, This Account Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.actionType").optional().isIn(Object.keys(mongoClient_1.$Enums.MessageType)).withMessage("Invalid ActionType"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
    ];
};
exports.validateActionsCreateMany = validateActionsCreateMany;
const validateActionsReadMany = () => {
    let actionFields = prisma_1.mongo.action.fields;
    let validFields = Object.keys(actionFields);
    return [
        (0, express_validator_1.body)("where")
            .isObject()
            .notEmpty()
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
            .notEmpty()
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
            .notEmpty()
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
exports.validateActionsReadMany = validateActionsReadMany;
const validateActionsUpdateMany = () => {
    let actionFields = prisma_1.mongo.action.fields;
    let validFields = Object.keys(actionFields);
    return [
        (0, express_validator_1.body)("where")
            .isObject()
            .notEmpty()
            .withMessage("Where needs to be an object and cannot be empty")
            .custom((object) => {
            if (Object.keys(object).length === 0) {
                return false;
            }
            return (0, _1.objectFieldCheck)(object, validFields);
        })
            .withMessage("Invalid Fields in Where clause, please review schema."),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Data Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionId must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionId Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("data.*.status").optional().isBoolean().withMessage("status must be a boolean"),
        (0, express_validator_1.body)("data.*.isUserGenerated").optional().isBoolean().withMessage("isUserGenerated must be a boolean"),
        (0, express_validator_1.body)("data.*.isAutomated").optional().isBoolean().withMessage("isAutomated must be a boolean"),
        (0, express_validator_1.body)("data.*.isValid").optional().isBoolean().withMessage("isValid must be a boolean"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
    ];
};
exports.validateActionsUpdateMany = validateActionsUpdateMany;
const validateActionsDeleteMany = () => {
    let actionFields = prisma_1.mongo.action.fields;
    let validFields = Object.keys(actionFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*").isString().trim().notEmpty().isMongoId().withMessage("Invalid Action Id in Ids Array"),
    ];
};
exports.validateActionsDeleteMany = validateActionsDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWFjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL3JvdXRlLXZhbGlkYXRpb25zL3J2cy1hY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQWdEO0FBQ2hELHdCQUFxRDtBQUVyRCx5RUFBaUU7QUFDakUsOENBQTBDO0FBRW5DLE1BQU0sb0JBQW9CLEdBQUcsR0FBRyxFQUFFO0lBQ3hDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsUUFBUSxDQUFDLENBQUMsT0FBTyxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLGdDQUFnQyxDQUFDO1FBQ2pGLElBQUEsd0JBQUksRUFBQyxnQkFBZ0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQyxrQ0FBa0MsQ0FBQztRQUNuRyxJQUFBLHdCQUFJLEVBQUMsa0JBQWtCLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsb0NBQW9DLENBQUM7UUFDckYsSUFBQSx3QkFBSSxFQUFDLGtCQUFrQixDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLG9DQUFvQyxDQUFDO1FBQ2hHLElBQUEsd0JBQUksRUFBQyxzQkFBc0IsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLDJEQUEyRCxDQUFDO1FBQ25JLElBQUEsd0JBQUksRUFBQyx5QkFBeUIsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFNBQVMsRUFBRSxDQUFDLFdBQVcsQ0FBQyxvQ0FBb0MsQ0FBQztRQUN4RyxJQUFBLHdCQUFJLEVBQUMsZ0NBQWdDLENBQUM7YUFDcEMsUUFBUSxFQUFFO2FBQ1YsS0FBSyxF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