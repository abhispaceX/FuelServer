import express, { NextFunction, Request, Response } from "express";
import {
	srvcTriggerCreateType,
	srvcTriggerDelete,
	srvcTriggerDeleteMany,
	srvcTriggerReadById,
	srvcTriggerReadByIdType,
	srvcTriggerReadMany,
	srvcTriggerReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateTriggerCreate,
	validateTriggerCreateDuplicates,
	validateTriggerDelete,
	validateTriggerRead,
	validateTriggerUpdate,
	validateTriggersCreateMany,
	validateTriggersDeleteMany,
	validateTriggersReadMany,
	validateTriggersUpdateMany,
} from "../../middleware/route-validations/rvs-trigger";

import { handleAuthRouting } from "@/core/middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import {
	handleTriggerCreate,
	handleTriggerCreateDuplicates,
	handleTriggerCreateMany,
	handleTriggerUpdate,
	handleTriggerUpdateMany,
} from "../../core/controllers/api/ctrl-trigger";

/**
 * This file contains routes related to Trigger API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} TriggerAndTriggerThingGroupResult
 * @property {Trigger} TriggerThingGroup - The Parameter object.
 * @property {TriggerThingGroup} TriggerThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Trigger and return Trigger and Trigger Thing Group in response.
 *
 * @function
 * @name POST /api/trigger/create/one
 *
 * @property {string} name - The name of the trigger. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the trigger. Must be a string.
 * @property {string | undefined} [triggerCode] - (Optional) The trigger code name. Must be a non-empty string.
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
 * @return {TriggerAndTriggerThingGroupResult} - Express Response object includes Trigger and Trigger Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateTriggerCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { trigger } = await handleTriggerCreate(req.body);
			res.status(200).json({ data: { trigger }, message: "Trigger Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Trigger and return it in response.
 *
 * :triggerId should be replaced with the Id of the Trigger.
 *
 * @function
 * @name GET /api/trigger/read/one/:triggerId
 *
 * @return {Trigger} - Express Response object includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:triggerId",
	[handleAuthRouting, sanitizeAndValidate(validateTriggerRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Trigger Successfully Retrieved: " + req?.trigger?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: req?.trigger?.id,
				documentName: req?.trigger?.name,
				documentType: "TRIGGER",
				operation: "READ",
				ref: {
					name: req?.trigger?.name,
					order: req?.trigger?.order,
					deviceId: req?.trigger?.deviceId,
					actionTemplateId: req?.trigger?.actionTemplateId,
					actionSequenceId: req?.trigger?.actionSequenceId,
				},
			});
			res.status(200).json({ data: req.trigger, message: "Trigger Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Trigger and return it in response.
 *
 * :triggerId should be replaced with the Id of the Trigger.
 *
 * @function
 * @name PATCH /api/trigger/update/one/:triggerId
 *
 * @property {string | undefined} [name] - (Optional) The name of the trigger. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the trigger. Must be a string.
 * @property {string | undefined} [triggerCode] - (Optional) The trigger code name. Must be a non-empty string.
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
 * @return {Trigger} - Express Response object includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:triggerId",
	[handleAuthRouting, sanitizeAndValidate(validateTriggerUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.trigger) throw new ServerError("Invalid Trigger Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedTrigger = await handleTriggerUpdate({ trigger: req.trigger, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: updatedTrigger.id,
					newDocument: updatedTrigger,
					oldDocument: req.trigger,
					requestedUpdate: req.body,
					// documentName: "TRIGGER",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedTrigger, message: "Trigger Type Updated Successfully" });
		} catch (err) {
			next(err);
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
 * This is a router which is used to perform a delete operation on Trigger and return it in response.
 *
 * ":triggerId" should be replaced with the Id of the Trigger.
 *
 * @function
 * @name DELETE /api/trigger/delete/one/:triggerId
 *
 * @return {Trigger} - Express Response object includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:triggerId",
	[handleAuthRouting, sanitizeAndValidate(validateTriggerDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.trigger) throw new ServerError("Could not find Trigger. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const trigger = await srvcTriggerDelete({ where: { id: req.trigger?.id } });
			serverLogger.info("Trigger Successfully Deleted: " + trigger?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: trigger?.id,
				documentName: trigger?.name,
				documentType: "TRIGGER",
				operation: "DELETE",
				ref: {
					name: trigger?.name,
					order: trigger?.order,
					DeviceId: trigger?.deviceId,
					ActionTemplateId: trigger?.actionTemplateId,
					actionSequenceId: trigger?.actionSequenceId,
				},
			});
			res.status(200).json({ data: trigger, message: "Trigger Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Triggers and return array of Trigger and Trigger Thing Group in response.
 *
 * @function
 * @name POST /api/trigger/create/many
 *
 * @property {object[]} data - The array of trigger input object.
 * @property {string} data[].name - The name of the trigger. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the trigger. Must be a string.
 * @property {string | undefined} [data[].triggerCode] - (Optional) The trigger code name. Must be a non-empty string.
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
 * @return {TriggerAndTriggerThingGroupResult[]} - Express Response array of objects includes Trigger and Trigger Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateTriggersCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleTriggerCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					trigger: srvcTriggerCreateType;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No TriggerTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Triggers Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Trigger and return it in response.
 *
 * @function
 * @name POST /api/trigger/read/many
 *
 * @property {object} where - The condition object for querying records with trigger fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Trigger[]} - Express Response array of objects includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateTriggersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const triggers = await srvcTriggerReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(triggers), 90);
			serverLogger.info("Triggers Successfully Retrieved.", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentType: "TRIGGER",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: triggers, message: "Triggers Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Triggers and return array of Triggers in response.
 *
 * @function
 * @name PATCH /api/trigger/update/many
 *
 * @property {object[]} data - The array of trigger input object.
 * @property {string} data[].id - The Id of the trigger. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the trigger. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the trigger. Must be a string.
 * @property {string | undefined} [data[].triggerCode] - (Optional) The trigger code name. Must be a non-empty string.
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
 * @return {Trigger[]} - Express Response array of objects includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateTriggersUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedTriggers = await handleTriggerUpdateMany({ data: req.body.data });
			if (updatedTriggers.documentStore && updatedTriggers.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedTriggers.documentStore });
			res.status(200).json({ data: updatedTriggers.triggers, message: "Triggers Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Triggers and return array of Triggers in response.
 *
 * @function
 * @name DELETE /api/trigger/delete/many
 *
 * @property {string[]} ids - Array of Trigger Ids to be deleted.
 *
 * @return {Trigger[]} - Express Response array of objects includes Trigger for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateTriggersDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const triggers = await srvcTriggerReadManyById(req.body.data.ids);
			if (triggers && triggers.length > 0) {
				await srvcTriggerDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Triggers Successfully Deleted", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentIds: req.body.data.ids,
				documentType: "TRIGGER",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: triggers, message: "Triggers Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/create/duplicates",
	[handleAuthRouting, sanitizeAndValidate(validateTriggerCreateDuplicates())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req?.body?.utterances && req?.body?.utterances?.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleTriggerCreateDuplicates(req.body);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					trigger: srvcTriggerCreateType;
				}>[]
				| undefined;
			if (!response || response.length === 0)
				throw new ServerError("No Triggers were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Triggers Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Trigger by ID and attach it to the request object.
 *
 * @function
 * @name triggerIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Trigger is not found.
 *
 */

router.param("triggerId", async (req, res, next) => {
	try {
		const trigger: srvcTriggerReadByIdType = await srvcTriggerReadById(req.params.triggerId);
		if (!trigger) throw new ServerError("Could not find the specified Trigger. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.trigger = trigger;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
