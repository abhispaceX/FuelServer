import { body, param } from "express-validator";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import { objectFieldCheck } from ".";

export const validateCreateAction = () => {
	return [
		body("action").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("action.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string"),
		body("action.*.payload").isObject().notEmpty().withMessage("Payload must be a non-empty object"),
		body("action.*.options").optional().isObject().notEmpty().withMessage("Topic must be a non-empty string"),
		body("action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("action.*.options.messageExpiry")
			.optional()
			.isNumeric()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("accountId").optional().isString().withMessage("AccountId must be a string"),
		body("actionType").optional().isIn(Object.keys($Enums.ActionType)).withMessage("Invalid ActionType"),
	];
};

export const validateCreateManyActions = () => {
	return [
		body("actions").isArray().notEmpty().withMessage("Actions Array must not be Empty"),
		body("actions.*.action").isArray().notEmpty().withMessage("Action array must not be empty"),
		body("actions.*.action.*.topic").isString().notEmpty().withMessage("Topic must be a non-empty string"),
		body("actions.*.action.*.payload").isObject().notEmpty().withMessage("Payload must be a non-empty object"),
		body("actions.*.action.*.options").optional().isString().notEmpty().withMessage("Topic must be a non-empty string"),
		body("actions.*.action.*.options.qos").optional().isIn([0, 1, 2, 3]).withMessage("QOS Value needs to be a number and is in the range of 0-3"),
		body("actions.*.action.*.options.retain").optional().isBoolean().withMessage("Retain Value needs to be a Boolean"),
		body("actions.*.action.*.options.messageExpiry")
			.optional()
			.isNumeric()
			.withMessage("Message Expiry must be a numeric value of the number of seconds before expiry."),
		body("actions.*.isUserGenerated").isBoolean().withMessage("isUserGenerated must be a boolean"),
		body("actions.*.isAutomated").isBoolean().withMessage("isAutomated must be a boolean"),
		body("actions.*.accountId").optional().isString().withMessage("AccountId must be a string"),
		body("actions.*.actionType").optional().isIn(Object.keys($Enums.ActionType)).withMessage("Invalid ActionType"),
	];
};

export const validateReadAction = () => {
	return [
		param("actionId")
			.notEmpty()
			.isString()
			.withMessage("ActionId Parameter must be a string, and cannot be empty")
			.isMongoId()
			.withMessage("Action Id needs to be a Database ID Key"),
	];
};

export const validateReadManyActions = () => {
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
		body("skip").optional().isNumeric().notEmpty().withMessage("Skip must be a Number"),
		body("take").optional().isNumeric().notEmpty().withMessage("Take must be a Number"),
	];
};

export const validateUpdateAction = () => {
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
	];
};

export const validateUpdateManyActions = () => {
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
	];
};


export const validateDeleteAction = () => {
	let actionFields = mongo.action.fields;
	let validFields = Object.keys(actionFields);
	return [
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
	];
};

export const validateDeleteManyActions = () => {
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