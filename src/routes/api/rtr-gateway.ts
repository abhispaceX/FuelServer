import express, { NextFunction, Request, Response } from "express";
import {
	handleGatewayCreate,
	handleGatewayCreateMany,
	handleGatewayDelete,
	handleGatewayUpdate,
	handleGatewayUpdateMany,
} from "../../controllers/api/ctrl-gateway";
import {
	srvcItemUpdateOrganization,
	srvcItemUpdateVendor,
	srvcOrganizationUpdate,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorUpdate,
} from "../../data/services";
import {
	validateGatewayCreate,
	validateGatewayDelete,
	validateGatewayRead,
	validateGatewayUpdate,
	validateGatewaysCreateMany,
	validateGatewaysDeleteMany,
	validateGatewaysReadMany,
	validateGatewaysUpdateMany,
} from "../../middleware/route-validations/rvs-gateway";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import {
	srvcGatewayCreateType,
	srvcGatewayReadById,
	srvcGatewayReadByIdType,
	srvcGatewayReadMany,
	srvcGatewayReadManyById,
} from "../../data/services/srvc-gateway";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * This file contains routes related to Gateway API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ItemAndItemThingGroupResult
 * @property {Gateway} ItemThingGroup - The Parameter object.
 * @property {ItemThingGroup} ItemThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Gateway and return Gateway and Gateway Thing Group in response.
 *
 * @function
 * @name POST /api/gateway/create/one
 *
 * @property {string} name - The name of the gateway. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The gateway code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult} - Express Response object includes Gateway and Gateway Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateGatewayCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let { gateway, item, communicationPolicy } = await handleGatewayCreate(req.body, req.organization.id);
			await srvcOrganizationUpdate({
				where: {
					id: req.organization.id,
				},
				data: {
					ItemIds: {
						push: item.item.id,
					},
				},
			});
			await srvcVendorUpdate({
				where: {
					id: item.item.vendorId,
				},
				data: {
					ItemIds: {
						push: item.item.id,
					},
				},
			});
			res.status(200).json({ data: { gateway, item }, message: "Gateway Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Gateway and return it in response.
 *
 * :gatewayId should be replaced with the Id of the Gateway.
 *
 * @function
 * @name GET /api/gateway/read/one/:gatewayId
 *
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:gatewayId",
	[authMiddleware, sanitizeAndValidate(validateGatewayRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Gateway Successfully Read: " + req?.gateway?.id, {
				documentId: req?.gateway?.id,
				documentName: req?.gateway?.name,
				documentType: "GATEWAY",
				operation: "READ",
				ref: {
					organizationId: req?.gateway?.CommunicationPolicy.organizationId,
					vendorId: req?.gateway?.CommunicationPolicy.vendorId,
					primaryItemId: req?.gateway?.primaryItemId,
					communicationPolicyId: req?.gateway?.communicationPolicyId,
					connectionProtocol: req?.gateway?.connectionProtocol,
				},
			});
			res.status(200).json({ data: req.gateway, message: "Gateway Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Gateway and return it in response.
 *
 * :gatewayId should be replaced with the Id of the Gateway.
 *
 * @function
 * @name PATCH /api/gateway/update/one/:gatewayId
 *
 * @property {string | undefined} [name] - (Optional) The name of the gateway. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The gateway code name. Must be a non-empty string.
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
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:gatewayId",
	[authMiddleware, sanitizeAndValidate(validateGatewayUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.gateway) throw new ServerError("Invalid Gateway Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let resp = await handleGatewayUpdate({ gateway: req.gateway, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: resp.updatedGateway.id,
					newDocument: resp.updatedGateway,
					oldDocument: req.gateway,
					requestedUpdate: req.body,
					documentName: "GATEWAY",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: resp, message: "Gateway Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on Gateway and return it in response.
 *
 * ":gatewayId" should be replaced with the Id of the Gateway.
 *
 * @function
 * @name DELETE /api/gateway/delete/one/:gatewayId
 *
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:gatewayId",
	[authMiddleware, sanitizeAndValidate(validateGatewayDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			if (!req.gateway) throw new ServerError("Could not find Gateway. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			let gateway = await handleGatewayDelete(req.gateway, req.organization!);
			res.status(200).json({ data: gateway, message: "Gateway Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Gateways and return array of Gateway and Gateway Thing Group in response.
 *
 * @function
 * @name POST /api/gateway/create/many
 *
 * @property {object[]} data - The array of gateway input object.
 * @property {string} data[].name - The name of the gateway. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The gateway code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult[]} - Express Response array of objects includes Gateway and Gateway Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateGatewaysCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleGatewayCreateMany(req.body.data, req.organization.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						gateway: srvcGatewayCreateType;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No Gateways were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let vendorIds = [
				...new Set(response.map((e) => e.value.gateway.Items.map((i) => i.vendorId)).filter((e) => e !== null || e !== undefined)),
			];
			if (req.organization && vendorIds.length !== 0) {
				await srvcItemUpdateOrganization(req.organization);
				await Promise.all(
					vendorIds.map(async (e) => {
						e.map(async (i) => {
							return await srvcItemUpdateVendor(i);
						});
					})
				);
			}
			res.status(200).json({ data: resp, message: "Gateways Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Gateway and return it in response.
 *
 * @function
 * @name POST /api/gateway/read/many
 *
 * @property {object} where - The condition object for querying records with gateway fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateGatewaysReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let gateways = await srvcGatewayReadMany({
				where: { ...req.body.where },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(gateways), 90);
			serverLogger.info("Gateways Successfully Retrieved", {
				documentType: "GATEWAY",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: gateways, message: "Gateways Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Gateways and return array of Gateways in response.
 *
 * @function
 * @name PATCH /api/gateway/update/many
 *
 * @property {object[]} data - The array of gateway input object.
 * @property {string} data[].id - The Id of the gateway. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the gateway. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The gateway code name. Must be a non-empty string.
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
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateGatewaysUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			let updatedGateways = await handleGatewayUpdateMany({ data: req.body.data });
			await srvcRevisionCreateMany({ data: updatedGateways.documentStore });
			res.status(200).json({ data: updatedGateways.gateways, message: "Gateways Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Gateways and return array of Gateways in response.
 *
 * @function
 * @name DELETE /api/gateway/delete/many
 *
 * @property {string[]} ids - Array of Gateway Ids to be deleted.
 *
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateGatewaysDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let gateways = await srvcGatewayReadManyById(req.body.data.ids);
			if (gateways && gateways.length > 0) {
				gateways.forEach(async (e) => {
					if (e) await handleGatewayDelete(e, req.organization!);
				});
			}
			serverLogger.info("Gateways Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "GATEWAY",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: gateways, message: "Gateways Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Gateway by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Gateway is not found.
 *
 */

router.param("gatewayId", async (req, res, next) => {
	try {
		let gateway: srvcGatewayReadByIdType = await srvcGatewayReadById(req.params.gatewayId);
		if (!gateway) throw new ServerError("Could not find the specified Gateway. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.gateway = gateway;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
