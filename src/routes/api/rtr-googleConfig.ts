// import express, { NextFunction, Request, Response } from "express";
// import {
// 	srvcGoogleConfigCreateType,
// 	srvcGoogleConfigDelete,
// 	srvcGoogleConfigDeleteMany,
// 	srvcGoogleConfigReadById,
// 	srvcGoogleConfigReadByIdType,
// 	srvcGoogleConfigReadMany,
// 	srvcGoogleConfigReadManyById,
// 	srvcRevisionCreate,
// 	srvcRevisionCreateMany,
// } from "../../core/services";
// import {
// 	validateGoogleConfigCreate,
// 	validateGoogleConfigDelete,
// 	validateGoogleConfigRead,
// 	validateGoogleConfigUpdate,
// 	validateGoogleConfigsCreateMany,
// 	validateGoogleConfigsDeleteMany,
// 	validateGoogleConfigsReadMany,
// 	validateGoogleConfigsUpdateMany,
// } from "../../middleware/route-validations/rvs-googleConfig";

// import {handleAuthRouting} from "../../middleware/authentication/mw-auth";
// import { cacheRoute } from "../../core/caching/mw-cache";
// import { sanitizeAndValidate } from "../../middleware/route-validations";
// import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
// import { serverLogger } from "../../core/utils/logger/serverLogger";
// import {
// 	handleGoogleConfigCreate,
// 	handleGoogleConfigCreateMany,
// 	handleGoogleConfigUpdate,
// 	handleGoogleConfigUpdateMany,
// } from "../../core/controllers/api/ctrl-googleConfig";

// /**
//  * This file contains routes related to GoogleConfig API router
//  */

// const router = express.Router({ mergeParams: true });

// /**
//  * @typedef {Object} GoogleConfigAndGoogleConfigThingGroupResult
//  * @property {GoogleConfig} GoogleConfigThingGroup - The Parameter object.
//  * @property {GoogleConfigThingGroup} GoogleConfigThingGroup - The Vendor object.
//  */

// /**
//  * This is a router which is used to perform a create operation on GoogleConfig and return GoogleConfig and GoogleConfig Thing Group in response.
//  *
//  * @function
//  * @name POST /api/googleConfig/create/one
//  *
//  * @property {string} name - The name of the googleConfig. Must be a non-empty string.
//  * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [description] - (Optional) The description of the googleConfig. Must be a string.
//  * @property {string | undefined} [googleConfigCode] - (Optional) The googleConfig code name. Must be a non-empty string.
//  * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {GoogleConfigAndGoogleConfigThingGroupResult} - Express Response object includes GoogleConfig and GoogleConfig Thing Group for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/create/one",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigCreate())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
// 			const { googleConfig } = await handleGoogleConfigCreate(req.body);
// 			res.status(200).json({ data: { googleConfig }, message: "GoogleConfig Created Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a read operation on GoogleConfig and return it in response.
//  *
//  * :googleConfigId should be replaced with the Id of the GoogleConfig.
//  *
//  * @function
//  * @name GET /api/googleConfig/read/one/:googleConfigId
//  *
//  * @return {GoogleConfig} - Express Response object includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.get(
// 	"/read/one/:googleConfigId",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigRead())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			serverLogger.info("GoogleConfig Successfully Retrieved: " + req?.googleConfig?.id, {
// 				documentId: req?.googleConfig?.id,
// 				documentName: req?.googleConfig?.trait,
// 				documentType: "GOOGLECONFIG",
// 				operation: "READ",
// 				ref: {
// 					trait: req?.googleConfig?.trait,
// 					value: req?.googleConfig?.value,
// 					parameterId: req?.googleConfig?.parameterId,
// 					actionTemplateId: req?.googleConfig?.actionTemplateId,
// 					itemId: req?.googleConfig?.itemId,
// 				},
// 			});
// 			res.status(200).json({ data: req.googleConfig, message: "GoogleConfig Type Policy Retrieved Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a update operation on GoogleConfig and return it in response.
//  *
//  * :googleConfigId should be replaced with the Id of the GoogleConfig.
//  *
//  * @function
//  * @name PATCH /api/googleConfig/update/one/:googleConfigId
//  *
//  * @property {string | undefined} [name] - (Optional) The name of the googleConfig. Must be a non-empty string.
//  * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [description] - (Optional) The description of the googleConfig. Must be a string.
//  * @property {string | undefined} [googleConfigCode] - (Optional) The googleConfig code name. Must be a non-empty string.
//  * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
//  * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {GoogleConfig} - Express Response object includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.patch(
// 	"/update/one/:googleConfigId",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigUpdate())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (!req.googleConfig) throw new ServerError("Invalid GoogleConfig Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
// 			const updatedGoogleConfig = await handleGoogleConfigUpdate({ googleConfig: req.googleConfig, data: req.body });
// 			await srvcRevisionCreate({
// 				data: {
// 					documentId: updatedGoogleConfig.id,
// 					newDocument: updatedGoogleConfig,
// 					oldDocument: req.googleConfig,
// 					requestedUpdate: req.body,
// 					// documentName: "GOOGLECONFIG",
// 					accountId: req.account?.id,
// 				},
// 			});
// 			res.status(200).json({ data: updatedGoogleConfig, message: "GoogleConfig Type Updated Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /*
//  * Protected Delete Route
//  */

