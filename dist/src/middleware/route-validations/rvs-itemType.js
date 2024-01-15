"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateItemTypesDeleteMany = exports.validateItemTypesUpdateMany = exports.validateItemTypesReadMany = exports.validateItemTypesCreateMany = exports.validateItemTypeDelete = exports.validateItemTypeUpdate = exports.validateItemTypeRead = exports.validateItemTypeCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const prisma_1 = require("../../data/prisma");
const validateItemTypeCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("vendorId")
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isPostgresId)
            .withMessage("Vendor Id should be a valid PostgresId")
            .custom(_1.isVendorValid)
            .withMessage("Unauthorized Request: Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("description").optional().isString().withMessage("Invalid Item Type Description").trim(),
        (0, express_validator_1.body)("parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
        (0, express_validator_1.body)("parameterIds.*")
            .optional()
            .isMongoId()
            .isString()
            .notEmpty()
            .trim()
            .withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateItemTypeCreate = validateItemTypeCreate;
const validateItemTypeRead = () => {
    return [
        (0, express_validator_1.param)("itemTypeId")
            .isString()
            .notEmpty()
            .withMessage("ItemType Id Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ItemType Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Organization"),
    ];
};
exports.validateItemTypeRead = validateItemTypeRead;
const validateItemTypeUpdate = () => {
    return [
        (0, express_validator_1.body)("name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("description").optional().isString().withMessage("Invalid Item Type Description").trim(),
        (0, express_validator_1.body)("parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
        (0, express_validator_1.body)("parameterIds.*")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateItemTypeUpdate = validateItemTypeUpdate;
const validateItemTypeDelete = () => {
    return [
        (0, express_validator_1.param)("itemTypeId")
            .isString()
            .notEmpty()
            .withMessage("ItemType Id Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("ItemType Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Organization"),
    ];
};
exports.validateItemTypeDelete = validateItemTypeDelete;
const validateItemTypesCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("data.*.vendorId")
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isPostgresId)
            .withMessage("Vendor Id should be a valid PostgresId")
            .custom(_1.isVendorValid)
            .withMessage("Unauthorized Request: Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.description").optional().isString().withMessage("Invalid Item Type Description").trim(),
        (0, express_validator_1.body)("data.*.parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
        (0, express_validator_1.body)("data.*.parameterIds.*")
            .optional()
            .isString()
            .isMongoId()
            .notEmpty()
            .trim()
            .withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateItemTypesCreateMany = validateItemTypesCreateMany;
const validateItemTypesReadMany = () => {
    let itemTypeFields = prisma_1.mongo.itemType.fields;
    let validFields = Object.keys(itemTypeFields);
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
exports.validateItemTypesReadMany = validateItemTypesReadMany;
const validateItemTypesUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .isMongoId()
            .notEmpty()
            .withMessage("Item Type Id must be a non-empty string")
            .trim()
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("data.*.description").optional().isString().withMessage("Invalid Item Type Description").trim(),
        (0, express_validator_1.body)("data.*.parameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
        (0, express_validator_1.body)("data.*.parameterIds.*")
            .optional()
            .isMongoId()
            .isString()
            .notEmpty()
            .trim()
            .withMessage("The values in Parameter Ids must be a string containing the Parameter Id")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateItemTypesUpdateMany = validateItemTypesUpdateMany;
const validateItemTypesDeleteMany = () => {
    let itemTypeFields = prisma_1.mongo.itemType.fields;
    let validFields = Object.keys(itemTypeFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .isMongoId()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Item Id in Ids Array")
            .custom(_1.isItemTypeValid)
            .withMessage("Unauthorized Request: Invalid ItemType Id, This ItemType Does not exist within Organization"),
    ];
};
exports.validateItemTypesDeleteMany = validateItemTypesDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWl0ZW1UeXBlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvcm91dGUtdmFsaWRhdGlvbnMvcnZzLWl0ZW1UeXBlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUFnRDtBQUNoRCx3QkFBcUc7QUFFckcsOENBQTBDO0FBRW5DLE1BQU0sc0JBQXNCLEdBQUcsR0FBRyxFQUFFO0lBQzFDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLDJDQUEyQyxDQUFDLENBQUMsSUFBSSxFQUFFO1FBQ2xHLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUM7YUFDZCxRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMsc0NBQXNDLENBQUM7YUFDbkQsSUFBSSxFQUFFO2FBQ04sTUFBTSxDQUFDLGVBQVksQ0FBQzthQUNwQixXQUFXLENBQUMsd0NBQXdDLENBQUM7YUFDckQsTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLHlGQUF5RixDQUFDO1FBQ3hHLElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsK0JBQStCLENBQUMsQ0FBQyxJQUFJLEVBQUU7UUFDN0YsSUFBQSx3QkFBSSxFQUFDLGNBQWMsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDLFdBQVcsQ0FBQyx5Q0FBeUMsQ0FBQztRQUNoRyxJQUFBLHdCQUFJLEVBQUMsZ0JBQWdCLENBQUM7YUFDcEIsUUFBUSxFQUFFO2FBQ1YsU0FBUyxFQUFFO2FBQ1gsUUFBUSxFQUFFO2FBQ1YsUUFBUSxFQUFFO2FBQ1YsSUFBSSxFQUFFO2FBQ04sV0FBVyxDQUFDLDBFQUEwRSxDQUFDO2FBQ3ZGLE1BQU0sQ0FBQyxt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