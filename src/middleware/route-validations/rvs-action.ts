import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

export const validateActionCreate = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("data.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string").trim(),
		body("data.*.payload").isObject().withMessage("Payload must be a non-empty object"),
		body("data.*.options").optional().isObject().withMessage("Options must be a non-empty string"),
		body("data.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("data.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("data.*.options.messageExpiry")
			.optional()
			.isInt()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("accountId").optional().isString().withMessage("AccountId must be a string").trim(),
		body("actionType").optional().isIn(Object.keys($Enums.ActionType)).withMessage("Invalid ActionType"),
	];
};

export const validateActionsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Actions Array must not be Empty"),
		body("data.*.data").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("data.*.data.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string").trim(),
		body("data.*.data.*.payload").isObject().notEmpty().withMessage("Payload must be a non-empty object"),
		body("data.*.data.*.options").optional().isObject().withMessage("Options must be a non-empty object"),
		body("data.*.data.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("data.*.data.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("data.*.data.*.options.messageExpiry")
			.optional()
			.isInt()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("data.*.isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("data.*.isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("data.*.accountId").optional().isString().withMessage("AccountId must be a string").trim(),
		body("data.*.actionType").optional().isIn(Object.keys($Enums.ActionType)).withMessage("Invalid ActionType"),
	];
};

export const validateActionRead = () => {
	return [
		param("actionId")
			.notEmpty()
			.isString()
			.withMessage("ActionId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Action Id needs to be a Database ID Key").trim(),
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
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
		body("data")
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
		body("data")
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


export const validateActionDelete = () => {
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
		param("actionId")
			.isString()
			.notEmpty()
			.withMessage("actionId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("actionId needs to be a Database ID Key").trim(),
	];
};

export const validateActionsDeleteMany = () => {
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
	];
};