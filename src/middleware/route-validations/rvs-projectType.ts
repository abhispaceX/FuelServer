import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";
import { postgres } from "../../core/prisma";

export const validateProjectTypeCreate = () => {
	return [body("name").isString().notEmpty().withMessage("Project Type name must be a non-empty string").trim()];
};

export const validateProjectTypeRead = () => {
	return [
		param("projectTypeId")
			.isString()
			.notEmpty()
			.withMessage("Project Type ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project Type ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateProjectTypeUpdate = () => {
	return [body("name").optional().isString().notEmpty().withMessage("Project Type name must be a non-empty string").trim()];
};

export const validateProjectTypeDelete = () => {
	return [
		param("projectTypeId")
			.isString()
			.notEmpty()
			.withMessage("Project Type ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project Type ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateProjectTypesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.name").isString().notEmpty().withMessage("Project Type name must be a non-empty string").trim(),
	];
};

export const validateProjectTypesReadMany = () => {
	let projectTypeFields = postgres.projectType.fields;
	let validFields = Object.keys(projectTypeFields);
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

export const validateProjectTypesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("Project Type ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project Type ID must be a valid PostgreSQL ID")
			.trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Project Type name must be a non-empty string").trim(),
	];
};

export const validateProjectTypesDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("IDs must be a non-empty array"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Each Project Type ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Each Project Type ID must be a valid PostgreSQL ID"),
	];
};
