import { body, param } from "express-validator";
import { isParameterValid, isPostgresId, objectFieldCheck, isDeviceValid } from ".";
import { postgres } from "../../core/prisma";
import { $Enums } from "../../core/prisma/generated/postgresClient";

export const validateSegmentCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Segment name must be a non-empty string").trim(),
		body("spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space ID must be a valid PostgreSQL ID"),
		body("DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("parentSegmentId").optional().isString().custom(isPostgresId).withMessage("Parent Segment ID must be a valid PostgreSQL ID"),
		body("segmentType").optional().isIn(Object.values($Enums.SegmentType)).withMessage("Invalid segment type"),
		body("segmentTypeId").optional().isString().withMessage("Segment Type ID must be a string"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateSegmentRead = () => {
	return [
		param("segmentId")
			.isString()
			.notEmpty()
			.withMessage("Segment ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Segment ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateSegmentUpdate = () => {
	return [
		body("name").optional().isString().notEmpty().withMessage("Segment name must be a non-empty string").trim(),
		body("DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("segmentType").optional().isIn(Object.values($Enums.SegmentType)).withMessage("Invalid segment type"),
		body("segmentTypeId").optional().isString().withMessage("Segment Type ID must be a string"),
		body("metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateSegmentDelete = () => {
	return [
		param("segmentId")
			.isString()
			.notEmpty()
			.withMessage("Segment ID parameter must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Segment ID must be a valid PostgreSQL ID")
			.trim(),
	];
};

export const validateSegmentsCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.name").isString().notEmpty().withMessage("Segment name must be a non-empty string").trim(),
		body("data.*.spaceId")
			.isString()
			.notEmpty()
			.withMessage("Space ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Space ID must be a valid PostgreSQL ID"),
		body("data.*.DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("data.*.DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.parentSegmentId").optional().isString().custom(isPostgresId).withMessage("Parent Segment ID must be a valid PostgreSQL ID"),
		body("data.*.segmentType").optional().isIn(Object.values($Enums.SegmentType)).withMessage("Invalid segment type"),
		body("data.*.segmentTypeId").optional().isString().withMessage("Segment Type ID must be a string"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateSegmentsReadMany = () => {
	let segmentFields = postgres.segment.fields;
	let validFields = Object.keys(segmentFields);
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

export const validateSegmentsUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Data must be a non-empty array"),
		body("data.*.id")
			.isString()
			.notEmpty()
			.withMessage("Segment ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Segment ID must be a valid PostgreSQL ID")
			.trim(),
		body("data.*.name").optional().isString().notEmpty().withMessage("Segment name must be a non-empty string").trim(),
		body("data.*.DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("data.*.DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id")
			.custom(isDeviceValid)
			.withMessage("Unauthorized Request: Invalid Device Id, This Device Does not exist within Cluster"),
		body("data.*.segmentType").optional().isIn(Object.values($Enums.SegmentType)).withMessage("Invalid segment type"),
		body("data.*.segmentTypeId").optional().isString().withMessage("Segment Type ID must be a string"),
		body("data.*.metadata").optional().isObject().withMessage("Metadata must be an object"),
	];
};

export const validateSegmentsDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("IDs must be a non-empty array"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Each Segment ID must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Each Segment ID must be a valid PostgreSQL ID"),
	];
};
