import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";
import { postgres } from "../../core/prisma";
import { $Enums } from "../../core/prisma/generated/postgresClient";

export const validateProjectCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Project name must be a non-empty string").trim(),
		body("isPrimary").isBoolean().withMessage("isPrimary must be a boolean"),
		body("applicationCode").isIn(Object.values($Enums.ApplicationCode)).withMessage("Invalid application code"),
		body("displayName").optional().isString().withMessage("displayName must be a string"),
		body("installationDate").optional().isISO8601().toDate().withMessage("Installation date must be a valid ISO8601 date"),
		body("description").optional().isString().withMessage("Description must be a string"),
		body("status").optional().isBoolean().withMessage("Status must be a boolean"),
		body("isLocked").optional().isBoolean().withMessage("isLocked must be a boolean"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
		body("projectTypeId").optional().isString().custom(isPostgresId).withMessage("Project Type ID must be a valid PostgreSQL ID"),
		body("addressId").optional().isString().custom(isPostgresId).withMessage("Address ID must be a valid PostgreSQL ID"),
	];
};

export const validateProjectRead = () => {
	return [
		param("projectId")
			.isString()
			.notEmpty()
			.withMessage("Project ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateProjectUpdate = () => {
	return [
		body("name").optional().isString().notEmpty().withMessage("Project name must be a non-empty string").trim(),
		body("isPrimary").optional().isBoolean().withMessage("isPrimary must be a boolean"),
		body("applicationCode").optional().isIn(Object.values($Enums.ApplicationCode)).withMessage("Invalid application code"),
		body("displayName").optional().isString().withMessage("displayName must be a string"),
		body("installationDate").optional().isISO8601().toDate().withMessage("Installation date must be a valid ISO8601 date"),
		body("description").optional().isString().withMessage("Description must be a string"),
		body("status").optional().isBoolean().withMessage("Status must be a boolean"),
		body("isLocked").optional().isBoolean().withMessage("isLocked must be a boolean"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
		body("projectTypeId").optional().isString().custom(isPostgresId).withMessage("Project Type ID must be a valid PostgreSQL ID"),
		body("addressId").optional().isString().custom(isPostgresId).withMessage("Address ID must be a valid PostgreSQL ID"),
	];
};

export const validateProjectDelete = () => {
	return [
		param("projectId")
			.isString()
			.notEmpty()
			.withMessage("Project ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateProjectsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.name").isString().notEmpty().withMessage("Project name must be a non-empty string").trim(),
		body("data.*.isPrimary").isBoolean().withMessage("isPrimary must be a boolean"),
		body("data.*.applicationCode").isIn(Object.values($Enums.ApplicationCode)).withMessage("Invalid application code"),
		body("data.*.displayName").optional().isString().withMessage("displayName must be a string"),
		body("data.*.installationDate").optional().isISO8601().toDate().withMessage("Installation date must be a valid ISO8601 date"),
		body("data.*.description").optional().isString().withMessage("Description must be a string"),
		body("data.*.status").optional().isBoolean().withMessage("Status must be a boolean"),
		body("data.*.isLocked").optional().isBoolean().withMessage("isLocked must be a boolean"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
		body("data.*.projectTypeId").optional().isString().custom(isPostgresId).withMessage("Project Type ID must be a valid PostgreSQL ID"),
		body("data.*.addressId").optional().isString().custom(isPostgresId).withMessage("Address ID must be a valid PostgreSQL ID"),
	];
};

export const validateProjectsReadMany = () => {
	let projectFields = postgres.project.fields;
	let validFields = Object.keys(projectFields);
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

export const validateProjectsUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("Project ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Project ID must be a valid PostgreSQL ID")
			.trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Project name must be a non-empty string").trim(),
		body("data.*.isPrimary").optional().isBoolean().withMessage("isPrimary must be a boolean"),
		body("data.*.applicationCode").optional().isIn(Object.values($Enums.ApplicationCode)).withMessage("Invalid application code"),
		body("data.*.displayName").optional().isString().withMessage("displayName must be a string"),
		body("data.*.installationDate").optional().isISO8601().toDate().withMessage("Installation date must be a valid ISO8601 date"),
		body("data.*.description").optional().isString().withMessage("Description must be a string"),
		body("data.*.status").optional().isBoolean().withMessage("Status must be a boolean"),
		body("data.*.isLocked").optional().isBoolean().withMessage("isLocked must be a boolean"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
		body("data.*.projectTypeId").optional().isString().custom(isPostgresId).withMessage("Project Type ID must be a valid PostgreSQL ID"),
		body("data.*.addressId").optional().isString().custom(isPostgresId).withMessage("Address ID must be a valid PostgreSQL ID"),
	];
};

export const validateProjectsDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("IDs must be a non-empty array"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Each Project ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Each Project ID must be a valid PostgreSQL ID"),
	];
};
