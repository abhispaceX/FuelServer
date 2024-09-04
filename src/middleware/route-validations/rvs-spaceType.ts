import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";
import { postgres } from "../../core/prisma";

export const validateSpaceTypeCreate = () => {
	return [body("name").isString().notEmpty().withMessage("Space Type name must be a non-empty string").trim()];
};

export const validateSpaceTypeRead = () => {
	return [
		param("spaceTypeId")
			.isString()
			.notEmpty()
			.withMessage("Space Type ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Type ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateSpaceTypeUpdate = () => {
	return [body("name").optional().isString().notEmpty().withMessage("Space Type name must be a non-empty string").trim()];
};

export const validateSpaceTypeDelete = () => {
	return [
		param("spaceTypeId")
			.isString()
			.notEmpty()
			.withMessage("Space Type ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Type ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateSpaceTypesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.name").isString().notEmpty().withMessage("Space Type name must be a non-empty string").trim(),
	];
};

export const validateSpaceTypesReadMany = () => {
	let spaceTypeFields = postgres.spaceType.fields;
	let validFields = Object.keys(spaceTypeFields);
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

export const validateSpaceTypesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("Space Type ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Type ID must be a valid PostgreSQL ID")
			.trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Space Type name must be a non-empty string").trim(),
	];
};

export const validateSpaceTypesDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("IDs must be a non-empty array"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Each Space Type ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Each Space Type ID must be a valid PostgreSQL ID"),
	];
};
