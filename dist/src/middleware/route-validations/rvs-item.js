"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateItemsDeleteMany = exports.validateItemsUpdateMany = exports.validateItemsReadMany = exports.validateItemsCreateMany = exports.validateItemDelete = exports.validateItemRead = exports.validateItemUpdate = exports.validateItemCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateItemCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
        (0, express_validator_1.body)("communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
        (0, express_validator_1.body)("image")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Image URL must be a non-empty string")
            .isURL()
            .withMessage("Image URL is Invalid")
            .custom(_1.isS3Url)
            .withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
        (0, express_validator_1.body)("isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
        (0, express_validator_1.body)("metadata").optional().isObject(),
        (0, express_validator_1.body)("tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
        (0, express_validator_1.body)("componentCount")
            .optional()
            .isNumeric()
            .withMessage("Component Count must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Count must be between 1 and 20"),
        (0, express_validator_1.body)("parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
        (0, express_validator_1.body)("parameterConfiguration.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in Parameter Configuration")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
        (0, express_validator_1.body)("parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
        (0, express_validator_1.body)("parameterConfiguration.*.type")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ParameterType))
            .withMessage("Type sent is invalid, in parameter configuration."),
        (0, express_validator_1.body)("parameterConfiguration.*.componentNumber")
            .optional()
            .isNumeric()
            .withMessage("Component Number must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Component Number must be between 1 and 20"),
    ];
};
exports.validateItemCreate = validateItemCreate;
const validateItemUpdate = () => {
    return [
        (0, express_validator_1.param)("itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Item Id needs to be a Database ID Key")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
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
        (0, express_validator_1.body)("description").optional().optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("itemCode").optional().optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
        (0, express_validator_1.body)("image")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Image URL must be a non-empty string")
            .isURL()
            .withMessage("Image URL is Invalid")
            .custom(_1.isS3Url)
            .withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
        (0, express_validator_1.body)("isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
        (0, express_validator_1.body)("metadata").optional().isObject(),
        (0, express_validator_1.body)("tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
        (0, express_validator_1.body)("componentCount")
            .optional()
            .isNumeric()
            .withMessage("Component Count must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Count must be between 1 and 20"),
        (0, express_validator_1.body)("parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
        (0, express_validator_1.body)("parameterConfiguration.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in Parameter Configuration")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
        (0, express_validator_1.body)("parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
        (0, express_validator_1.body)("parameterConfiguration.*.type")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ParameterType))
            .withMessage("Type sent is invalid, in parameter configuration."),
        (0, express_validator_1.body)("parameterConfiguration.*.componentNumber")
            .optional()
            .isNumeric()
            .withMessage("Component Number must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Component Number must be between 1 and 20"),
    ];
};
exports.validateItemUpdate = validateItemUpdate;
const validateItemRead = () => {
    return [
        (0, express_validator_1.param)("itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Item Id needs to be a Database ID Key")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
    ];
};
exports.validateItemRead = validateItemRead;
const validateItemDelete = () => {
    return [
        (0, express_validator_1.param)("itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Item Id needs to be a Database ID Key")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
    ];
};
exports.validateItemDelete = validateItemDelete;
const validateItemsCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.communicationPolicyId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("CommunicationPolicy Id must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid Communication Policy Id")
            .custom(_1.isCommunicationPolicyValid)
            .withMessage("Unauthorized Request: Invalid CommunicationPolicy Id, This Communication Policy Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("data.*.itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.image")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Image URL must be a non-empty string")
            .isURL()
            .withMessage("Image URL is Invalid")
            .custom(_1.isS3Url)
            .withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
        (0, express_validator_1.body)("data.*.isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject(),
        (0, express_validator_1.body)("data.*.tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
        (0, express_validator_1.body)("data.*.componentCount")
            .optional()
            .isNumeric()
            .withMessage("Component Count must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Count must be between 1 and 20"),
        (0, express_validator_1.body)("data.*.parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in Parameter Configuration")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.type")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ParameterType))
            .withMessage("Type sent is invalid, in parameter configuration."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.componentNumber")
            .optional()
            .isNumeric()
            .withMessage("Component Number must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Component Number must be between 1 and 20"),
    ];
};
exports.validateItemsCreateMany = validateItemsCreateMany;
const validateItemsReadMany = () => {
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
exports.validateItemsReadMany = validateItemsReadMany;
const validateItemsUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").optional().isString().trim().notEmpty().withMessage("Item Name must be a non-empty string"),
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
        (0, express_validator_1.body)("data.*.description").optional().isString().trim().withMessage("Invalid Item Description"),
        (0, express_validator_1.body)("data.*.itemCode").optional().isString().trim().notEmpty().withMessage("Item Code Name must be a non-empty string"),
        (0, express_validator_1.body)("data.*.image")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Image URL must be a non-empty string")
            .isURL()
            .withMessage("Image URL is Invalid")
            .custom(_1.isS3Url)
            .withMessage("Image URL must be a S3 URL, provided by Lighthouse."),
        (0, express_validator_1.body)("data.*.isSecure").optional().isBoolean().withMessage("isSecure flag must be a boolean type."),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject(),
        (0, express_validator_1.body)("data.*.tags")
            .optional()
            .isArray()
            .withMessage("Tags Field needs be an Array of objects like so: [{key: string, value: string}, {key: string, value: string}]"),
        (0, express_validator_1.body)("data.*.tags.*").isObject().withMessage("Tag needs to be an Object in the format of {key: string, value: string}"),
        (0, express_validator_1.body)("data.*.tags.*.key").isString().trim().notEmpty().withMessage("Tag Key cannot be empty"),
        (0, express_validator_1.body)("data.*.tags.*.value").isString().trim().notEmpty().withMessage("Tag Value cannot be empty"),
        (0, express_validator_1.body)("data.*.componentCount")
            .optional()
            .isNumeric()
            .withMessage("Component Count must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Count must be between 1 and 20"),
        (0, express_validator_1.body)("data.*.parameterConfiguration").optional().isArray().withMessage("Parameter Configuration should be an array"),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.parameterId")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in Parameter Configuration")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.pins").optional().isArray().withMessage("Pins should be an array in Parameter Configuration."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.pins.*").isNumeric().withMessage("All values inside pins array should be number."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.type")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ParameterType))
            .withMessage("Type sent is invalid, in parameter configuration."),
        (0, express_validator_1.body)("data.*.parameterConfiguration.*.componentNumber")
            .optional()
            .isNumeric()
            .withMessage("Component Number must be a number")
            .isInt({ min: 1, max: 20 })
            .withMessage("Component Number must be between 1 and 20"),
    ];
};
exports.validateItemsUpdateMany = validateItemsUpdateMany;
const validateItemsDeleteMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Item Id in Ids Array")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
    ];
};
exports.validateItemsDeleteMany = validateItemsDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWl0ZW0uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbWlkZGxld2FyZS9yb3V0ZS12YWxpZGF0aW9ucy9ydnMtaXRlbS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx5REFBZ0Q7QUFDaEQsd0JBQXlHO0FBRXpHLHlFQUFpRTtBQUNqRSw4Q0FBMEM7QUFFbkMsTUFBTSxrQkFBa0IsR0FBRyxHQUFHLEVBQUU7SUFDdEMsT0FBTztRQUNOLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsc0NBQXNDLENBQUM7UUFDN0YsSUFBQSx3QkFBSSxFQUFDLHVCQUF1QixDQUFDO2FBQzNCLFFBQVEsRUFBRTthQUNWLElBQUksRUFBRTthQUNOLFFBQVEsRUFBRTthQUNWLFdBQVcsQ0FBQyxtREFBbUQsQ0FBQzthQUNoRSxTQUFTLEVBQUU7YUFDWCxXQUFXLENBQUMsaUNBQWlDLENBQUM7YUFDOUMsTUFBTSxDQUFDLDZCQUEwQixDQUFDO2FBQ2xDLFdBQVcsQ0FBQyxvSEFBb0gsQ0FBQztRQUNuSSxJQUFBLHdCQUFJLEVBQUMsYUFBYSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsV0FBVyxDQUFDLDBCQUEwQixDQUFDO1FBQ3hGLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsMkNBQTJDLENBQUM7UUFDakgsSUFBQSx3QkFBSSxFQUFDLE9BQU8sQ0FBQzthQUNYLFFBQVEsRUFBRTthQUNWLFFBQVEsRUFBRTthQUNWLElBQUksRUFBRTthQUNOLFFBQVEsRUFBRTthQUNWLFdBQVcsQ0FBQyxzQ0FBc0MsQ0FBQzthQUNuRCxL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