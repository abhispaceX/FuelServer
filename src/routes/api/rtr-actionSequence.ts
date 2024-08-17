import express, { NextFunction, Request, Response } from "express";
import {
	handleActionSequenceCreate,
	handleActionSequenceCreateMany,
	handleActionSequenceUpdate,
	handleActionSequenceUpdateMany,
} from "../../core/controllers/api/ctrl-actionSequence";
import {
	srvcActionSequenceCreateType,
	srvcActionSequenceDelete,
	srvcActionSequenceDeleteMany,
	srvcActionSequenceReadById,
	srvcActionSequenceReadByIdType,
	srvcActionSequenceReadMany,
	srvcActionSequenceReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateActionSequenceCreate,
	validateActionSequenceDelete,
	validateActionSequenceRead,
	validateActionSequenceUpdate,
	validateActionSequencesCreateMany,
	validateActionSequencesDeleteMany,
	validateActionSequencesReadMany,
	validateActionSequencesUpdateMany,
} from "../../middleware/route-validations/rvs-actionSequence";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import { deleteJob, deleteManyJobs } from "../../core/controllers/event/ctrl-queue";

/**
 * This file contains routes related to ActionSequence API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ActionSequenceAndActionSequenceThingGroupResult
 * @property {ActionSequence} ActionSequenceThingGroup - The Parameter object.
 * @property {ActionSequenceThingGroup} ActionSequenceThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on ActionSequence and return ActionSequence and ActionSequence Thing Group in response.
 *
 * @function
 * @name POST /api/actionSequence/create/one
 *
 * @property {string} name - The name of the actionSequence. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the actionSequence. Must be a string.
 * @property {string | undefined} [actionSequenceCode] - (Optional) The actionSequence code name. Must be a non-empty string.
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
 * @return {ActionSequenceAndActionSequenceThingGroupResult} - Express Response object includes ActionSequence and ActionSequence Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateActionSequenceCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { actionSequence } = await handleActionSequenceCreate(req.body);
			res.status(200).json({ data: { actionSequence }, message: "ActionSequence Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on ActionSequence and return it in response.
 *
 * :actionSequenceId should be replaced with the Id of the ActionSequence.
 *
 * @function
 * @name GET /api/actionSequence/read/one/:actionSequenceId
 *
 * @return {ActionSequence} - Express Response object includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:actionSequenceId",
	[authMiddleware, sanitizeAndValidate(validateActionSequenceRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("ActionSequence Successfully Retrieved: " + req?.actionSequence?.id, {
				documentId: req?.actionSequence?.id,
				documentName: req?.actionSequence?.name,
				documentType: "ACTIONSEQUENCE",
				operation: "READ",
				ref: {
					name: req?.actionSequence?.name,
					order: req?.actionSequence?.order,
					sceneId: req?.actionSequence?.sceneId,
					spaceId: req?.actionSequence?.spaceId,
					cycleId: req?.actionSequence?.cycleId,
					conditionId: req?.actionSequence?.conditionId,
					automationLogId: req?.actionSequence?.automationLogId,
				},
			});
			res.status(200).json({ data: req.actionSequence, message: "ActionSequence Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on ActionSequence and return it in response.
 *
 * :actionSequenceId should be replaced with the Id of the ActionSequence.
 *
 * @function
 * @name PATCH /api/actionSequence/update/one/:actionSequenceId
 *
 * @property {string | undefined} [name] - (Optional) The name of the actionSequence. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the actionSequence. Must be a string.
 * @property {string | undefined} [actionSequenceCode] - (Optional) The actionSequence code name. Must be a non-empty string.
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
 * @return {ActionSequence} - Express Response object includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:actionSequenceId",
	[authMiddleware, sanitizeAndValidate(validateActionSequenceUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionSequence) throw new ServerError("Invalid ActionSequence Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedActionSequence = await handleActionSequenceUpdate({ actionSequence: req.actionSequence, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: updatedActionSequence.id,
					newDocument: updatedActionSequence,
					oldDocument: req.actionSequence,
					requestedUpdate: req.body,
					// documentName: "ACTIONSEQUENCE",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedActionSequence, message: "ActionSequence Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on ActionSequence and return it in response.
 *
 * ":actionSequenceId" should be replaced with the Id of the ActionSequence.
 *
 * @function
 * @name DELETE /api/actionSequence/delete/one/:actionSequenceId
 *
 * @return {ActionSequence} - Express Response object includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:actionSequenceId",
	[authMiddleware, sanitizeAndValidate(validateActionSequenceDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionSequence)
				throw new ServerError("Could not find ActionSequence. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const actionSequence = await srvcActionSequenceDelete({ where: { id: req.actionSequence?.id } });
			serverLogger.info("ActionSequence Successfully Deleted: " + actionSequence?.id, {
				documentId: actionSequence?.id,
				// documentName: actionSequence?.name,
				documentType: "ACTIONSEQUENCE",
				operation: "DELETE",
				ref: {
					name: actionSequence?.name,
					order: actionSequence?.order,
					sceneId: actionSequence?.sceneId,
					spaceId: actionSequence?.spaceId,
					cycleId: actionSequence?.cycleId,
					conditionId: actionSequence?.conditionId,
					automationLogId: actionSequence?.automationLogId,
				},
			});
			await deleteJob(actionSequence);
			res.status(200).json({ data: actionSequence, message: "ActionSequence Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple ActionSequences and return array of ActionSequence and ActionSequence Thing Group in response.
 *
 * @function
 * @name POST /api/actionSequence/create/many
 *
 * @property {object[]} data - The array of actionSequence input object.
 * @property {string} data[].name - The name of the actionSequence. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the actionSequence. Must be a string.
 * @property {string | undefined} [data[].actionSequenceCode] - (Optional) The actionSequence code name. Must be a non-empty string.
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
 * @return {ActionSequenceAndActionSequenceThingGroupResult[]} - Express Response array of objects includes ActionSequence and ActionSequence Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionSequencesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleActionSequenceCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					actionSequence: srvcActionSequenceCreateType;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No ActionSequenceTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "ActionSequences Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple ActionSequence and return it in response.
 *
 * @function
 * @name POST /api/actionSequence/read/many
 *
 * @property {object} where - The condition object for querying records with actionSequence fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {ActionSequence[]} - Express Response array of objects includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateActionSequencesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const actionSequences = await srvcActionSequenceReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionSequences), 90);
			serverLogger.info("ActionSequences Successfully Retrieved.", {
				documentType: "ACTIONSEQUENCE",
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
			res.status(200).json({ data: actionSequences, message: "ActionSequences Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple ActionSequences and return array of ActionSequences in response.
 *
 * @function
 * @name PATCH /api/actionSequence/update/many
 *
 * @property {object[]} data - The array of actionSequence input object.
 * @property {string} data[].id - The Id of the actionSequence. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the actionSequence. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the actionSequence. Must be a string.
 * @property {string | undefined} [data[].actionSequenceCode] - (Optional) The actionSequence code name. Must be a non-empty string.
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
 * @return {ActionSequence[]} - Express Response array of objects includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionSequencesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedActionSequences = await handleActionSequenceUpdateMany({ data: req.body.data });
			if (updatedActionSequences.documentStore && updatedActionSequences.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedActionSequences.documentStore });
			res.status(200).json({ data: updatedActionSequences.actionSequences, message: "ActionSequences Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple ActionSequences and return array of ActionSequences in response.
 *
 * @function
 * @name DELETE /api/actionSequence/delete/many
 *
 * @property {string[]} ids - Array of ActionSequence Ids to be deleted.
 *
 * @return {ActionSequence[]} - Express Response array of objects includes ActionSequence for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateActionSequencesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const actionSequences = await srvcActionSequenceReadManyById(req.body.data.ids);
			if (actionSequences && actionSequences.length > 0) {
				await srvcActionSequenceDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			await deleteManyJobs(actionSequences);
			serverLogger.info("ActionSequences Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "ACTIONSEQUENCE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: actionSequences, message: "ActionSequences Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a ActionSequence by ID and attach it to the request object.
 *
 * @function
 * @name actionSequenceIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ActionSequence is not found.
 *
 */

router.param("actionSequenceId", async (req, res, next) => {
	try {
		const actionSequence: srvcActionSequenceReadByIdType = await srvcActionSequenceReadById(req.params.actionSequenceId);
		if (!actionSequence)
			throw new ServerError("Could not find the specified ActionSequence. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.actionSequence = actionSequence;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
