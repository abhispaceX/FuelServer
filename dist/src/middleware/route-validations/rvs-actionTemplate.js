"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateActionTemplateParametersDeleteMany = exports.validateActionTemplateParametersReadMany = exports.validateActionTemplateParametersUpdateMany = exports.validateActionTemplateParametersCreateMany = exports.validateActionTemplateParameterDelete = exports.validateActionTemplateParameterRead = exports.validateActionTemplateParameterUpdate = exports.validateActionTemplateParameterCreate = exports.validateActionTemplatesDeleteMany = exports.validateActionTemplatesUpdateMany = exports.validateActionTemplatesReadMany = exports.validateActionTemplatesCreateMany = exports.validateDeviceTrigger = exports.validateActionTemplateTrigger = exports.validateActionTemplateDelete = exports.validateActionTemplateRead = exports.validateActionTemplateUpdate = exports.validateActionTemplateCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const index_1 = require("./index");
const validateActionTemplateCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
        (0, express_validator_1.body)("utterences").isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("messagingPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("messagingPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Messaging Policy Id"),
        (0, express_validator_1.body)("itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("type").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ParameterType)).withMessage("type must be a non-empty string"),
        (0, express_validator_1.body)("componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("actionTemplateType")
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ActionTemplateType))
            .withMessage("Invalid actionTemplateType"),
        (0, express_validator_1.body)("actionTemplateParameters").optional().isArray().withMessage("actionTemplateParameters should be an array"),
        (0, express_validator_1.body)("actionTemplateParameters.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("actionTemplateParameters.*.name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("actionTemplateParameters.*.value").optional(),
        (0, express_validator_1.body)("actionTemplateParameters.*.isParamsPredefined")
            .isBoolean()
            .notEmpty()
            .withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplateCreate = validateActionTemplateCreate;
const validateActionTemplateUpdate = () => {
    return [
        (0, express_validator_1.body)("name").optional().isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
        (0, express_validator_1.body)("utterences").optional().isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("messagingPolicyId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("messagingPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Messaging Policy Id"),
        (0, express_validator_1.body)("itemId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("actionTemplateType")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ActionTemplateType))
            .withMessage("Invalid actionTemplateType"),
        (0, express_validator_1.body)("type").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ParameterType)).withMessage("type must be a non-empty string"),
        (0, express_validator_1.body)("componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
    ];
};
exports.validateActionTemplateUpdate = validateActionTemplateUpdate;
const validateActionTemplateRead = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplate Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid ActionTemplate Id, This ActionTemplate Does not exist within Organization"),
    ];
};
exports.validateActionTemplateRead = validateActionTemplateRead;
const validateActionTemplateDelete = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplate Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
    ];
};
exports.validateActionTemplateDelete = validateActionTemplateDelete;
const validateActionTemplateTrigger = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplate Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
        (0, express_validator_1.param)("deviceId")
            .isString()
            .notEmpty()
            .withMessage("deviceId must be in string format")
            .isMongoId()
            .withMessage("DeviceId Id needs to be a Database ID Key")
            .custom(index_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization")
    ];
};
exports.validateActionTemplateTrigger = validateActionTemplateTrigger;
const validateDeviceTrigger = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .notEmpty()
            .withMessage("deviceId must be in string format")
            .isMongoId()
            .withMessage("DeviceId Id needs to be a Database ID Key")
            .custom(index_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization")
    ];
};
exports.validateDeviceTrigger = validateDeviceTrigger;
const validateActionTemplatesCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.utterences").isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.messagingPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("messagingPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Messaging Policy Id"),
        (0, express_validator_1.body)("data.*.itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.actionTemplateType")
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ActionTemplateType))
            .withMessage("Invalid actionTemplateType"),
        (0, express_validator_1.body)("data.*.type").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ParameterType)).withMessage("type must be a non-empty string"),
        (0, express_validator_1.body)("data.*.componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.actionTemplateParameters").optional().isArray().withMessage("actionTemplateParameters should be an array"),
        (0, express_validator_1.body)("data.*.actionTemplateParameters.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.actionTemplateParameters.*.name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("data.*.actionTemplateParameters.*.value").optional(),
        (0, express_validator_1.body)("data.*.actionTemplateParameters.*.isParamsPredefined")
            .isBoolean()
            .notEmpty()
            .withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplatesCreateMany = validateActionTemplatesCreateMany;
const validateActionTemplatesReadMany = () => {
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
exports.validateActionTemplatesReadMany = validateActionTemplatesReadMany;
const validateActionTemplatesUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id").isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.name").optional().isString().trim().notEmpty().withMessage("ActionTemplate Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.utterences").optional().isArray().notEmpty().withMessage("Utterences needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.*.isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
        (0, express_validator_1.body)("data.*.messagingPolicyId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("messagingPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Messaging Policy Id"),
        (0, express_validator_1.body)("data.*.itemId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Item Id")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.actionTemplateType")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ActionTemplateType))
            .withMessage("Invalid actionTemplateType"),
        (0, express_validator_1.body)("data.*.type").optional().isString().trim().notEmpty().isIn(Object.keys(mongoClient_1.$Enums.ParameterType)).withMessage("type must be a non-empty string"),
        (0, express_validator_1.body)("data.*.componentNumbers").optional().isArray().notEmpty().withMessage("componentNumbers needs to be an array and cannot be empty"),
    ];
};
exports.validateActionTemplatesUpdateMany = validateActionTemplatesUpdateMany;
const validateActionTemplatesDeleteMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid ActionTemplate Id in Ids Array"),
    ];
};
exports.validateActionTemplatesDeleteMany = validateActionTemplatesDeleteMany;
const validateActionTemplateParameterCreate = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("value").optional(),
        (0, express_validator_1.body)("isParamsPredefined").isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplateParameterCreate = validateActionTemplateParameterCreate;
