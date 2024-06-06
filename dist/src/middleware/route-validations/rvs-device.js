"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDeviceDeProvision = exports.validateDeviceProvision = exports.validateDevicesDeleteMany = exports.validateDevicesUpdateMany = exports.validateDevicesReadMany = exports.validateDevicesCreateMany = exports.validateDeviceDelete = exports.validateDeviceUpdate = exports.validateDeviceRead = exports.validateDeviceCreate = void 0;
const express_validator_1 = require("express-validator");
const _1 = require(".");
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const prisma_1 = require("../../data/prisma");
const validateDeviceCreate = () => {
    return [
        (0, express_validator_1.body)("deviceName").isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
        (0, express_validator_1.body)("itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ItemId must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid ItemId sent!")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("projectId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ProjectId must be a non-empty string")
            .custom(_1.isPostgresId)
            .withMessage("Invalid projectId sent!")
            .custom(_1.isProjectValid)
            .withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Organization"),
        (0, express_validator_1.body)("serialNumber").isString().trim().notEmpty().withMessage("SerialNumber must be a non-empty string"),
        (0, express_validator_1.body)("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
        (0, express_validator_1.body)("gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
        (0, express_validator_1.body)("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        (0, express_validator_1.body)("locationId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("LocationId Value needs to be a String")
            .custom(_1.isPostgresId)
            .withMessage("Invalid Location sent!"),
        (0, express_validator_1.body)("coordinates")
            .optional()
            .isArray()
            .withMessage("Coordinates must be an Array"),
    ];
};
exports.validateDeviceCreate = validateDeviceCreate;
const validateDeviceRead = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Device Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Device Id needs to be a Database ID Key")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDeviceRead = validateDeviceRead;
const validateDeviceUpdate = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Item Id needs to be a Database ID Key")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
        (0, express_validator_1.body)("deviceName").optional().isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
        (0, express_validator_1.body)("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
        (0, express_validator_1.body)("gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
        (0, express_validator_1.body)("projectId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ProjectId must be a non-empty string")
            .custom(_1.isPostgresId)
            .withMessage("Invalid projectId sent!")
            .custom(_1.isProjectValid)
            .withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Organization"),
        (0, express_validator_1.body)("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        (0, express_validator_1.body)("locationId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("LocationId Value needs to be a String")
            .custom(_1.isPostgresId)
            .withMessage("Invalid Location sent!"),
        (0, express_validator_1.body)("provisionState")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ProvisionState))
            .withMessage("ProvisionState sent is invalid."),
        (0, express_validator_1.body)("deviceStatus")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.DeviceState))
            .withMessage("ProvisionState sent is invalid."),
        (0, express_validator_1.body)("coordinates")
            .optional()
            .isArray()
            .withMessage("Coordinates must be an Array"),
    ];
};
exports.validateDeviceUpdate = validateDeviceUpdate;
const validateDeviceDelete = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Item Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Item Id needs to be a Database ID Key")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDeviceDelete = validateDeviceDelete;
const validateDevicesCreateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Device Array must not be Empty"),
        (0, express_validator_1.body)("data.*.deviceName").isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
        (0, express_validator_1.body)("data.*.itemId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ItemId must be a non-empty string")
            .isMongoId()
            .withMessage("Invalid ItemId sent!")
            .custom(_1.isItemValid)
            .withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.projectId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ProjectId must be a non-empty string")
            .custom(_1.isPostgresId)
            .withMessage("Invalid projectId sent!")
            .custom(_1.isProjectValid)
            .withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.serialNumber").isString().trim().notEmpty().withMessage("SerialNumber must be a non-empty string"),
        (0, express_validator_1.body)("data.*.foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
        (0, express_validator_1.body)("data.*.gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        (0, express_validator_1.body)("data.*.locationId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("LocationId Value needs to be a String")
            .custom(_1.isPostgresId)
            .withMessage("Invalid Location sent!"),
        (0, express_validator_1.body)("data.*.coordinates")
            .optional()
            .isArray()
            .withMessage("Coordinates must be an Array"),
    ];
};
exports.validateDevicesCreateMany = validateDevicesCreateMany;
const validateDevicesReadMany = () => {
    let deviceFields = prisma_1.mongo.device.fields;
    let validFields = Object.keys(deviceFields);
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
exports.validateDevicesReadMany = validateDevicesReadMany;
const validateDevicesUpdateMany = () => {
    return [
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Device Array must not be Empty"),
        (0, express_validator_1.body)("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
        (0, express_validator_1.body)("data.*.id")
            .isString()
            .isMongoId()
            .notEmpty()
            .withMessage("Device id must be a non-empty string")
            .trim()
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.deviceName").optional().isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
        (0, express_validator_1.body)("data.*.foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
        (0, express_validator_1.body)("data.*.gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
        (0, express_validator_1.body)("data.*.projectId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("ProjectId must be a non-empty string")
            .custom(_1.isPostgresId)
            .withMessage("Invalid projectId sent!")
            .custom(_1.isProjectValid)
            .withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Organization"),
        (0, express_validator_1.body)("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
        (0, express_validator_1.body)("data.*.locationId")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .withMessage("LocationId Value needs to be a String")
            .custom(_1.isPostgresId)
            .withMessage("Invalid Location sent!"),
        (0, express_validator_1.body)("data.*.provisionState")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.ProvisionState))
            .withMessage("ProvisionState sent is invalid."),
        (0, express_validator_1.body)("data.*.deviceStatus")
            .optional()
            .isString()
            .trim()
            .notEmpty()
            .isIn(Object.keys(mongoClient_1.$Enums.DeviceState))
            .withMessage("ProvisionState sent is invalid."),
        (0, express_validator_1.body)("data.*.coordinates")
            .optional()
            .isArray()
            .withMessage("Coordinates must be an Array"),
    ];
};
exports.validateDevicesUpdateMany = validateDevicesUpdateMany;
const validateDevicesDeleteMany = () => {
    let itemFields = prisma_1.mongo.item.fields;
    let validFields = Object.keys(itemFields);
    return [
        (0, express_validator_1.body)("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
        (0, express_validator_1.body)("data.ids.*")
            .isString()
            .trim()
            .notEmpty()
            .isMongoId()
            .withMessage("Invalid Item Id in Ids Array")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDevicesDeleteMany = validateDevicesDeleteMany;
const validateDeviceProvision = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Device Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Device Id needs to be a Database ID Key")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDeviceProvision = validateDeviceProvision;
const validateDeviceDeProvision = () => {
    return [
        (0, express_validator_1.param)("deviceId")
            .isString()
            .trim()
            .notEmpty()
            .withMessage("Device Id must be a string, and cannot be empty")
            .isMongoId()
            .withMessage("Device Id needs to be a Database ID Key")
            .custom(_1.isDeviceValid)
            .withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Organization"),
    ];
};
exports.validateDeviceDeProvision = validateDeviceDeProvision;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnZzLWRldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9taWRkbGV3YXJlL3JvdXRlLXZhbGlkYXRpb25zL3J2cy1kZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQWdEO0FBQ2hELHdCQUErRjtBQUUvRix5RUFBaUU7QUFDakUsOENBQTBDO0FBRW5DLE1BQU0sb0JBQW9CLEdBQUcsR0FBRyxFQUFFO0lBQ3hDLE9BQU87UUFDTixJQUFBLHdCQUFJLEVBQUMsWUFBWSxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsUUFBUSxFQUFFLENBQUMsV0FBVyxDQUFDLHVDQUF1QyxDQUFDO1FBQ3BHLElBQUEsd0JBQUksRUFBQyxRQUFRLENBQUM7YUFDWixRQUFRLEVBQUU7YUFDVixJQUFJLEVBQUU7YUFDTixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMsbUNBQW1DLENBQUM7YUFDaEQsU0FBUyxFQUFFO2FBQ1gsV0FBVyxDQUFDLHNCQUFzQixDQUFDO2FBQ25DLE1BQU0sQ0FBQyxjQUFXLENBQUM7YUFDbkIsV0FBVyxDQUFDLHFGQUFxRixDQUFDO1FBQ3BHLElBQUEsd0JBQUksRUFBQyxXQUFXLENBQUM7YUFDZixRQUFRLEVBQUU7YUFDVixJQUFJLEVBQUU7YUFDTixRQUFRLEVBQUU7YUFDVixXQUFXLENBQUMsc0NBQXNDLENBQUM7YUFDbkQsTUFBTSxDQUFDLGVBQVksQ0FBQzthQUNwQixXQUFXLENBQUMseUJBQXlCLENBQUM7YUFDdEMsTUFBTSxDQUFDLGlCQUFjLENBQUM7YUFDdEIsV0FBVyxDQUFDLDJGQUEyRixDQUFDO1FBQzFHLElBQUEsd0JBQUksRUFBQyxjQUFjLENBQUMsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsQ0FBQyxXQUFXLENBQUMseUNBQXlDLENBQUM7UUFDeEcsSUFBQSx3QkFBSSxFQUFDLFdBQVcsQ0FBQyxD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