// /*
//  * Protected Delete Route
//  */

// /**
//  * This is a router which is used to perform a delete operation on GoogleConfig and return it in response.
//  *
//  * ":googleConfigId" should be replaced with the Id of the GoogleConfig.
//  *
//  * @function
//  * @name DELETE /api/googleConfig/delete/one/:googleConfigId
//  *
//  * @return {GoogleConfig} - Express Response object includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.delete(
// 	"/delete/one/:googleConfigId",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigDelete())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (!req.googleConfig) throw new ServerError("Could not find GoogleConfig. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
// 			const googleConfig = await srvcGoogleConfigDelete({ where: { id: req.googleConfig?.id } });
// 			serverLogger.info("GoogleConfig Successfully Deleted: " + googleConfig?.id, {
// 				documentId: googleConfig?.id,
// 				documentName: googleConfig?.trait,
// 				documentType: "GOOGLECONFIG",
// 				operation: "DELETE",
// 				ref: {
// 					trait: googleConfig?.trait,
// 					value: googleConfig?.value,
// 					parameterId: googleConfig?.parameterId,
// 					actionTemplateId: googleConfig?.actionTemplateId,
// 					itemId: googleConfig?.itemId,
// 				},
// 			});
// 			res.status(200).json({ data: googleConfig, message: "GoogleConfig Type Deleted Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a create operation on multiple GoogleConfigs and return array of GoogleConfig and GoogleConfig Thing Group in response.
//  *
//  * @function
//  * @name POST /api/googleConfig/create/many
//  *
//  * @property {object[]} data - The array of googleConfig input object.
//  * @property {string} data[].name - The name of the googleConfig. Must be a non-empty string.
//  * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [data[].description] - (Optional) The description of the googleConfig. Must be a string.
//  * @property {string | undefined} [data[].googleConfigCode] - (Optional) The googleConfig code name. Must be a non-empty string.
//  * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {GoogleConfigAndGoogleConfigThingGroupResult[]} - Express Response array of objects includes GoogleConfig and GoogleConfig Thing Group for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/create/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigsCreateMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (req.body.data.length > 20) {
// 				throw new ServerError(
// 					"Max Limit Breach: No More than 20 Documents can be created at one time.",
// 					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
// 				);
// 			}
// 			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
// 			const resp = await handleGoogleConfigCreateMany(req.body.data);
// 			const response = resp.filter((res) => res.status === "fulfilled") as
// 				| PromiseFulfilledResult<{
// 					googleConfig: srvcGoogleConfigCreateType;
// 				}>[]
// 				| undefined;
// 			if (!response) throw new ServerError("No GoogleConfigTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
// 			res.status(200).json({ data: resp, message: "GoogleConfigs Created Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a read operation on multiple GoogleConfig and return it in response.
//  *
//  * @function
//  * @name POST /api/googleConfig/read/many
//  *
//  * @property {object} where - The condition object for querying records with googleConfig fields.
//  * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
//  * @property {object} [select] - Use select to return specific fields by assigning true to it.
//  * @property {number} [skip] - uses skip to skip a certain number of results.
//  * @property {number} [take] - uses take to  select a limited range.
//  *
//  * @return {GoogleConfig[]} - Express Response array of objects includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/read/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigsReadMany()), cacheRoute()],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const googleConfigs = await srvcGoogleConfigReadMany({
// 				where: { ...req.body.where, clusterId: req.cluster?.id },
// 				select: req.body.select,
// 				orderBy: req.body.orderBy,
// 				skip: req.body.skip,
// 				take: req.body.take,
// 			});
// 			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(googleConfigs), 90);
// 			serverLogger.info("GoogleConfigs Successfully Retrieved.", {
// 				documentType: "GOOGLECONFIG",
// 				operation: "READMANY",
// 				context: {
// 					query: JSON.stringify({
// 						where: { ...req.body.where, clusterId: req.cluster?.id },
// 						select: req.body.select,
// 						orderBy: req.body.orderBy,
// 						skip: req.body.skip,
// 						take: req.body.take,
// 					}),
// 				},
// 			});
// 			res.status(200).json({ data: googleConfigs, message: "GoogleConfigs Read Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a update operation on multiple GoogleConfigs and return array of GoogleConfigs in response.
//  *
//  * @function
//  * @name PATCH /api/googleConfig/update/many
//  *
//  * @property {object[]} data - The array of googleConfig input object.
//  * @property {string} data[].id - The Id of the googleConfig. Must be a non-empty string.
//  * @property {string} [data[].name] - The name of the googleConfig. Must be a non-empty string.
//  * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [data[].description] - (Optional) The description of the googleConfig. Must be a string.
//  * @property {string | undefined} [data[].googleConfigCode] - (Optional) The googleConfig code name. Must be a non-empty string.
//  * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {GoogleConfig[]} - Express Response array of objects includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.patch(
// 	"/update/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigsUpdateMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (req.body.data.length > 20) {
// 				throw new ServerError(
// 					"Max Limit Breach: No More than 20 Documents can be created at one time.",
// 					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
// 				);
// 			}
// 			const updatedGoogleConfigs = await handleGoogleConfigUpdateMany({ data: req.body.data });
// 			if (updatedGoogleConfigs.documentStore && updatedGoogleConfigs.documentStore.length > 0)
// 				await srvcRevisionCreateMany({ data: updatedGoogleConfigs.documentStore });
// 			res.status(200).json({ data: updatedGoogleConfigs.googleConfigs, message: "GoogleConfigs Updated Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a delete operation on multiple GoogleConfigs and return array of GoogleConfigs in response.
//  *
//  * @function
//  * @name DELETE /api/googleConfig/delete/many
//  *
//  * @property {string[]} ids - Array of GoogleConfig Ids to be deleted.
//  *
//  * @return {GoogleConfig[]} - Express Response array of objects includes GoogleConfig for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.delete(
// 	"/delete/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateGoogleConfigsDeleteMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const googleConfigs = await srvcGoogleConfigReadManyById(req.body.data.ids);
// 			if (googleConfigs && googleConfigs.length > 0) {
// 				await srvcGoogleConfigDeleteMany({ where: { id: { in: req.body.data.ids } } });
// 			}
// 			serverLogger.info("GoogleConfigs Successfully Deleted", {
// 				documentIds: req.body.data.ids,
// 				documentType: "GOOGLECONFIG",
// 				operation: "DELETEMANY",
// 			});
// 			res.status(200).json({ data: googleConfigs, message: "GoogleConfigs Deleted Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a middleware to retrieve a GoogleConfig by ID and attach it to the request object.
//  *
//  * @function
//  * @name googleConfigIdMiddleware
//  * @memberof router
//  * @property {Request} req - Express Request object containing client request information.
//  * @property {Response} res - Express Response object for sending the server response.
//  * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
//  *
//  * @throws {Error} If the specified GoogleConfig is not found.
//  *
//  */

// router.param("googleConfigId", async (req, res, next) => {
// 	try {
// 		const googleConfig: srvcGoogleConfigReadByIdType = await srvcGoogleConfigReadById(req.params.googleConfigId);
// 		if (!googleConfig)
// 			throw new ServerError("Could not find the specified GoogleConfig. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
// 		else {
// 			req.googleConfig = googleConfig;
// 			next();
// 		}
// 	} catch (err) {
// 		next(err);
// 	}
// });

// export default router;