const validateActionTemplateParameterUpdate = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("parameterId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("value").optional(),
        (0, express_validator_1.body)("isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplateParameterUpdate = validateActionTemplateParameterUpdate;
const validateActionTemplateParameterRead = () => {
    return [
        (0, express_validator_1.param)("actionTemplateParameterId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateParameter Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplateParameter Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid ActionTemplateParameter Id, This ActionTemplateParameter Does not exist within Organization"),
    ];
};
exports.validateActionTemplateParameterRead = validateActionTemplateParameterRead;
const validateActionTemplateParameterDelete = () => {
    return [
        (0, express_validator_1.param)("actionTemplateParameterId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateParameter Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplateParameter Id needs to be a Database ID Key")
            .withMessage("Unauthorized Request: Invalid ActionTemplateParameter Id, This ActionTemplateParameter Does not exist within Organization"),
    ];
};
exports.validateActionTemplateParameterDelete = validateActionTemplateParameterDelete;
const validateActionTemplateParametersCreateMany = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("data.*.value").optional(),
        (0, express_validator_1.body)("data.*.isParamsPredefined").isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplateParametersCreateMany = validateActionTemplateParametersCreateMany;
const validateActionTemplateParametersUpdateMany = () => {
    return [
        (0, express_validator_1.param)("actionTemplateId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ActionTemplateId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ActionTemplate Id needs to be a Database ID Key"),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.parameterId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in actionTemplateParameters")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.name").optional().isString().withMessage("Name must be a string").trim(),
        (0, express_validator_1.body)("data.*.value").optional(),
        (0, express_validator_1.body)("data.*.isParamsPredefined").optional().isBoolean().notEmpty().withMessage("isParamsPredefined needs to be boolean and cannot be empty"),
    ];
};
exports.validateActionTemplateParametersUpdateMany = validateActionTemplateParametersUpdateMany;
const validateActionTemplateParametersReadMany = () => {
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
exports.validateActionTemplateParametersReadMany = validateActionTemplateParametersReadMany;
const validateActionTemplateParametersDeleteMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid ActionTemplate Id in Ids Array"),
    ];
};
exports.validateActionTemplateParametersDeleteMany = validateActionTemplateParametersDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWFjdGlvblRlbXBsYXRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvcm91dGUtdmFsaWRhdGlvbnMvcnZzLWFjdGlvblRlbXBsYXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUFnRDtBQUNoRCx3QkFBb0U7QUFFcEUseUVBQWlFO0FBQ2pFLDhDQUEwQztBQUMxQyxtQ0FBd0M7QUFFakMsTUFBTSw0QkFBNEIsR0FBRyxHQUFHLEVBQUU7SUFDaEQsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsZ0RBQWdELENBQUM7UUFDdkcsSUFBQSx3QkFBSSxFQUFDLFlBQVksQ0FBQyxDQUFDLE9BQU8sRUFBRSxDQUFDLFFBQVEsRUFBRSxDQUFDLFdBQVcsQ0FBQyxxREFBcUQsQ0FBQztRQUMxRyxJQUFBLHdCQUFJLEVBQUMsbUJBQW1CLENBQUM7YUFDdkIsUUFBUSxFQUFFO2FBQ1YsSUFBSSxFQUFFO2FBQ04sUUFBUSxFQUFFO2FBQ1YsV0FBVyxDQUFDLCtDQUErQyxDQUFDO2FBQzVELFNBQVMsRUFBRTthQUNYLFdBQVcsQ0FBQyw2QkFBNkIsQ0FBQztRQUM1QyxJQUFBLHdCQUFJLEVBQUMsUUFBUSxDQUFDO2FBQ1osUUFBUSxFQUFFO2FBQ1YsSUFBSSxFQUFFO2FBQ04sUUFBUSxFQUFFO2FBQ1YsV0FBVyxDQUFDLG9DQUFvQyxDQUFDO2FBQ2pELFNBQVMsRUFBRTthQUNYLFdBQVcsQ0FBQyxpQkFBaUIsQ0FBQzthQUM5QixNQUFNLENBQUMsY0FBVyxDQUFDO2FBQ25CLFdBQVcsQ0FBQyxxRkFBcUYsQ0FBQztRQUNwRyxJQUFBLHdCQUFJLEVBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMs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