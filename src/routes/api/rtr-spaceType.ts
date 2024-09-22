import express, { NextFunction, Request, Response } from "express";
import {
	srvcSpaceTypeCreateType,
	srvcSpaceTypeDelete,
	srvcSpaceTypeDeleteMany,
	srvcSpaceTypeReadById,
	srvcSpaceTypeReadByIdType,
	srvcSpaceTypeReadMany,
	srvcSpaceTypeReadManyById,
} from "../../core/services";
import {
	validateSpaceTypeCreate,
	validateSpaceTypeDelete,
	validateSpaceTypeRead,
	validateSpaceTypeUpdate,
	validateSpaceTypesCreateMany,
	validateSpaceTypesDeleteMany,
	validateSpaceTypesReadMany,
	validateSpaceTypesUpdateMany,
} from "../../middleware/route-validations/rvs-spaceType";

import handleAuthRouting from "../../middleware/authentication/mw-auth-old";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import {
	handleSpaceTypeCreate,
	handleSpaceTypeCreateMany,
	handleSpaceTypeUpdate,
	handleSpaceTypeUpdateMany,
} from "../../core/controllers/api/ctrl-spaceType";

/**
 * This file contains routes related to SpaceType API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} SpaceTypeAndSpaceTypeThingGroupResult
 * @property {SpaceType} SpaceTypeThingGroup - The Parameter object.
 * @property {SpaceTypeThingGroup} SpaceTypeThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on SpaceType and return SpaceType and SpaceType Thing Group in response.
 *
 * @function
 * @name POST /api/spaceType/create/one
 *
 * @property {string} name - The name of the spaceType. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the spaceType. Must be a string.
 * @property {string | undefined} [spaceTypeCode] - (Optional) The spaceType code name. Must be a non-empty string.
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
 * @return {SpaceTypeAndSpaceTypeThingGroupResult} - Express Response object includes SpaceType and SpaceType Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypeCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { spaceType } = await handleSpaceTypeCreate(req.body, req?.cluster?.id);
			res.status(200).json({ data: { spaceType }, message: "SpaceType Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on SpaceType and return it in response.
 *
 * :spaceTypeId should be replaced with the Id of the SpaceType.
 *
 * @function
 * @name GET /api/spaceType/read/one/:spaceTypeId
 *
 * @return {SpaceType} - Express Response object includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:spaceTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypeRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("SpaceType Successfully Retrieved: " + req?.spaceType?.id, {
				documentId: req?.spaceType?.id,
				documentName: req?.spaceType?.name,
				documentType: "SPACETYPE",
				operation: "READ",
				ref: {
					clusterId: req?.spaceType?.clusterId,
				},
			});
			res.status(200).json({ data: req.spaceType, message: "SpaceType Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on SpaceType and return it in response.
 *
 * :spaceTypeId should be replaced with the Id of the SpaceType.
 *
 * @function
 * @name PATCH /api/spaceType/update/one/:spaceTypeId
 *
 * @property {string | undefined} [name] - (Optional) The name of the spaceType. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the spaceType. Must be a string.
 * @property {string | undefined} [spaceTypeCode] - (Optional) The spaceType code name. Must be a non-empty string.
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
 * @return {SpaceType} - Express Response object includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:spaceTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypeUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.spaceType) throw new ServerError("Invalid SpaceType Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedSpaceType = await handleSpaceTypeUpdate({ spaceType: req.spaceType, data: req.body });
			res.status(200).json({ data: updatedSpaceType, message: "SpaceType Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on SpaceType and return it in response.
 *
 * ":spaceTypeId" should be replaced with the Id of the SpaceType.
 *
 * @function
 * @name DELETE /api/spaceType/delete/one/:spaceTypeId
 *
 * @return {SpaceType} - Express Response object includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:spaceTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypeDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.spaceType) throw new ServerError("Could not find SpaceType. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const spaceType = await srvcSpaceTypeDelete({ where: { id: req.spaceType?.id } });
			serverLogger.info("SpaceType Successfully Deleted: " + spaceType?.id, {
				documentId: spaceType?.id,
				documentName: spaceType?.name,
				documentType: "SPACETYPE",
				operation: "DELETE",
				ref: {
					clusterId: spaceType?.clusterId,
				},
			});
			res.status(200).json({ data: spaceType, message: "SpaceType Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple SpaceTypes and return array of SpaceType and SpaceType Thing Group in response.
 *
 * @function
 * @name POST /api/spaceType/create/many
 *
 * @property {object[]} data - The array of spaceType input object.
 * @property {string} data[].name - The name of the spaceType. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the spaceType. Must be a string.
 * @property {string | undefined} [data[].spaceTypeCode] - (Optional) The spaceType code name. Must be a non-empty string.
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
 * @return {SpaceTypeAndSpaceTypeThingGroupResult[]} - Express Response array of objects includes SpaceType and SpaceType Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleSpaceTypeCreateMany(req.body.data, req?.cluster?.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					spaceType: srvcSpaceTypeCreateType;
					spaceTypeThingGroup: CreateThingGroupResponse;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No SpaceTypeTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "SpaceTypes Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple SpaceType and return it in response.
 *
 * @function
 * @name POST /api/spaceType/read/many
 *
 * @property {object} where - The condition object for querying records with spaceType fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {SpaceType[]} - Express Response array of objects includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const spaceTypes = await srvcSpaceTypeReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(spaceTypes), 90);
			serverLogger.info("SpaceTypes Successfully Retrieved.", {
				documentType: "SPACETYPE",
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
			res.status(200).json({ data: spaceTypes, message: "SpaceTypes Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple SpaceTypes and return array of SpaceTypes in response.
 *
 * @function
 * @name PATCH /api/spaceType/update/many
 *
 * @property {object[]} data - The array of spaceType input object.
 * @property {string} data[].id - The Id of the spaceType. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the spaceType. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the spaceType. Must be a string.
 * @property {string | undefined} [data[].spaceTypeCode] - (Optional) The spaceType code name. Must be a non-empty string.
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
 * @return {SpaceType[]} - Express Response array of objects includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const updatedSpaceTypes = await handleSpaceTypeUpdateMany({ data: req.body.data });
			if (updatedSpaceTypes.documentStore && updatedSpaceTypes.documentStore.length > 0)
				res.status(200).json({ data: updatedSpaceTypes.spaceTypes, message: "SpaceTypes Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple SpaceTypes and return array of SpaceTypes in response.
 *
 * @function
 * @name DELETE /api/spaceType/delete/many
 *
 * @property {string[]} ids - Array of SpaceType Ids to be deleted.
 *
 * @return {SpaceType[]} - Express Response array of objects includes SpaceType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateSpaceTypesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const spaceTypes = await srvcSpaceTypeReadManyById(req.body.data.ids);
			if (spaceTypes && spaceTypes.length > 0) {
				await srvcSpaceTypeDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("SpaceTypes Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "SPACETYPE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: spaceTypes, message: "SpaceTypes Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a SpaceType by ID and attach it to the request object.
 *
 * @function
 * @name spaceTypeIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified SpaceType is not found.
 *
 */

router.param("spaceTypeId", async (req, res, next) => {
	try {
		const spaceType: srvcSpaceTypeReadByIdType = await srvcSpaceTypeReadById(req.params.spaceTypeId);
		if (!spaceType)
			throw new ServerError("Could not find the specified SpaceType. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.spaceType = spaceType;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
