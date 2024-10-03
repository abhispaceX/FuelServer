import express, { NextFunction, Request, Response } from "express";
import {
	srvcDeviceReadMany,
	srvcProjectCreateType,
	srvcProjectDelete,
	srvcProjectDeleteMany,
	srvcProjectReadById,
	srvcProjectReadByIdType,
	srvcProjectReadMany,
	srvcProjectReadManyById,
	srvcProjectUpdate,
} from "../../core/services";
import {
	validateProjectCreate,
	validateProjectDelete,
	validateProjectRead,
	validateProjectUpdate,
	validateProjectsCreateMany,
	validateProjectsDeleteMany,
	validateProjectsReadMany,
	validateProjectsUpdateMany,
} from "../../middleware/route-validations/rvs-project";

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import { handleProjectCreate, handleProjectCreateMany, handleProjectUpdate, handleProjectUpdateMany } from "../../core/controllers/api/ctrl-project";

/**
 * This file contains routes related to Project API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ProjectAndProjectThingGroupResult
 * @property {Project} ProjectThingGroup - The Parameter object.
 * @property {ProjectThingGroup} ProjectThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Project and return Project and Project Thing Group in response.
 *
 * @function
 * @name POST /api/project/create/one
 *
 * @property {string} name - The name of the project. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the project. Must be a string.
 * @property {string | undefined} [projectCode] - (Optional) The project code name. Must be a non-empty string.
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
 * @return {ProjectAndProjectThingGroupResult} - Express Response object includes Project and Project Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateProjectCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { project } = await handleProjectCreate(req.body, req?.cluster?.id);
			res.status(200).json({ data: { project }, message: "Project Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Project and return it in response.
 *
 * :projectId should be replaced with the Id of the Project.
 *
 * @function
 * @name GET /api/project/read/one/:projectId
 *
 * @return {Project} - Express Response object includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:projectId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Project Successfully Retrieved: " + req?.project?.id, {
				documentId: req?.project?.id,
				documentName: req?.project?.name,
				documentType: "PROJECT",
				operation: "READ",
				ref: {
					clusterId: req?.project?.clusterId,
					DeviceIds: req?.project?.DeviceIds,
				},
			});
			res.status(200).json({ data: req.project, message: "Project Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Project and return it in response.
 *
 * :projectId should be replaced with the Id of the Project.
 *
 * @function
 * @name PATCH /api/project/update/one/:projectId
 *
 * @property {string | undefined} [name] - (Optional) The name of the project. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the project. Must be a string.
 * @property {string | undefined} [projectCode] - (Optional) The project code name. Must be a non-empty string.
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
 * @return {Project} - Express Response object includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:projectId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.project) throw new ServerError("Invalid Project Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedProject = await handleProjectUpdate({ project: req.project, data: req.body }, req?.cluster?.id);
			res.status(200).json({ data: updatedProject, message: "Project Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on Project and return it in response.
 *
 * ":projectId" should be replaced with the Id of the Project.
 *
 * @function
 * @name DELETE /api/project/delete/one/:projectId
 *
 * @return {Project} - Express Response object includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:projectId",
	[handleAuthRouting, sanitizeAndValidate(validateProjectDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.project) throw new ServerError("Could not find Project. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const project = await srvcProjectDelete({ where: { id: req.project?.id } });
			serverLogger.info("Project Successfully Deleted: " + project?.id, {
				documentId: project?.id,
				documentName: project?.name,
				documentType: "PROJECT",
				operation: "DELETE",
				ref: {
					clusterId: project?.clusterId,
					DeviceIds: project?.DeviceIds,
				},
			});
			res.status(200).json({ data: project, message: "Project Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Projects and return array of Project and Project Thing Group in response.
 *
 * @function
 * @name POST /api/project/create/many
 *
 * @property {object[]} data - The array of project input object.
 * @property {string} data[].name - The name of the project. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the project. Must be a string.
 * @property {string | undefined} [data[].projectCode] - (Optional) The project code name. Must be a non-empty string.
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
 * @return {ProjectAndProjectThingGroupResult[]} - Express Response array of objects includes Project and Project Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleProjectCreateMany(req.body.data, req?.cluster?.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						project: srvcProjectCreateType;
						projectThingGroup: CreateThingGroupResponse;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No ProjectTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Projects Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Project and return it in response.
 *
 * @function
 * @name POST /api/project/read/many
 *
 * @property {object} where - The condition object for querying records with project fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Project[]} - Express Response array of objects includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const projects = await srvcProjectReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(projects), 90);
			serverLogger.info("Projects Successfully Retrieved.", {
				documentType: "PROJECT",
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
			res.status(200).json({ data: projects, message: "Projects Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Projects and return array of Projects in response.
 *
 * @function
 * @name PATCH /api/project/update/many
 *
 * @property {object[]} data - The array of project input object.
 * @property {string} data[].id - The Id of the project. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the project. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the project. Must be a string.
 * @property {string | undefined} [data[].projectCode] - (Optional) The project code name. Must be a non-empty string.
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
 * @return {Project[]} - Express Response array of objects includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const updatedProjects = await handleProjectUpdateMany({ data: req.body.data }, req?.cluster?.id);
			if (updatedProjects.documentStore && updatedProjects.documentStore.length > 0)
				res.status(200).json({ data: updatedProjects.projects, message: "Projects Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Projects and return array of Projects in response.
 *
 * @function
 * @name DELETE /api/project/delete/many
 *
 * @property {string[]} ids - Array of Project Ids to be deleted.
 *
 * @return {Project[]} - Express Response array of objects includes Project for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateProjectsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const projects = await srvcProjectReadManyById(req.body.data.ids);
			if (projects && projects.length > 0) {
				await srvcProjectDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Projects Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "PROJECT",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: projects, message: "Projects Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.get("/update/devices/:projectId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (!req.project) throw new ServerError("Invalid Project Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		const devices = await srvcDeviceReadMany({ where: { projectId: req.project?.id } });
		let deviceIds: string[] = [];
		if (devices && devices.length > 0) {
			devices.map((device) => {
				deviceIds.push(device.id);
			});
		}
		const updatedProject = await srvcProjectUpdate({ where: { id: req.project?.id }, data: { DeviceIds: deviceIds } });
		res.status(200).json({ data: updatedProject, message: "Project Type Updated Successfully" });
	} catch (err) {
		next(err);
	}
});

/**
 * This is a middleware to retrieve a Project by ID and attach it to the request object.
 *
 * @function
 * @name projectIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Project is not found.
 *
 */

router.param("projectId", async (req, res, next) => {
	try {
		const project: srvcProjectReadByIdType = await srvcProjectReadById(req.params.projectId);
		if (!project) throw new ServerError("Could not find the specified Project. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.project = project;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
