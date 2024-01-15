"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParametersDeleteMany = exports.validateParametersUpdateMany = exports.validateParametersReadMany = exports.validateParametersCreateMany = exports.validateParameterDelete = exports.validateParameterUpdate = exports.validateParameterRead = exports.validateParameterCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateParameterCreate = () => {
    return [
        (0, express_validator_1.body)("name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("type").isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.VariableType)).withMessage("Invalid Variable Type"),
        (0, express_validator_1.body)("vendorId")
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isVendorValid)
            .withMessage("Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("value").optional(),
        (0, express_validator_1.body)("pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
        (0, express_validator_1.body)("pinType").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.PinType)).withMessage("Invalid PinType"),
    ];
};
exports.validateParameterCreate = validateParameterCreate;
const validateParameterRead = () => {
    return [
        (0, express_validator_1.param)("parameterId")
            .isString()
            .notEmpty()
            .withMessage("Parameter Id Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Parameter Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isParameterValid).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateParameterRead = validateParameterRead;
const validateParameterUpdate = () => {
    return [
        (0, express_validator_1.param)("parameterId")
            .isString()
            .notEmpty()
            .withMessage("Parameter Id Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Parameter Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isParameterValid).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("type").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.VariableType)).withMessage("Invalid Variable Type"),
        (0, express_validator_1.body)("vendorId")
            .optional()
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isVendorValid)
            .withMessage("Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("value").optional(),
        (0, express_validator_1.body)("pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
        (0, express_validator_1.body)("pinType").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.PinType)).withMessage("Invalid PinType"),
    ];
};
exports.validateParameterUpdate = validateParameterUpdate;
const validateParameterDelete = () => {
    return [
        (0, express_validator_1.param)("parameterId")
            .isString()
            .notEmpty()
            .withMessage("Parameter Id Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Parameter Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isParameterValid).withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateParameterDelete = validateParameterDelete;
const validateParametersCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
        (0, express_validator_1.body)("data.*.name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("data.*.type").isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.VariableType)).withMessage("Invalid Variable Type"),
        (0, express_validator_1.body)("data.*.vendorId")
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isVendorValid)
            .withMessage("Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.value").optional(),
        (0, express_validator_1.body)("data.*.pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
        (0, express_validator_1.body)("data.*.pinType").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.PinType)).withMessage("Invalid PinType"),
    ];
};
exports.validateParametersCreateMany = validateParametersCreateMany;
const validateParametersReadMany = () => {
    let parameterFields = prisma_1.mongo.parameter.fields;
    let validFields = Object.keys(parameterFields);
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
exports.validateParametersReadMany = validateParametersReadMany;
const validateParametersUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .notEmpty()
            .withMessage("ParameterId Parameter must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Parameter Id needs to be a Database ID Key")
            .trim()
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
        (0, express_validator_1.body)("data.*.type").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.VariableType)).withMessage("Invalid Variable Type"),
        (0, express_validator_1.body)("data.*.vendorId")
            .optional()
            .isString()
            .notEmpty()
            .withMessage("Vendor Id must be a non-empty string")
            .trim()
            .custom(_1.isVendorValid)
            .withMessage("Unauthorized Request: Invalid Vendor Id, This Vendor Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.value").optional(),
        (0, express_validator_1.body)("data.*.pinCount").optional().isNumeric().withMessage("Pin Count must be a Number"),
        (0, express_validator_1.body)("data.*.pinType").optional().isString().notEmpty().trim().isIn(Object.keys(mongoClient_1.$Enums.PinType)).withMessage("Invalid PinType"),
    ];
};
exports.validateParametersUpdateMany = validateParametersUpdateMany;
const validateParametersDeleteMany = () => {
    let parameterFields = prisma_1.mongo.parameter.fields;
    let validFields = Object.keys(parameterFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Parameter Id in Ids Array")
            .custom(_1.isParameterValid)
            .withMessage("Unauthorized Request: Invalid Parameter Id, This Parameter Does not exist within Organization"),
    ];
};
exports.validateParametersDeleteMany = validateParametersDeleteMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLXBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL3JvdXRlLXZhbGlkYXRpb25zL3J2cy1wYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQWdEO0FBQ2hELHdCQUFzRTtBQUV0RSx5RUFBaUU7QUFDakUsOENBQTBDO0FBRW5DLE1BQU0sdUJBQXVCLEdBQUcsR0FBRyxFQUFFO0lBQzNDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLDJDQUEyQyxDQUFDLENBQUMsSUFBSSxFQUFFO1FBQ2xHLElBQUEsd0JBQUksRUFBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxvQkFBTSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLHVCQUF1QixDQUFDO1FBQ3JILElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUM7YUFDZCxRQUFRLEVBQUU7YUFDVixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMsc0NBQXNDLENBQUM7YUFDbkQsSUFBSSxFQUFFO2FBQ04sTUFBTSxDQUFDLGdCQUFhLENBQUM7YUFDckIsV0FBVyxDQUFDLG1FQUFtRSxDQUFDO1FBQ2xGLElBQUEsd0JBQUksRUFBQyxPQUFPLENBQUMsQ0FBQyxRQUFRLEVBQUU7UUFDeEIsSUFBQSx3QkFBSSxFQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLFNBQVMsRUFBRSxDQUFDLFdBQVcsQ0FBQyw0QkFBNEIsQ0FBQztRQUNqRixJQUFBLHdCQUFJLEVBQUMsU0FBUyxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsSUFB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