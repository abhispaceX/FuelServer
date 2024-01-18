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
        (0, express_validator_1.body)("parameterIds").optional().custom(_1.parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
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
        (0, express_validator_1.body)("data.*.parameterIds").optional().custom(_1.parameterIdsTypeCheck).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWl0ZW1UeXBlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvcm91dGUtdmFsaWRhdGlvbnMvcnZzLWl0ZW1UeXBlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUFnRDtBQUNoRCx3QkFBNEg7QUFFNUgsOENBQTBDO0FBRW5DLE1BQU0sc0JBQXNCLEdBQUcsR0FBRyxFQUFFO0lBQzFDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLDJDQUEyQyxDQUFDLENBQUMsSUFBSSxFQUFFO1FBQ2xHLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUM7YUFDZCxRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMsc0NBQXNDLENBQUM7YUFDbkQsSUFBSSxFQUFFO2FBQ04sTUFBTSxDQUFDLGVBQVksQ0FBQzthQUNwQixXQUFXLENBQUMsd0NBQXdDLENBQUM7YUFDckQsTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLHlGQUF5RixDQUFDO1FBQ3hHLElBQUEsd0JBQUksRUFBQyxhQUFhLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMsK0JBQStCLENBQUMsQ0FBQyxJQUFJLEVBQUU7UUFDN0YsSUFBQSx3QkFBSSxFQUFDLGNBQWMsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDLFdBQVcsQ0FBQyx5Q0FBeUMsQ0FBQztRQUNoRyxJQUFBLHdCQUFJLEVBQUMsZ0JBQWdCLENBQUM7YUFDcEIsUUFBUSxFQUFFO2FBQ1YsU0FBUyxFQUFFO2FBQ1gsUUFBUSxFQUFFO2FBQ1YsUUFBUSxFQUFFO2FBQ1YsSUFBSSxFQUFFO2FBQ04sV0FBVyxDQUFDLDBFQUEwRSxDQUFDO2FBQ3ZGLE1BQU0sQ0FBQyxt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