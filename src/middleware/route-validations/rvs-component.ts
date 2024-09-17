import { body, param } from "express-validator";
import { objectFieldCheck, isDeviceValid } from ".";
import { mongo } from "../../core/prisma";
import { $Enums } from "../../core/prisma/generated/mongoClient";

export const validateComponentCreate = () => {
	return [
		body("deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("deviceId must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid DeviceId sent!")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("componentNumber").isInt().notEmpty().withMessage("Component Number must be a Integer"),
		body("name").optional().isString().withMessage("Name must be a string"),
		body("foreignId").optional().isString().withMessage("Foreign Id must be a string"),
		body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("componentState").optional().isIn(Object.values($Enums.ComponentState)).withMessage("Invalid Component State"),
		body("associationType").optional().isIn(Object.values($Enums.AssociationType)).withMessage("Invalid Association Type"),
	];
};

export const validateComponentRead = () => {
	return [
		param("componentId")
			.isString()
			.notEmpty()
			.withMessage("Component ID parameter must be a non-empty string")
			.isMongoId()
			.withMessage("Component ID must be a valid Mongo ID")
			.trim(),
	];
};

export const validateComponentUpdate = () => {
	return [
		body("componentNumber").optional().isInt().notEmpty().withMessage("Component Number must be a Integer"),
		body("name").optional().isString().withMessage("Name must be a string"),
		body("foreignId").optional().isString().withMessage("Foreign Id must be a string"),
		body("metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("componentState").optional().isIn(Object.values($Enums.ComponentState)).withMessage("Invalid Component State"),
		body("associationType").optional().isIn(Object.values($Enums.AssociationType)).withMessage("Invalid Association Type"),
	];
};

export const validateComponentDelete = () => {
	return [
		param("componentId")
			.isString()
			.notEmpty()
			.withMessage("Component ID parameter must be a non-empty string")
			.isMongoId()
			.withMessage("Component ID must be a valid Mongo ID")
			.trim(),
	];
};

export const validateComponentsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.deviceId")
			.isString()
			.trim()
			.notEmpty()
			.withMessage("deviceId must be a non-empty string")
			.isMongoId()
			.withMessage("Invalid DeviceId sent!")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.componentNumber").isInt().notEmpty().withMessage("Component Number must be a Integer"),
		body("data.*.name").optional().isString().withMessage("Name must be a string"),
		body("data.*.foreignId").optional().isString().withMessage("Foreign Id must be a string"),
		body("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("data.*.componentState").optional().isIn(Object.values($Enums.ComponentState)).withMessage("Invalid Component State"),
		body("data.*.associationType").optional().isIn(Object.values($Enums.AssociationType)).withMessage("Invalid Association Type"),
	];
};

export const validateComponentsReadMany = () => {
	let componentFields = mongo.component.fields;
	let validFields = Object.keys(componentFields);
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
			.withMessage("Invalid fields in Where clause, please review schema."),
		body("orderBy")
			.optional()
			.isObject()
			.withMessage("OrderBy needs to be an object")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid fields in OrderBy clause, please review schema."),
		body("select")
			.optional()
			.isObject()
			.withMessage("Select needs to be an object")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid fields in Select clause, please review schema."),
		body("skip").optional().isInt().withMessage("Skip must be an integer"),
		body("take").optional().isInt().withMessage("Take must be an integer"),
	];
};

export const validateComponentsUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("Component ID must be a non-empty string")
			.isMongoId()
			.withMessage("Component ID must be a valid Mongo ID")
			.trim(),
		body("data.*.componentNumber").optional().isInt().notEmpty().withMessage("Component Number must be a Integer"),
		body("data.*.name").optional().isString().withMessage("Name must be a string"),
		body("data.*.foreignId").optional().isString().withMessage("Foreign Id must be a string"),
		body("data.*.metadata").optional().isObject().notEmpty().withMessage("Metadata  Value needs to be a Object"),
		body("data.*.componentState").optional().isIn(Object.values($Enums.ComponentState)).withMessage("Invalid Component State"),
		body("data.*.associationType").optional().isIn(Object.values($Enums.AssociationType)).withMessage("Invalid Association Type"),
	];
};

export const validateComponentsDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("IDs must be a non-empty array"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Each Component ID must be a non-empty string")
			.isMongoId()
			.withMessage("Each Component ID must be a valid Mongo ID"),
	];
};
