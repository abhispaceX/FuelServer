// import { body, param } from "express-validator";
// import { isItemValid, isParameterValid, objectFieldCheck } from ".";

// import { mongo } from "../../core/prisma";
// import { $Enums } from "../../core/prisma/generated/mongoClient";

// export const validateGoogleConfigCreate = () => {
// 	return [
// 		body("value").optional().isString().notEmpty().withMessage("GoogleConfig value must be a non-empty string").trim(),
// 		body("trait").isString().notEmpty().trim().isIn(Object.keys($Enums.GoogleTrait)).withMessage("Invalid Variable Trait"),
// 		body("parameterId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Parameter Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Parameter Id needs to be a Database ID Key")
// 			.custom(isParameterValid)
// 			.withMessage("Invalid Parameter Id, This Parameter Does not exist within Cluster"),
// 		body("actionTemplateId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("ActionTemplate Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
// 		body("itemId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Item Id Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Item Id needs to be a Database ID Key")
// 			.custom(isItemValid)
// 			.withMessage("Item Id should be a valid mongoId"),
// 	];
// };

// export const validateGoogleConfigRead = () => {
// 	return [
// 		param("googleConfigId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("GoogleConfig Id GoogleConfig must be a string, and cannot be empty")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("GoogleConfig Id should be a valid mongoId"),
// 	];
// };

// export const validateGoogleConfigUpdate = () => {
// 	return [
// 		param("googleConfigId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("GoogleConfig Id GoogleConfig must be a string, and cannot be empty")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("GoogleConfig Id should be a valid mongoId"),
// 		body("value").optional().isString().notEmpty().withMessage("GoogleConfig value must be a non-empty string").trim(),
// 		body("trait").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.GoogleTrait)).withMessage("Invalid Variable Trait"),
// 		body("parameterId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Parameter Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Parameter Id needs to be a Database ID Key")
// 			.custom(isParameterValid)
// 			.withMessage("Invalid Parameter Id, This Parameter Does not exist within Cluster"),
// 		body("actionTemplateId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("ActionTemplate Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
// 		body("itemId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Item Id Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Item Id needs to be a Database ID Key")
// 			.custom(isItemValid)
// 			.withMessage("Item Id should be a valid mongoId")
// 			.trim(),
// 	];
// };

// export const validateGoogleConfigDelete = () => {
// 	return [
// 		param("googleConfigId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("GoogleConfig Id GoogleConfig must be a string, and cannot be empty")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("GoogleConfig Id should be a valid mongoId"),
// 	];
// };

// export const validateGoogleConfigsCreateMany = () => {
// 	return [
// 		body("data").isArray().notEmpty().withMessage("GoogleConfig Array must not be Empty"),
// 		body("data.*.value").optional().isString().notEmpty().withMessage("GoogleConfig value must be a non-empty string").trim(),
// 		body("data.*.trait").isString().notEmpty().trim().isIn(Object.keys($Enums.GoogleTrait)).withMessage("Invalid Variable Trait"),
// 		body("data.*.parameterId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Parameter Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Parameter Id needs to be a Database ID Key")
// 			.custom(isParameterValid)
// 			.withMessage("Invalid Parameter Id, This Parameter Does not exist within Cluster"),
// 		body("data.*.actionTemplateId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("ActionTemplate Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
// 		body("data.*.itemId")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Item Id Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Item Id needs to be a Database ID Key")
// 			.custom(isItemValid)
// 			.withMessage("Item Id should be a valid mongoId")
// 			.trim(),
// 	];
// };

// export const validateGoogleConfigsReadMany = () => {
// 	const googleConfigFields = mongo.googleConfig.fields;
// 	const validFields = Object.keys(googleConfigFields);
// 	return [
// 		body("where")
// 			.isObject()
// 			.withMessage("Where needs to be an object and cannot be empty")
// 			.custom((object) => {
// 				if (Object.keys(object).length === 0) {
// 					return false;
// 				}
// 				return objectFieldCheck(object, validFields);
// 			})
// 			.withMessage("Invalid Fields in Where clause, please review schema."),
// 		body("orderBy")
// 			.optional()
// 			.isObject()
// 			.withMessage("OrderBy needs to be an object and cannot be empty")
// 			.custom((object) => {
// 				if (Object.keys(object).length === 0) {
// 					return false;
// 				}
// 				return objectFieldCheck(object, validFields);
// 			})
// 			.withMessage("Invalid Fields in OrderBy clause, please review schema."),
// 		body("select")
// 			.optional()
// 			.isObject()
// 			.withMessage("Select needs to be an object and cannot be empty")
// 			.custom((object) => {
// 				if (Object.keys(object).length === 0) {
// 					return false;
// 				}
// 				return objectFieldCheck(object, validFields);
// 			})
// 			.withMessage("Invalid Fields in Select clause, please review schema."),
// 		body("skip").optional().isInt().notEmpty().withMessage("Skip must be a Number"),
// 		body("take").optional().isInt().notEmpty().withMessage("Take must be a Number"),
// 	];
// };

// export const validateGoogleConfigsUpdateMany = () => {
// 	return [
// 		body("data").isArray().notEmpty().withMessage("GoogleConfig Array must not be Empty"),
// 		body("data.*.id")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("GoogleConfigId GoogleConfig must be a string, and cannot be empty")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("GoogleConfig Id should be a valid mongoId"),
// 		body("data.*.value").optional().isString().notEmpty().withMessage("GoogleConfig value must be a non-empty string").trim(),
// 		body("data.*.trait").optional().isString().notEmpty().trim().isIn(Object.keys($Enums.GoogleTrait)).withMessage("Invalid Variable Trait"),
// 		body("data.*.parameterId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Parameter Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Parameter Id needs to be a Database ID Key")
// 			.custom(isParameterValid)
// 			.withMessage("Invalid Parameter Id, This Parameter Does not exist within Cluster"),
// 		body("data.*.actionTemplateId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("ActionTemplate Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("ActionTemplate Id needs to be a Database ID Key"),
// 		body("data.*.itemId")
// 			.optional()
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Item Id Id must be a non-empty string")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("Item Id needs to be a Database ID Key")
// 			.custom(isItemValid)
// 			.withMessage("Item Id should be a valid mongoId")
// 			.trim(),
// 	];
// };

// export const validateGoogleConfigsDeleteMany = () => {
// 	return [
// 		body("data.ids").isArray().notEmpty().withMessage("Ids needs to be an array and cannot be empty"),
// 		body("data.ids.*")
// 			.isString()
// 			.notEmpty()
// 			.withMessage("Invalid GoogleConfig Id in Ids Array")
// 			.trim()
// 			.isMongoId()
// 			.withMessage("GoogleConfig Id should be a valid mongoId"),
// 	];
// };
