import express, { NextFunction, Request, Response } from "express";
import {
	srvcSpaceCreateType,
	srvcSpaceDelete,
	srvcSpaceDeleteMany,
	srvcSpaceReadById,
	srvcSpaceReadByIdType,
	srvcSpaceReadMany,
	srvcSpaceReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateSpaceCreate,
	validateSpaceDelete,
	validateSpaceRead,
	validateSpaceUpdate,
	validateSpacesCreateMany,
	validateSpacesDeleteMany,
	validateSpacesReadMany,
	validateSpacesUpdateMany,
} from "../../middleware/route-validations/rvs-space";

import handleAuthRouting from "../../middleware/authentication/mw-auth-old";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import { handleSpaceCreate, handleSpaceCreateMany, handleSpaceUpdate, handleSpaceUpdateMany } from "../../core/controllers/api/ctrl-space";

/**
 * This file contains routes related to Space API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} SpaceAndSpaceThingGroupResult
 * @property {Space} SpaceThingGroup - The Parameter object.
 * @property {SpaceThingGroup} SpaceThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Space and return Space and Space Thing Group in response.
 *
 * @function
 * @name POST /api/space/create/one
 *
 * @property {string} name - The name of the space. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the space. Must be a string.
 * @property {string | undefined} [spaceCode] - (Optional) The space code name. Must be a non-empty string.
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
 * @return {SpaceAndSpaceThingGroupResult} - Express Response object includes Space and Space Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post("/create/one", [handleAuthRouting, sanitizeAndValidate(validateSpaceCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const { space } = await handleSpaceCreate(req.body, req?.cluster?.id);
		res.status(200).json({ data: { space }, message: "Space Created Successfully" });
	} catch (err) {
		next(err);
	}
});

/**
 * This is a router which is used to perform a read operation on Space and return it in response.
 *
 * :spaceId should be replaced with the Id of the Space.
 *
 * @function
 * @name GET /api/space/read/one/:spaceId
 *
 * @return {Space} - Express Response object includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:spaceId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Space Successfully Retrieved: " + req?.space?.id, {
				documentId: req?.space?.id,
				documentName: req?.space?.name,
				documentType: "SCENE",
				operation: "READ",
				ref: {
					projectId: req?.space?.projectId,
					DeviceIds: req?.space?.DeviceIds,
				},
			});
			res.status(200).json({ data: req.space, message: "Space Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Space and return it in response.
 *
 * :spaceId should be replaced with the Id of the Space.
 *
 * @function
 * @name PATCH /api/space/update/one/:spaceId
 *
 * @property {string | undefined} [name] - (Optional) The name of the space. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the space. Must be a string.
 * @property {string | undefined} [spaceCode] - (Optional) The space code name. Must be a non-empty string.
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
 * @return {Space} - Express Response object includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:spaceId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.space) throw new ServerError("Invalid Space Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedSpace = await handleSpaceUpdate({ space: req.space, data: req.body }, req?.cluster?.id);
			await srvcRevisionCreate({
				data: {
					documentId: updatedSpace.id,
					newDocument: updatedSpace,
					oldDocument: req.space,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedSpace, message: "Space Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on Space and return it in response.
 *
 * ":spaceId" should be replaced with the Id of the Space.
 *
 * @function
 * @name DELETE /api/space/delete/one/:spaceId
 *
 * @return {Space} - Express Response object includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:spaceId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.space) throw new ServerError("Could not find Space. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const space = await srvcSpaceDelete({ where: { id: req.space?.id } });
			serverLogger.info("Space Successfully Deleted: " + space?.id, {
				documentId: space?.id,
				documentName: space?.name,
				documentType: "SCENE",
				operation: "DELETE",
				ref: {
					projectId: space?.projectId,
					DeviceIds: space?.DeviceIds,
				},
			});
			res.status(200).json({ data: space, message: "Space Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Spaces and return array of Space and Space Thing Group in response.
 *
 * @function
 * @name POST /api/space/create/many
 *
 * @property {object[]} data - The array of space input object.
 * @property {string} data[].name - The name of the space. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the space. Must be a string.
 * @property {string | undefined} [data[].spaceCode] - (Optional) The space code name. Must be a non-empty string.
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
 * @return {SpaceAndSpaceThingGroupResult[]} - Express Response array of objects includes Space and Space Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpacesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleSpaceCreateMany(req.body.data, req?.cluster?.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					space: srvcSpaceCreateType;
					spaceThingGroup: CreateThingGroupResponse;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No SpaceTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Spaces Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Space and return it in response.
 *
 * @function
 * @name POST /api/space/read/many
 *
 * @property {object} where - The condition object for querying records with space fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Space[]} - Express Response array of objects includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpacesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const spaces = await srvcSpaceReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(spaces), 90);
			serverLogger.info("Spaces Successfully Retrieved.", {
				documentType: "SCENE",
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
			res.status(200).json({ data: spaces, message: "Spaces Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Spaces and return array of Spaces in response.
 *
 * @function
 * @name PATCH /api/space/update/many
 *
 * @property {object[]} data - The array of space input object.
 * @property {string} data[].id - The Id of the space. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the space. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the space. Must be a string.
 * @property {string | undefined} [data[].spaceCode] - (Optional) The space code name. Must be a non-empty string.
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
 * @return {Space[]} - Express Response array of objects includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpacesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const updatedSpaces = await handleSpaceUpdateMany({ data: req.body.data }, req?.cluster?.id);
			if (updatedSpaces.documentStore && updatedSpaces.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedSpaces.documentStore });
			res.status(200).json({ data: updatedSpaces.spaces, message: "Spaces Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Spaces and return array of Spaces in response.
 *
 * @function
 * @name DELETE /api/space/delete/many
 *
 * @property {string[]} ids - Array of Space Ids to be deleted.
 *
 * @return {Space[]} - Express Response array of objects includes Space for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpacesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const spaces = await srvcSpaceReadManyById(req.body.data.ids);
			if (spaces && spaces.length > 0) {
				await srvcSpaceDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Spaces Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "SCENE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: spaces, message: "Spaces Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Space by ID and attach it to the request object.
 *
 * @function
 * @name spaceIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Space is not found.
 *
 */

router.param("spaceId", async (req, res, next) => {
	try {
		const space: srvcSpaceReadByIdType = await srvcSpaceReadById(req.params.spaceId);
		if (!space) throw new ServerError("Could not find the specified Space. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.space = space;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
