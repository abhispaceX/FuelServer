import { body, param } from "express-validator";
import { isDeviceValid, isPostgresId, objectFieldCheck } from ".";

import { postgres } from "../../core/prisma";

export const validateTriggerCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Trigger Name must be a non-empty string").trim(),
		body("order").isInt().notEmpty().withMessage("Order must be a non-empty integer"),
		body("DeviceId")
			.isString()
			.notEmpty()
			.withMessage("Device Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Invalid Device Id, This Device Does not exist within Cluster"),
		body("ActionTemplateId")
			.isString()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("Action Sequence Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Action Sequence Id should be a valid PostgresId"),
		body("payload").optional().isObject().notEmpty().withMessage("Payload value needs to be a Object"),
	];
};

export const validateTriggerRead = () => {
	return [
		param("triggerId")
			.isString()
			.notEmpty()
			.withMessage("Trigger Id Trigger must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Trigger Id should be a valid PostgresId"),
	];
};

export const validateTriggerUpdate = () => {
	return [
		param("triggerId")
			.isString()
			.notEmpty()
			.withMessage("Trigger Id Trigger must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Trigger Id should be a valid PostgresId"),
		body("name").optional().isString().notEmpty().withMessage("Trigger Name must be a non-empty string").trim(),
		body("order").optional().isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("DeviceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Device Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Invalid Device Id, This Device Does not exist within Cluster"),
		body("ActionTemplateId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("actionSequenceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Action Sequence Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Action Sequence Id should be a valid PostgresId")
			.trim(),
		body("payload").optional().isObject().notEmpty().withMessage("Payload value needs to be a Object"),
	];
};

export const validateTriggerDelete = () => {
	return [
		param("triggerId")
			.isString()
			.notEmpty()
			.withMessage("Trigger Id Trigger must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Trigger Id should be a valid PostgresId"),
	];
};

export const validateTriggersCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Trigger Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Trigger Name must be a non-empty string").trim(),
		body("data.*.order").isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("data.*.DeviceId")
			.isString()
			.notEmpty()
			.withMessage("Device Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.ActionTemplateId")
			.isString()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("data.*.actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("Action Sequence Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Action Sequence Id should be a valid PostgresId")
			.trim(),
		body("data.*.payload").optional().isObject().notEmpty().withMessage("Payload value needs to be a Object"),
	];
};

export const validateTriggersReadMany = () => {
	const triggerFields = postgres.trigger.fields;
	const validFields = Object.keys(triggerFields);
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

export const validateTriggersUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Trigger Array must not be Empty"),
		body("data.*.id")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("TriggerId Trigger must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Trigger Id should be a valid PostgresId"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Trigger Name must be a non-empty string").trim(),
		body("data.*.order").optional().isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("data.*.DeviceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Device Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.ActionTemplateId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("ActionTemplate Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
		body("data.*.actionSequenceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Action Sequence Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Action Sequence Id should be a valid PostgresId")
			.trim(),
		body("data.*.payload").optional().isObject().notEmpty().withMessage("Payload value needs to be a Object"),
	];
};

export const validateTriggersDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Invalid Trigger Id in Ids Array")
			.custom(isPostgresId)
			.withMessage("Trigger Id should be a valid PostgresId"),
	];
};

export const validateTriggerCreateDuplicates = () => {
	return [
		body("name").isString().notEmpty().withMessage("Trigger Name must be a non-empty string").trim(),
		body("order").isInt().notEmpty().withMessage("Order must be a non-empty integer"),
		body("DeviceId")
			.isString()
			.notEmpty()
			.withMessage("Device Id must be a non-empty string")
			.trim()
			.isMongoId()
			.withMessage("Device Id needs to be a Database ID Key")
			.custom(isDeviceValid)
			.withMessage("Invalid Device Id, This Device Does not exist within Cluster"),
		body("utterences").isArray().withMessage("Utterences must be a non-empty Array."),
		body("utterences.*").isString().notEmpty().trim().withMessage("The values in Utterences must be a string."),
		body("actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("Action Sequence Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Action Sequence Id should be a valid PostgresId"),
		body("payload").optional().isObject().notEmpty().withMessage("Payload value needs to be a Object"),
	];
};
