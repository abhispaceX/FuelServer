import express, { NextFunction, Request, Response } from "express";
import {
	handleActionTemplateCreate,
	handleActionTemplateCreateMany,
	handleActionTemplateDelete,
	handleActionTemplateUpdate,
	handleActionTemplateUpdateMany,
} from "../../controllers/api/ctrl-actionTemplate";
import {
	srvcItemUpdateOrganization,
	srvcItemUpdateVendor,
	srvcOrganizationUpdate,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorUpdate,
} from "../../data/services";
import {
	validateActionTemplateCreate,
	validateActionTemplateDelete,
	validateActionTemplateRead,
	validateActionTemplateUpdate,
	validateActionTemplatesCreateMany,
	validateActionTemplatesDeleteMany,
	validateActionTemplatesReadMany,
	validateActionTemplatesUpdateMany,
} from "../../middleware/route-validations/rvs-actionTemplate";

import { Iot } from "aws-sdk";
import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";
import {
	srvcActionTemplateCreateType,
	srvcActionTemplateDelete,
	srvcActionTemplateDeleteMany,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionTemplateReadMany,
} from "../../data/services/srvc-actionTemplate";

/**
 * This file contains routes related to ActionTemplate API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ItemAndItemThingGroupResult
 * @property {ActionTemplate} ItemThingGroup - The Parameter object.
 * @property {ItemThingGroup} ItemThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on ActionTemplate and return ActionTemplate and ActionTemplate Thing Group in response.
 *
 * @function
 * @name POST /api/actionTemplate/create/one
 *
 * @property {string} name - The name of the actionTemplate. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the actionTemplate. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The actionTemplate code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ItemAndItemThingGroupResult} - Express Response object includes ActionTemplate and ActionTemplate Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let actionTemplate = await handleActionTemplateCreate(req.body, req.organization.id);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on ActionTemplate and return it in response.
 *
 * :actionTemplateId should be replaced with the Id of the ActionTemplate.
 *
 * @function
 * @name GET /api/actionTemplate/read/one/:actionTemplateId
 *
 * @return {ActionTemplate} - Express Response object includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.actionTemplate, message: "ActionTemplate Type Policy Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a update operation on ActionTemplate and return it in response.
 *
 * :actionTemplateId should be replaced with the Id of the ActionTemplate.
 *
 * @function
 * @name PATCH /api/actionTemplate/update/one/:actionTemplateId
 *
 * @property {string | undefined} [name] - (Optional) The name of the actionTemplate. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the actionTemplate. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The actionTemplate code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ActionTemplate} - Express Response object includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionTemplate) throw new Error("Invalid ActionTemplate Id");
			let resp = await handleActionTemplateUpdate({ actionTemplate: req.actionTemplate, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: resp.updatedActionTemplate.id,
					newDocument: resp.updatedActionTemplate,
					oldDocument: req.actionTemplate,
					requestedUpdate: req.body,
					documentName: "GATEWAY",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: resp, message: "ActionTemplate Type Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Protected Delete Route
 */

/*
 * Protected Delete Route
 */

/**
 * This is a router which is used to perform a delete operation on ActionTemplate and return it in response.
 *
 * ":actionTemplateId" should be replaced with the Id of the ActionTemplate.
 *
 * @function
 * @name DELETE /api/actionTemplate/delete/one/:actionTemplateId
 *
 * @return {ActionTemplate} - Express Response object includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let _actionTemplate = await mongo.actionTemplate.findFirstOrThrow({
				where: { id: req.actionTemplate!.id },
			});
			let actionTemplate = await handleActionTemplateDelete(_actionTemplate, req.organization!);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Type Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple ActionTemplates and return array of ActionTemplate and ActionTemplate Thing Group in response.
 *
 * @function
 * @name POST /api/actionTemplate/create/many
 *
 * @property {object[]} data - The array of actionTemplate input object.
 * @property {string} data[].name - The name of the actionTemplate. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the actionTemplate. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The actionTemplate code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ItemAndItemThingGroupResult[]} - Express Response array of objects includes ActionTemplate and ActionTemplate Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let resp = await handleActionTemplateCreateMany(req.body.data, req.organization.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						actionTemplate: srvcActionTemplateCreateType;
				  }>[]
				| undefined;
			if (!response)
				throw {
					status: 400,
					err: new Error("No ActionTemplates were created, something went wrong."),
					data: resp,
				};
			res.status(200).json({ data: resp, message: "ActionTemplates Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple ActionTemplate and return it in response.
 *
 * @function
 * @name POST /api/actionTemplate/read/many
 *
 * @property {object} where - The condition object for querying records with actionTemplate fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {ActionTemplate[]} - Express Response array of objects includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplates = await srvcActionTemplateReadMany({
				where: { ...req.body.where },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionTemplates), 90);
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple ActionTemplates and return array of ActionTemplates in response.
 *
 * @function
 * @name PATCH /api/actionTemplate/update/many
 *
 * @property {object[]} data - The array of actionTemplate input object.
 * @property {string} data[].id - The Id of the actionTemplate. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the actionTemplate. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the actionTemplate. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The actionTemplate code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ActionTemplate[]} - Express Response array of objects includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			let updatedActionTemplates = await handleActionTemplateUpdateMany({ data: req.body.data });
			await srvcRevisionCreateMany({ data: updatedActionTemplates.documentStore });
			res.status(200).json({ data: updatedActionTemplates.actionTemplates, message: "ActionTemplates Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple ActionTemplates and return array of ActionTemplates in response.
 *
 * @function
 * @name DELETE /api/actionTemplate/delete/many
 *
 * @property {string[]} ids - Array of ActionTemplate Ids to be deleted.
 *
 * @return {ActionTemplate[]} - Express Response array of objects includes ActionTemplate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplates = await mongo.actionTemplate.findMany({
				where: { id: { in: req.body.data.ids } },
			});
			if (actionTemplates && actionTemplates.length > 0) {
				actionTemplates.forEach(async (e) => {
					await handleActionTemplateDelete(e, req.organization!);
				});
			}
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a middleware to retrieve a ActionTemplate by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ActionTemplate is not found.
 *
 */

router.param("actionTemplateId", async (req, res, next) => {
	try {
		let actionTemplate: srvcActionTemplateReadByIdType = await srvcActionTemplateReadById(req.params.actionTemplateId);
		if (!actionTemplate) throw new Error("Could not find the specified ActionTemplate. Check your url parameters.");
		else {
			req.actionTemplate = actionTemplate;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified ActionTemplate. Check your url parameters." });
	}
});

export default router;
