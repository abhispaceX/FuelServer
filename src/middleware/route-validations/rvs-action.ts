import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

export const validateActionCreate = () => {
	return [
		body("action").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("action.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string").trim(),
		body("action.*.payload").isObject().withMessage("Payload must be a non-empty object"),
		body("action.*.options").optional().isObject().withMessage("Options must be a non-empty string"),
		body("action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("action.*.options.messageExpiry")
			.optional()
			.isInt()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("accountId").optional().isString().withMessage("AccountId must be a string").trim(),
		body("actionType").optional().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid ActionType"),
		body("metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
	];
};

export const validateActionsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Actions Array must not be Empty"),
		body("data.*.action").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("data.*.action.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string").trim(),
		body("data.*.action.*.payload").isObject().notEmpty().withMessage("Payload must be a non-empty object"),
		body("data.*.action.*.options").optional().isObject().withMessage("Options must be a non-empty object"),
		body("data.*.action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("data.*.action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("data.*.action.*.options.messageExpiry")
			.optional()
			.isInt()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("data.*.isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("data.*.isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("data.*.accountId").optional().isString().withMessage("AccountId must be a string").trim(),
		body("data.*.actionType").optional().isIn(Object.keys($Enums.MessageType)).withMessage("Invalid ActionType"),
		body("data.*.metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
	];
};

export const validateActionRead = () => {
	return [
		param("actionId")
			.notEmpty()
			.isString()
			.withMessage("ActionId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Action Id needs to be a Database ID Key")
			.trim(),
	];
};

export const validateActionsReadMany = () => {
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
		body("where")
			.isObject()
			.notEmpty()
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
			.notEmpty()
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
			.notEmpty()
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

export const validateActionUpdate = () => {
	return [
		param("actionId")
			.isString()
			.notEmpty()
			.withMessage("Action Id must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Action Id needs to be a Database ID Key")
			.trim(),
		body("status").optional().isBoolean().withMessage("status must be a boolean"),
		body("isUserGenerated").optional().isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("isAutomated").optional().isBoolean().withMessage("isAutomated must be a boolean"),
		body("isValid").optional().isBoolean().withMessage("isValid must be a boolean"),
		body("metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
	];
};

export const validateActionsUpdateMany = () => {
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
		body("where")
			.isObject()
			.notEmpty()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
		body("data").isArray().notEmpty().withMessage("Data Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("ActionId must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("ActionId Id needs to be a Database ID Key")
			.trim(),
		body("data.*.status").optional().isBoolean().withMessage("status must be a boolean"),
		body("data.*.isUserGenerated").optional().isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("data.*.isAutomated").optional().isBoolean().withMessage("isAutomated must be a boolean"),
		body("data.*.isValid").optional().isBoolean().withMessage("isValid must be a boolean"),
		body("data.*.metadata").optional().isObject().withMessage("Invalid Meta Data for Action."),
	];
};

export const validateActionDelete = () => {
	return [
		param("actionId")
			.isString()
			.notEmpty()
			.withMessage("actionId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("actionId needs to be a Database ID Key")
			.trim(),
	];
};

export const validateActionsDeleteMany = () => {
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
		body("data.ids").isArray().notEmpty().withMessage("Where needs to be an array and cannot be empty"),
		body("data.ids.*").isString().notEmpty().isMongoId().withMessage("Invalid Action Id in Ids Array").trim(),
		body("data.where")
			.optional()
			.isObject()
			.notEmpty()
			.withMessage("Where needs to be an object and cannot be empty")
			.custom((object) => {
				if (Object.keys(object).length === 0) {
					return false;
				}
				return objectFieldCheck(object, validFields);
			})
			.withMessage("Invalid Fields in Where clause, please review schema."),
	];
};
