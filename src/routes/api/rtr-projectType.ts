import express, { NextFunction, Request, Response } from "express";
import {
	srvcProjectTypeCreateType,
	srvcProjectTypeDelete,
	srvcProjectTypeDeleteMany,
	srvcProjectTypeReadById,
	srvcProjectTypeReadByIdType,
	srvcProjectTypeReadMany,
	srvcProjectTypeReadManyById,
} from "../../core/services";
import {
	validateProjectTypeCreate,
	validateProjectTypeDelete,
	validateProjectTypeRead,
	validateProjectTypeUpdate,
	validateProjectTypesCreateMany,
	validateProjectTypesDeleteMany,
	validateProjectTypesReadMany,
	validateProjectTypesUpdateMany,
} from "../../middleware/route-validations/rvs-projectType";

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import {
	handleProjectTypeCreate,
	handleProjectTypeCreateMany,
	handleProjectTypeUpdate,
	handleProjectTypeUpdateMany,
} from "../../core/controllers/api/ctrl-projectType";

/**
 * This file contains routes related to ProjectType API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ProjectTypeAndProjectTypeThingGroupResult
 * @property {ProjectType} ProjectTypeThingGroup - The Parameter object.
 * @property {ProjectTypeThingGroup} ProjectTypeThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on ProjectType and return ProjectType and ProjectType Thing Group in response.
 *
 * @function
 * @name POST /api/projectType/create/one
 *
 * @property {string} name - The name of the projectType. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the projectType. Must be a string.
 * @property {string | undefined} [projectTypeCode] - (Optional) The projectType code name. Must be a non-empty string.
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
 * @return {ProjectTypeAndProjectTypeThingGroupResult} - Express Response object includes ProjectType and ProjectType Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypeCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { projectType } = await handleProjectTypeCreate(req.body, req?.cluster?.id);
			res.status(200).json({ data: { projectType }, message: "ProjectType Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on ProjectType and return it in response.
 *
 * :projectTypeId should be replaced with the Id of the ProjectType.
 *
 * @function
 * @name GET /api/projectType/read/one/:projectTypeId
 *
 * @return {ProjectType} - Express Response object includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:projectTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypeRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("ProjectType Successfully Retrieved: " + req?.projectType?.id, {
				documentId: req?.projectType?.id,
				documentName: req?.projectType?.name,
				documentType: "PROJECTTYPE",
				operation: "READ",
				ref: {
					clusterId: req?.projectType?.clusterId,
				},
			});
			res.status(200).json({ data: req.projectType, message: "ProjectType Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on ProjectType and return it in response.
 *
 * :projectTypeId should be replaced with the Id of the ProjectType.
 *
 * @function
 * @name PATCH /api/projectType/update/one/:projectTypeId
 *
 * @property {string | undefined} [name] - (Optional) The name of the projectType. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the projectType. Must be a string.
 * @property {string | undefined} [projectTypeCode] - (Optional) The projectType code name. Must be a non-empty string.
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
 * @return {ProjectType} - Express Response object includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:projectTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypeUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.projectType) throw new ServerError("Invalid ProjectType Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedProjectType = await handleProjectTypeUpdate({ projectType: req.projectType, data: req.body });
			res.status(200).json({ data: updatedProjectType, message: "ProjectType Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on ProjectType and return it in response.
 *
 * ":projectTypeId" should be replaced with the Id of the ProjectType.
 *
 * @function
 * @name DELETE /api/projectType/delete/one/:projectTypeId
 *
 * @return {ProjectType} - Express Response object includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:projectTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypeDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.projectType) throw new ServerError("Could not find ProjectType. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const projectType = await srvcProjectTypeDelete({ where: { id: req.projectType?.id } });
			serverLogger.info("ProjectType Successfully Deleted: " + projectType?.id, {
				documentId: projectType?.id,
				documentName: projectType?.name,
				documentType: "PROJECTTYPE",
				operation: "DELETE",
				ref: {
					clusterId: projectType?.clusterId,
				},
			});
			res.status(200).json({ data: projectType, message: "ProjectType Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple ProjectTypes and return array of ProjectType and ProjectType Thing Group in response.
 *
 * @function
 * @name POST /api/projectType/create/many
 *
 * @property {object[]} data - The array of projectType input object.
 * @property {string} data[].name - The name of the projectType. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the projectType. Must be a string.
 * @property {string | undefined} [data[].projectTypeCode] - (Optional) The projectType code name. Must be a non-empty string.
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
 * @return {ProjectTypeAndProjectTypeThingGroupResult[]} - Express Response array of objects includes ProjectType and ProjectType Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleProjectTypeCreateMany(req.body.data, req?.cluster?.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					projectType: srvcProjectTypeCreateType;
					projectTypeThingGroup: CreateThingGroupResponse;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No ProjectTypeTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "ProjectTypes Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple ProjectType and return it in response.
 *
 * @function
 * @name POST /api/projectType/read/many
 *
 * @property {object} where - The condition object for querying records with projectType fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {ProjectType[]} - Express Response array of objects includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const projectTypes = await srvcProjectTypeReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(projectTypes), 90);
			serverLogger.info("ProjectTypes Successfully Retrieved.", {
				documentType: "PROJECTTYPE",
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
			res.status(200).json({ data: projectTypes, message: "ProjectTypes Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple ProjectTypes and return array of ProjectTypes in response.
 *
 * @function
 * @name PATCH /api/projectType/update/many
 *
 * @property {object[]} data - The array of projectType input object.
 * @property {string} data[].id - The Id of the projectType. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the projectType. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the projectType. Must be a string.
 * @property {string | undefined} [data[].projectTypeCode] - (Optional) The projectType code name. Must be a non-empty string.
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
 * @return {ProjectType[]} - Express Response array of objects includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const updatedProjectTypes = await handleProjectTypeUpdateMany({ data: req.body.data });
			if (updatedProjectTypes.documentStore && updatedProjectTypes.documentStore.length > 0)
				res.status(200).json({ data: updatedProjectTypes.projectTypes, message: "ProjectTypes Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple ProjectTypes and return array of ProjectTypes in response.
 *
 * @function
 * @name DELETE /api/projectType/delete/many
 *
 * @property {string[]} ids - Array of ProjectType Ids to be deleted.
 *
 * @return {ProjectType[]} - Express Response array of objects includes ProjectType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectTypesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const projectTypes = await srvcProjectTypeReadManyById(req.body.data.ids);
			if (projectTypes && projectTypes.length > 0) {
				await srvcProjectTypeDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("ProjectTypes Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "PROJECTTYPE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: projectTypes, message: "ProjectTypes Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a ProjectType by ID and attach it to the request object.
 *
 * @function
 * @name projectTypeIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ProjectType is not found.
 *
 */

router.param("projectTypeId", async (req, res, next) => {
	try {
		const projectType: srvcProjectTypeReadByIdType = await srvcProjectTypeReadById(req.params.projectTypeId);
		if (!projectType)
			throw new ServerError("Could not find the specified ProjectType. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.projectType = projectType;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
