import { body, param } from "express-validator";
import { isDeviceValid, isPostgresId, objectFieldCheck } from ".";

import { postgres } from "../../core/prisma";
import { $Enums } from "../../core/prisma/generated/postgresClient";

export const validateClusterCreate = () => {
	return [
		body("name").isString().notEmpty().withMessage("Cluster Name must be a non-empty string").trim(),
		body("domain").isString().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("icon").isString().notEmpty().withMessage("Cluster Icon must be a non-empty string").trim(),
		body("isClusterSetup").optional().isBoolean().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("organizationId")
			.isString()
			.notEmpty()
			.withMessage("Organization Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Organization Id should be a valid PostgresId"),
		body("clusterType").isString().notEmpty().trim().isIn(Object.keys($Enums.ClusterType)).withMessage("Invalid Cluster Type"),
		body("setupState").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.SetupState)).withMessage("Invalid Setup State Type"),
		body("paymentPlan").isString().notEmpty().trim().isIn(Object.keys($Enums.SubscriptionPlan)).withMessage("Invalid Payment Plan Type"),
		body("DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id"),
		body("ItemIds").optional().isArray().withMessage("Item Ids must be a non-empty Array"),
		body("ItemIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Ids must be a string containing the Item Id"),
		body("ItemTypeIds").optional().isArray().withMessage("Item Type Ids must be a non-empty Array"),
		body("ItemTypeIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Type Ids must be a string containing the Item Type Id"),
		body("CommunicationPolicyIds").optional().isArray().withMessage("Communication Policy Ids must be a non-empty Array"),
		body("CommunicationPolicyIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Communication Policy Ids must be a string containing the Communication Policy Id"),
		body("ParameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("ParameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id"),
	];
};

export const validateClusterRead = () => {
	return [
		param("clusterId")
			.isString()
			.notEmpty()
			.withMessage("Cluster Id Cluster must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Cluster Id should be a valid PostgresId"),
	];
};

export const validateClusterUpdate = () => {
	return [
		param("clusterId")
			.isString()
			.notEmpty()
			.withMessage("Cluster Id Cluster must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Cluster Id should be a valid PostgresId"),
		body("name").optional().isString().notEmpty().withMessage("Cluster Name must be a non-empty string").trim(),
		body("domain").optional().isString().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("icon").optional().isString().notEmpty().withMessage("Cluster Icon must be a non-empty string").trim(),
		body("isClusterSetup").optional().isBoolean().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("organizationId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Organization Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Organization Id should be a valid PostgresId"),
		body("clusterType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.ClusterType)).withMessage("Invalid Cluster Type"),
		body("setupState").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.SetupState)).withMessage("Invalid Setup State Type"),
		body("paymentPlan")
			.optional()
			.isString()
			.notEmpty()
			.trim()
			.isIn(Object.keys($Enums.SubscriptionPlan))
			.withMessage("Invalid Payment Plan Type"),
		body("DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id"),
		body("ItemIds").optional().isArray().withMessage("Item Ids must be a non-empty Array"),
		body("ItemIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Ids must be a string containing the Item Id"),
		body("ItemTypeIds").optional().isArray().withMessage("Item Type Ids must be a non-empty Array"),
		body("ItemTypeIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Type Ids must be a string containing the Item Type Id"),
		body("CommunicationPolicyIds").optional().isArray().withMessage("Communication Policy Ids must be a non-empty Array"),
		body("CommunicationPolicyIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Communication Policy Ids must be a string containing the Communication Policy Id"),
		body("ParameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("ParameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id"),
	];
};

export const validateClusterDelete = () => {
	return [
		param("clusterId")
			.isString()
			.notEmpty()
			.withMessage("Cluster Id Cluster must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Cluster Id should be a valid PostgresId"),
	];
};

