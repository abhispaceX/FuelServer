import { body, param } from "express-validator";
import { isPostgresId, objectFieldCheck } from ".";
import { postgres } from "../../core/prisma";

export const validateActionSequenceCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Name must be a non-empty string").trim(),
		body("order").isInt().notEmpty().withMessage("Order must be a non-empty integer"),
		body("sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("automationLogId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("AutomationLog Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("AutomationLog Id should be a valid PostgresId"),
		body("cycle").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("cycle.*.Occurance").optional().isString().withMessage("Occurance must be a non-empty string"),
		body("condition").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("condition.*.ParameterId")
			.isString()
			.notEmpty()
			.withMessage("ParameterId must be a non-empty string")
			.isMongoId()
			.withMessage("Parameter Id should be a valid Mongo"),
		body("condition.*.rangeMin").optional().isInt().withMessage("rangeMin must be a non-empty integer"),
		body("condition.*.rangeMax").optional().isInt().withMessage("rangeMax must be a non-empty integer"),
		body("condition.*.isMet").optional().isBoolean().withMessage("ParameterId must be a non-empty boolean"),
	];
};

export const validateActionSequenceRead = () => {
	return [
		param("actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("ActionSequence Id ActionSequence must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("ActionSequence Id should be a valid PostgresId"),
	];
};

export const validateActionSequenceUpdate = () => {
	return [
		param("actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("ActionSequence Id ActionSequence must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("ActionSequence Id should be a valid PostgresId"),
		body("name").optional().isString().notEmpty().withMessage("Name must be a non-empty string").trim(),
		body("order").optional().isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("sceneId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Scene Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("spaceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("automationLogId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("AutomationLog Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("AutomationLog Id should be a valid PostgresId"),
		body("cycle").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("cycle.*.Occurance").optional().isString().withMessage("Occurance must be a non-empty string"),
		body("condition").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("condition.*.ParameterId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("ParameterId must be a non-empty string")
			.isMongoId()
			.withMessage("Parameter Id should be a valid Mongo"),
		body("condition.*.rangeMin").optional().isInt().withMessage("rangeMin must be a non-empty integer"),
		body("condition.*.rangeMax").optional().isInt().withMessage("rangeMax must be a non-empty integer"),
		body("condition.*.isMet").optional().isBoolean().withMessage("ParameterId must be a non-empty boolean"),
	];
};

export const validateActionSequenceDelete = () => {
	return [
		param("actionSequenceId")
			.isString()
			.notEmpty()
			.withMessage("ActionSequence Id ActionSequence must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("ActionSequence Id should be a valid PostgresId"),
	];
};

export const validateActionSequencesCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Action Sequence Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Name must be a non-empty string").trim(),
		body("data.*.order").isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("data.*.sceneId")
			.isString()
			.notEmpty()
			.withMessage("Scene Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("data.*.spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("data.*.automationLogId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("AutomationLog Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("AutomationLog Id should be a valid PostgresId"),
		body("data.*.cycle").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("data.*.cycle.*.Occurance").optional().isString().withMessage("Occurance must be a non-empty string"),
		body("data.*.condition").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("data.*.condition.*.ParameterId")
			.isString()
			.notEmpty()
			.withMessage("ParameterId must be a non-empty string")
			.isMongoId()
			.withMessage("Parameter Id should be a valid Mongo"),
		body("data.*.condition.*.rangeMin").optional().isInt().withMessage("rangeMin must be a non-empty integer"),
		body("data.*.condition.*.rangeMax").optional().isInt().withMessage("rangeMax must be a non-empty integer"),
		body("data.*.condition.*.isMet").optional().isBoolean().withMessage("ParameterId must be a non-empty boolean"),
	];
};

export const validateActionSequencesReadMany = () => {
	const actionSequenceFields = postgres.actionSequence.fields;
	const validFields = Object.keys(actionSequenceFields);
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

export const validateActionSequencesUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Action Sequence Array must not be Empty"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("ActionSequenceId ActionSequence must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("ActionSequence Id should be a valid PostgresId"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Name must be a non-empty string").trim(),
		body("data.*.order").optional().isInt().notEmpty().withMessage("Order must be a non-empty integer").trim(),
		body("data.*.sceneId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Scene Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Scene Id should be a valid PostgresId"),
		body("data.*.spaceId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Space Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space Id should be a valid PostgresId"),
		body("data.*.automationLogId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("AutomationLog Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("AutomationLog Id should be a valid PostgresId"),
		body("data.*.cycle").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("data.*.cycle.*.Occurance").optional().isString().withMessage("Occurance must be a non-empty string"),
		body("data.*.condition").optional().isObject().withMessage("Cycle must be a non-empty string"),
		body("data.*.condition.*.ParameterId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("ParameterId must be a non-empty string")
			.isMongoId()
			.withMessage("Parameter Id should be a valid Mongo"),
		body("data.*.condition.*.rangeMin").optional().isInt().withMessage("rangeMin must be a non-empty integer"),
		body("data.*.condition.*.rangeMax").optional().isInt().withMessage("rangeMax must be a non-empty integer"),
		body("data.*.condition.*.isMet").optional().isBoolean().withMessage("ParameterId must be a non-empty boolean"),
	];
};

export const validateActionSequencesDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Invalid ActionSequence Id in Ids Array")
			.custom(isPostgresId)
			.withMessage("ActionSequence Id should be a valid PostgresId"),
	];
};
