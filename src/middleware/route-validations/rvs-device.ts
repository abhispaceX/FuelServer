import { body, param } from "express-validator";
import { isDeviceValid, isItemValid, isPostgresId, isProjectValid, objectFieldCheck } from ".";

import { $Enums } from "../../core/prisma/generated/mongoClient";
import { mongo } from "../../core/prisma";

export const validateDeviceCreate = () => {
	return [
		body("deviceName").isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
		body("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ItemId must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid ItemId sent!")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
		body("projectId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("segmentId")
			.optional()
			.isString()
			.trim()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!"),
		body("serialNumber").isString().trim().notEmpty().withMessage("SerialNumber must be a non-empty string"),
		body("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
		body("gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
		body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("locationId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("LocationId Value needs to be a String")
			.custom(isPostgresId)
			.withMessage("Invalid Location sent!"),
		body("coordinates").optional().isArray().withMessage("Coordinates must be an Array"),
	];
};

export const validateDeviceRead = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Device Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateDeviceUpdate = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("deviceName").optional().isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
		body("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
		body("gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
		body("projectId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("segmentId")
			.optional()
			.isString()
			.trim()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!"),
		body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("locationId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("LocationId Value needs to be a String")
			.custom(isPostgresId)
			.withMessage("Invalid Location sent!"),
		body("provisionState")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ProvisionState))
			.withMessage("ProvisionState sent is invalid."),
		body("deviceStatus")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.DeviceState))
			.withMessage("ProvisionState sent is invalid."),
		body("coordinates").optional().isArray().withMessage("Coordinates must be an Array"),
	];
};

export const validateDeviceDelete = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateDevicesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Device Array must not be Empty"),
		body("data.*.deviceName").isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
		body("data.*.itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ItemId must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid ItemId sent!")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
		body("data.*.projectId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("data.*.segmentId")
			.optional()
			.isString()
			.trim()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!"),
		body("data.*.serialNumber").isString().trim().notEmpty().withMessage("SerialNumber must be a non-empty string"),
		body("data.*.foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
		body("data.*.gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
		body("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("data.*.locationId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("LocationId Value needs to be a String")
			.custom(isPostgresId)
			.withMessage("Invalid Location sent!"),
		body("data.*.coordinates").optional().isArray().withMessage("Coordinates must be an Array"),
	];
};

export const validateDevicesReadMany = () => {
	let deviceFields = mongo.device.fields;
	let validFields = Object.keys(deviceFields);
	return [
		body("where")
			.isObject()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
		body("orderBy")
			.optional()
			.isObject()
			.withMessage("OrderBy needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in OrderBy clause, please review schema."),
		body("select")
			.optional()
			.isObject()
			.withMessage("Select needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Select clause, please review schema."),
		body("skip").optional().isInt().notEmpty().withMessage("Skip must be a Number"),
		body("take").optional().isInt().notEmpty().withMessage("Take must be a Number"),
	];
};

export const validateDevicesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Device Array must not be Empty"),
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.id")
			.isString()
			.isMongoId()
			.notEmpty()
			.withMessage("Device id must be a non-empty string")
			.trim()
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.deviceName").optional().isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
		body("data.*.foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
		body("data.*.gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
		body("data.*.projectId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("data.*.segmentId")
			.optional()
			.isString()
			.trim()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!"),
		body("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("data.*.locationId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("LocationId Value needs to be a String")
			.custom(isPostgresId)
			.withMessage("Invalid Location sent!"),
		body("data.*.provisionState")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.ProvisionState))
			.withMessage("ProvisionState sent is invalid."),
		body("data.*.deviceStatus")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.DeviceState))
			.withMessage("ProvisionState sent is invalid."),
		body("data.*.coordinates").optional().isArray().withMessage("Coordinates must be an Array"),
	];
};

export const validateDevicesDeleteMany = () => {
	let itemFields = mongo.item.fields;
	let validFields = Object.keys(itemFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.trim()
			.notEmpty()
			.isMongoId()
			.withMessage("Invalid Item Id in Ids Array")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateDeviceProvision = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Device Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateDeviceDeProvision = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Device Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
	];
};

export const validateComponentUpdate = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Device Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		param("componentId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Component Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Component Id needs to be a Database ID Key"),
		body("associationType")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.isIn(Object.keys($Enums.AssociationType))
			.withMessage("associationType must be a non-empty string"),
		body("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
	];
};

export const validateDeviceCreateDuplicates = () => {
	return [
		body("deviceName").isString().trim().notEmpty().withMessage("DeviceName must be a non-empty string"),
		body("itemId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ItemId must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid ItemId sent!")
			.custom(isItemValid)
			.withMessage("Unauthorized Request: Invalid Item Id, This Item Does not exist within Cluster"),
		body("projectId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("segmentId")
			.optional()
			.isString()
			.trim()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!"),
		body("serialNumber").isString().trim().notEmpty().withMessage("SerialNumber must be a non-empty string"),
		body("initialNumber").isInt().trim().notEmpty().withMessage("Initial Number must be a non-empty Integer"),
		body("count").isInt().trim().notEmpty().withMessage("Count must be a non-empty Integer"),
		body("foreignId").optional().isString().trim().notEmpty().withMessage("ForeignId must be a non-empty string"),
		body("gatewayForeignId").optional().isString().trim().notEmpty().withMessage("GatewayForeignId must be a string"),
		body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("locationId")
			.optional()
			.isString()
			.trim()
			.notEmpty()
			.withMessage("LocationId Value needs to be a String")
			.custom(isPostgresId)
			.withMessage("Invalid Location sent!"),
		body("coordinates").optional().isArray().withMessage("Coordinates must be an Array"),
	];
};

export const validateDeviceProjectUpdate = () => {
	return [
		param("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("Item Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Item Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		param("projectId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("ProjectId must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Invalid projectId sent!")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
	];
};
