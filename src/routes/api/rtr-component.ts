import express, { NextFunction, Request, Response } from "express";
import {
	srvcComponentCreateType,
	srvcComponentDelete,
	srvcComponentDeleteMany,
	srvcComponentReadById,
	srvcComponentReadByIdType,
	srvcComponentReadMany,
	srvcComponentReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../core/services";
import {
	validateComponentCreate,
	validateComponentDelete,
	validateComponentRead,
	validateComponentUpdate,
	validateComponentsCreateMany,
	validateComponentsDeleteMany,
	validateComponentsReadMany,
	validateComponentsUpdateMany,
} from "../../middleware/route-validations/rvs-component";

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import {
	handleComponentCreate,
	handleComponentCreateMany,
	handleComponentUpdate,
	handleComponentUpdateMany,
} from "../../core/controllers/api/ctrl-component";

/**
 * This file contains routes related to Component API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ComponentAndComponentThingGroupResult
 * @property {Component} ComponentThingGroup - The Parameter object.
 * @property {ComponentThingGroup} ComponentThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Component and return Component and Component Thing Group in response.
 *
 * @function
 * @name POST /api/component/create/one
 *
 * @property {string} name - The name of the component. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the component. Must be a string.
 * @property {string | undefined} [componentCode] - (Optional) The component code name. Must be a non-empty string.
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
 * @return {ComponentAndComponentThingGroupResult} - Express Response object includes Component and Component Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateComponentCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { component } = await handleComponentCreate(req.body);
			res.status(200).json({ data: { component }, message: "Component Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Component and return it in response.
 *
 * :componentId should be replaced with the Id of the Component.
 *
 * @function
 * @name GET /api/component/read/one/:componentId
 *
 * @return {Component} - Express Response object includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:componentId",
	[handleAuthRouting, sanitizeAndValidate(validateComponentRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Component Successfully Retrieved: " + req?.component?.id, {
				documentId: req?.component?.id,
				documentType: "COMPONENT",
				operation: "READ",
				ref: {
					deviceId: req?.component?.deviceId,
					componentNumber: req?.component?.componentNumber,
					name: req?.component?.name,
					foreignId: req?.component?.foreignId,
					metadata: req?.component?.metadata,
					componentState: req?.component?.componentState,
					associationType: req?.component?.associationType,
				},
			});
			res.status(200).json({ data: req.component, message: "Component Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Component and return it in response.
 *
 * :componentId should be replaced with the Id of the Component.
 *
 * @function
 * @name PATCH /api/component/update/one/:componentId
 *
 * @property {string | undefined} [name] - (Optional) The name of the component. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the component. Must be a string.
 * @property {string | undefined} [componentCode] - (Optional) The component code name. Must be a non-empty string.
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
 * @return {Component} - Express Response object includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:componentId",
	[handleAuthRouting, sanitizeAndValidate(validateComponentUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.component) throw new ServerError("Invalid Component Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedComponent = await handleComponentUpdate({ component: req.component, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: updatedComponent.id,
					newDocument: updatedComponent,
					oldDocument: req.component,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedComponent, message: "Component Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on Component and return it in response.
 *
 * ":componentId" should be replaced with the Id of the Component.
 *
 * @function
 * @name DELETE /api/component/delete/one/:componentId
 *
 * @return {Component} - Express Response object includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:componentId",
	[handleAuthRouting, sanitizeAndValidate(validateComponentDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.component) throw new ServerError("Could not find Component. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const component = await srvcComponentDelete({ where: { id: req.component?.id } });
			serverLogger.info("Component Successfully Deleted: " + component?.id, {
				documentId: component?.id,
				documentType: "COMPONENT",
				operation: "DELETE",
				ref: {
					deviceId: component?.deviceId,
					componentNumber: component?.componentNumber,
					name: component?.name,
					foreignId: component?.foreignId,
					metadata: component?.metadata,
					componentState: component?.componentState,
					associationType: component?.associationType,
				},
			});
			res.status(200).json({ data: component, message: "Component Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Components and return array of Component and Component Thing Group in response.
 *
 * @function
 * @name POST /api/component/create/many
 *
 * @property {object[]} data - The array of component input object.
 * @property {string} data[].name - The name of the component. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the component. Must be a string.
 * @property {string | undefined} [data[].componentCode] - (Optional) The component code name. Must be a non-empty string.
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
 * @return {ComponentAndComponentThingGroupResult[]} - Express Response array of objects includes Component and Component Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateComponentsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleComponentCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					component: srvcComponentCreateType;
					componentThingGroup: CreateThingGroupResponse;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No ComponentTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Components Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Component and return it in response.
 *
 * @function
 * @name POST /api/component/read/many
 *
 * @property {object} where - The condition object for querying records with component fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Component[]} - Express Response array of objects includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateComponentsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const components = await srvcComponentReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(components), 90);
			serverLogger.info("Components Successfully Retrieved.", {
				documentType: "COMPONENT",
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
			res.status(200).json({ data: components, message: "Components Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Components and return array of Components in response.
 *
 * @function
 * @name PATCH /api/component/update/many
 *
 * @property {object[]} data - The array of component input object.
 * @property {string} data[].id - The Id of the component. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the component. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the component. Must be a string.
 * @property {string | undefined} [data[].componentCode] - (Optional) The component code name. Must be a non-empty string.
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
 * @return {Component[]} - Express Response array of objects includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateComponentsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedComponents = await handleComponentUpdateMany({ data: req.body.data });
			if (updatedComponents.documentStore && updatedComponents.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedComponents.documentStore });
			res.status(200).json({ data: updatedComponents.components, message: "Components Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Components and return array of Components in response.
 *
 * @function
 * @name DELETE /api/component/delete/many
 *
 * @property {string[]} ids - Array of Component Ids to be deleted.
 *
 * @return {Component[]} - Express Response array of objects includes Component for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateComponentsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const components = await srvcComponentReadManyById(req.body.data.ids);
			if (components && components.length > 0) {
				await srvcComponentDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Components Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "COMPONENT",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: components, message: "Components Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Component by ID and attach it to the request object.
 *
 * @function
 * @name componentIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Component is not found.
 *
 */

router.param("componentId", async (req, res, next) => {
	try {
		const component: srvcComponentReadByIdType = await srvcComponentReadById(req.params.componentId);
		if (!component)
			throw new ServerError("Could not find the specified Component. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.component = component;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
