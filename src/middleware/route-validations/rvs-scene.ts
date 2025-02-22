import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";

import { postgres } from "@/core/prisma";

export const validateSceneCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Scene Name must be a non-empty string").trim(),
		body("status").optional().isBoolean().withMessage("Invalid Status"),
		body("spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateSceneRead = () => {
	return [
		param("sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id Scene must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
	];
};

export const validateSceneUpdate = () => {
	return [
		param("sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id Scene must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("name").optional().isString().notEmpty().withMessage("Scene Name must be a non-empty string").trim(),
		body("status").optional().isBoolean().withMessage("Invalid Status"),
		body("spaceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
		body("actionSequences").optional().isArray().withMessage("ActionSequences must be an array"),
	];
};

export const validateSceneDelete = () => {
	return [
		param("sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id Scene must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
	];
};

export const validateScenesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Scene Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Scene Name must be a non-empty string").trim(),
		body("data.*.status").optional().isBoolean().withMessage("Invalid Status"),
		body("data.*.spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateScenesReadMany = () => {
	const sceneFields = postgres.scene.fields;
	const validFields = Object.keys(sceneFields);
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

export const validateScenesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Scene Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("SceneId Scene must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Scene Name must be a non-empty string").trim(),
		body("data.*.status").optional().isBoolean().withMessage("Invalid Status"),
		body("data.*.spaceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.trim()
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateScenesDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Invalid Scene Id in Ids Array")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
	];
};

export const validateSceneTrigger = () => {
	return [
		param("sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id must be in string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
	];
};
