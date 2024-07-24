import { body, param } from "express-validator";
import { isParameterValid, isPostgresId, isVendorValid, objectFieldCheck, parameterIdsTypeCheck, isProjectValid, isDeviceValid } from ".";

import { postgres } from "../../core/prisma";

export const validateSpaceCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("projectId")
			.isString()
			.notEmpty()
			.withMessage("Project Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Project Id should be a valid PostgresId")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("DeviceIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("spaceTypeId").optional().isString().withMessage("Invalid Space Type Id").trim(),
		body("addressId").optional().isString().withMessage("Invalid Address Id").trim(),
		body("alexaDeviceId").optional().isString().withMessage("Invalid DeviceId Id").trim(),
		body("numberOfFloors").optional().isInt().withMessage("Number of Floors must be Integer").trim(),
	];
};

export const validateSpaceRead = () => {
	return [
		param("spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id Parameter must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Space Id needs to be a Database ID Key")
			.trim(),
	];
};

export const validateSpaceUpdate = () => {
	return [
		body("name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("projectId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Project Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Project Id should be a valid PostgresId")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("DeviceIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array/Object"),
		body("spaceTypeId").optional().isString().withMessage("Invalid Space Type Id").trim(),
		body("addressId").optional().isString().withMessage("Invalid Address Id").trim(),
		body("alexaDeviceId").optional().isString().withMessage("Invalid DeviceId Id").trim(),
		body("numberOfFloors").optional().isInt().withMessage("Number of Floors must be Integer").trim(),
	];
};

export const validateSpaceDelete = () => {
	return [
		param("spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id Parameter must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Space Id needs to be a Database ID Key")
			.trim(),
	];
};

export const validateSpacesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.projectId")
			.isString()
			.notEmpty()
			.withMessage("Project Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Project Id should be a valid PostgresId")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("data.*.DeviceIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("data.*.DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.spaceTypeId").optional().isString().withMessage("Invalid Space Type Id").trim(),
		body("data.*.addressId").optional().isString().withMessage("Invalid Address Id").trim(),
		body("data.*.alexaDeviceId").optional().isString().withMessage("Invalid DeviceId Id").trim(),
		body("data.*.numberOfFloors").optional().isInt().withMessage("Number of Floors must be Integer").trim(),
	];
};

export const validateSpacesReadMany = () => {
	let spaceFields = postgres.space.fields;
	let validFields = Object.keys(spaceFields);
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

export const validateSpacesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Item Type Array must not be Empty"),
		body("data.*.id").isString().custom(isPostgresId).notEmpty().withMessage("Item Type Id must be a non-empty string").trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Item Type Name must be a non-empty string").trim(),
		body("data.*.projectId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Project Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Project Id should be a valid PostgresId")
			.custom(isProjectValid)
			.withMessage("Unauthorized Request: Invalid Project Id, This Project Does not exist within Cluster"),
		body("data.*.DeviceIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array/Object"),
		body("data.*.spaceTypeId").optional().isString().withMessage("Invalid Space Type Id").trim(),
		body("data.*.addressId").optional().isString().withMessage("Invalid Address Id").trim(),
		body("data.*.alexaDeviceId").optional().isString().withMessage("Invalid DeviceId Id").trim(),
		body("data.*.numberOfFloors").optional().isInt().withMessage("Number of Floors must be Integer").trim(),
	];
};

export const validateSpacesDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*").isString().custom(isPostgresId).notEmpty().withMessage("Invalid Item Id in Ids Array"),
	];
};