export const validateClustersCreateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Cluster Array must not be Empty"),
		body("data.*.name").isString().notEmpty().withMessage("Cluster Name must be a non-empty string").trim(),
		body("data.*.domain").isString().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("data.*.icon").isString().notEmpty().withMessage("Cluster Icon must be a non-empty string").trim(),
		body("data.*.isClusterSetup").optional().isBoolean().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("data.*.organizationId")
			.isString()
			.notEmpty()
			.withMessage("Organization Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Organization Id should be a valid PostgresId"),
		body("data.*.clusterType").isString().notEmpty().trim().isIn(Object.keys($Enums.ClusterType)).withMessage("Invalid Cluster Type"),
		body("data.*.setupState")
			.optional()
			.isString()
			.notEmpty()
			.trim()
			.isIn(Object.keys($Enums.SetupState))
			.withMessage("Invalid Setup State Type"),
		body("data.*.paymentPlan").isString().notEmpty().trim().isIn(Object.keys($Enums.SubscriptionPlan)).withMessage("Invalid Payment Plan Type"),
		body("data.*.DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("data.*.DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id"),
		body("data.*.ItemIds").optional().isArray().withMessage("Item Ids must be a non-empty Array"),
		body("data.*.ItemIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Ids must be a string containing the Item Id"),
		body("data.*.ItemTypeIds").optional().isArray().withMessage("Item Type Ids must be a non-empty Array"),
		body("data.*.ItemTypeIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Type Ids must be a string containing the Item Type Id"),
		body("data.*.CommunicationPolicyIds").optional().isArray().withMessage("Communication Policy Ids must be a non-empty Array"),
		body("data.*.CommunicationPolicyIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Communication Policy Ids must be a string containing the Communication Policy Id"),
		body("data.*.ParameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("data.*.ParameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id"),
	];
};

export const validateClustersReadMany = () => {
	const clusterFields = postgres.cluster.fields;
	const validFields = Object.keys(clusterFields);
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

export const validateClustersUpdateMany = () => {
	return [
		body("data").isArray().notEmpty().withMessage("Cluster Array must not be Empty"),
		body("data.*.id")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("ClusterId Cluster must be a string, and cannot be empty")
			.custom(isPostgresId)
			.withMessage("Cluster Id should be a valid PostgresId"),
		body("data.*.name").optional().isString().notEmpty().withMessage("Cluster Name must be a non-empty string").trim(),
		body("data.*.domain").optional().isString().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("data.*.icon").optional().isString().notEmpty().withMessage("Cluster Icon must be a non-empty string").trim(),
		body("data.*.isClusterSetup").optional().isBoolean().notEmpty().withMessage("Cluster Domain must be a non-empty string").trim(),
		body("data.*.organizationId")
			.optional()
			.isString()
			.notEmpty()
			.withMessage("Organization Id Id must be a non-empty string")
			.custom(isPostgresId)
			.withMessage("Organization Id should be a valid PostgresId"),
		body("data.*.clusterType").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.ClusterType)).withMessage("Invalid Cluster Type"),
		body("data.*.setupState")
			.optional()
			.isString()
			.notEmpty()
			.trim()
			.isIn(Object.keys($Enums.SetupState))
			.withMessage("Invalid Setup State Type"),
		body("data.*.paymentPlan")
			.optional()
			.isString()
			.notEmpty()
			.trim()
			.isIn(Object.keys($Enums.SubscriptionPlan))
			.withMessage("Invalid Payment Plan Type"),
		body("data.*.DeviceIds").optional().isArray().withMessage("Device Ids must be a non-empty Array"),
		body("data.*.DeviceIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Device Ids must be a string containing the Device Id"),
		body("data.*.ItemIds").optional().isArray().withMessage("Item Ids must be a non-empty Array"),
		body("data.*.ItemIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Ids must be a string containing the Item Id"),
		body("data.*.ItemTypeIds").optional().isArray().withMessage("Item Type Ids must be a non-empty Array"),
		body("data.*.ItemTypeIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Item Type Ids must be a string containing the Item Type Id"),
		body("data.*.CommunicationPolicyIds").optional().isArray().withMessage("Communication Policy Ids must be a non-empty Array"),
		body("data.*.CommunicationPolicyIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Communication Policy Ids must be a string containing the Communication Policy Id"),
		body("data.*.ParameterIds").optional().isArray().withMessage("Parameter Ids must be a non-empty Array"),
		body("data.*.ParameterIds.*")
			.optional()
			.isMongoId()
			.isString()
			.notEmpty()
			.trim()
			.withMessage("The values in Parameter Ids must be a string containing the Parameter Id"),
	];
};

export const validateClustersDeleteMany = () => {
	return [
		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
		body("data.ids.*")
			.isString()
			.notEmpty()
			.withMessage("Invalid Cluster Id in Ids Array")
			.custom(isPostgresId)
			.withMessage("Cluster Id should be a valid PostgresId"),
	];
};
