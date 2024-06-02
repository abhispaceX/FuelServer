import express, { NextFunction, Request, Response } from "express";
import { handleItemCreate, handleItemCreateMany, handleItemUpdate, handleItemUpdateMany } from "../../controllers/api/ctrl-item";
import {
	srvcItemCreateType,
	srvcItemDelete,
	srvcItemDeleteMany,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcItemReadMany,
	srvcItemReadManyById,
	srvcItemUpdateOrganization,
	srvcItemUpdateVendor,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../data/services";
import {
	validateItemCreate,
	validateItemDelete,
	validateItemRead,
	validateItemUpdate,
	validateItemsCreateMany,
	validateItemsDeleteMany,
	validateItemsReadMany,
	validateItemsUpdateMany,
} from "../../middleware/route-validations/rvs-item";

import { Iot } from "aws-sdk";
import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { srvcGatewayUpdate } from "../../data/services/srvc-gateway";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * This file contains routes related to Item API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ItemAndItemThingGroupResult
 * @property {Item} ItemThingGroup - The Parameter object.
 * @property {ItemThingGroup} ItemThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Item and return Item and Item Thing Group in response.
 *
 * @function
 * @name POST /api/item/create/one
 *
 * @property {string} name - The name of the item. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult} - Express Response object includes Item and Item Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post("/create/one", [authMiddleware, sanitizeAndValidate(validateItemCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let { item, itemThingGroup, communicationPolicy, itemParamConfigurations } = await handleItemCreate(req.body, req.organization.id);
		if (communicationPolicy && item) {
			await srvcItemUpdateOrganization(req.organization);
			await srvcItemUpdateVendor(item.vendorId);
		}
		res.status(200).json({ data: { item, itemThingGroup, itemParamConfigurations }, message: "Item Created Successfully" });
	} catch (err) {
		next(err);
	}
});

/**
 * This is a router which is used to perform a read operation on Item and return it in response.
 *
 * :itemId should be replaced with the Id of the Item.
 *
 * @function
 * @name GET /api/item/read/one/:itemId
 *
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:itemId",
	[authMiddleware, sanitizeAndValidate(validateItemRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Item Successfully Retrieved: " + req?.item?.id, {
				documentId: req?.item?.id,
				documentName: req?.item?.name,
				documentType: "ITEM",
				operation: "READ",
				ref: {
					organizationId: req?.item?.organizationId,
					vendorId: req?.item?.vendorId,
					itemTypeId: req?.item?.itemTypeId,
					communicationPolicyId: req?.item?.communicationPolicyId,
					gatewayId: req?.item?.gatewayId,
					isSecure: req?.item?.isSecure,
					isGateway: req?.item?.isGateway,
				},
			});
			res.status(200).json({ data: req.item, message: "Item Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Item and return it in response.
 *
 * :itemId should be replaced with the Id of the Item.
 *
 * @function
 * @name PATCH /api/item/update/one/:itemId
 *
 * @property {string | undefined} [name] - (Optional) The name of the item. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:itemId",
	[authMiddleware, sanitizeAndValidate(validateItemUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.item) throw new ServerError("Invalid Item Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let resp = await handleItemUpdate({ item: req.item, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: resp.updatedItem.id,
					newDocument: resp.updatedItem,
					oldDocument: req.item,
					requestedUpdate: req.body,
					documentName: "ITEM",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: resp, message: "Item Type Updated Successfully" });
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
 * This is a router which is used to perform a delete operation on Item and return it in response.
 *
 * ":itemId" should be replaced with the Id of the Item.
 *
 * @function
 * @name DELETE /api/item/delete/one/:itemId
 *
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:itemId",
	[authMiddleware, sanitizeAndValidate(validateItemDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.item) throw new ServerError("Could not find Item. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			if (req.item.Devices.length > 0) {
				throw new ServerError(
					"This Item has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT
				);
			}
			let item = await srvcItemDelete({ where: { id: req.item?.id } });
			if (item.isGateway && item.gatewayId) {
				await srvcGatewayUpdate({
					where: {
						id: item.gatewayId,
					},
					data: {
						primaryItemId: {
							unset: true,
						},
					},
				});
			}
			if (item && req.organization) {
				await srvcItemUpdateOrganization(req.organization);
				await srvcItemUpdateVendor(item.vendorId);
			}
			serverLogger.info("Item Successfully Deleted: " + item?.id, {
				documentId: item?.id,
				documentName: item?.name,
				documentType: "ITEM",
				operation: "DELETE",
				ref: {
					organizationId: item?.organizationId,
					vendorId: item?.vendorId,
					itemTypeId: item?.itemTypeId,
					communicationPolicyId: item?.communicationPolicyId,
					gatewayId: item?.gatewayId,
					isSecure: item?.isSecure,
					isGateway: item?.isGateway,
				},
			});
			res.status(200).json({ data: item, message: "Item Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Items and return array of Item and Item Thing Group in response.
 *
 * @function
 * @name POST /api/item/create/many
 *
 * @property {object[]} data - The array of item input object.
 * @property {string} data[].name - The name of the item. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult[]} - Express Response array of objects includes Item and Item Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateItemsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleItemCreateMany(req.body.data, req.organization.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						item: srvcItemCreateType;
						itemThingGroup: Iot.CreateThingGroupResponse;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No ItemTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let vendorIds = [...new Set(response.map((e) => e.value.item.vendorId).filter((e) => e !== null || e !== undefined))];
			if (req.organization && vendorIds.length !== 0) {
				await srvcItemUpdateOrganization(req.organization);
				await Promise.all(
					vendorIds.map(async (e) => {
						return await srvcItemUpdateVendor(e);
					})
				);
			}
			res.status(200).json({ data: resp, message: "Items Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Item and return it in response.
 *
 * @function
 * @name POST /api/item/read/many
 *
 * @property {object} where - The condition object for querying records with item fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateItemsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let items = await srvcItemReadMany({
				where: { ...req.body.where, organizationId: req.organization?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(items), 90);
			serverLogger.info("Items Successfully Retrieved.", {
				documentType: "ITEM",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, organizationId: req.organization?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: items, message: "Items Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Items and return array of Items in response.
 *
 * @function
 * @name PATCH /api/item/update/many
 *
 * @property {object[]} data - The array of item input object.
 * @property {string} data[].id - The Id of the item. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the item. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateItemsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			let updatedItems = await handleItemUpdateMany({ data: req.body.data });
			if (updatedItems.documentStore && updatedItems.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedItems.documentStore });
			res.status(200).json({ data: updatedItems.items, message: "Items Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Items and return array of Items in response.
 *
 * @function
 * @name DELETE /api/item/delete/many
 *
 * @property {string[]} ids - Array of Item Ids to be deleted.
 *
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateItemsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let items = await srvcItemReadManyById(req.body.data.ids);
			if (items && items.length > 0) {
				items.forEach((e) => {
					if (e && e.Devices.length > 0) {
						throw new ServerError(
							`Item: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.`,
							ErrorCodes.FAILED_TO_DELETE_DOCUMENT
						);
					}
				});
				let deletedItems = await srvcItemDeleteMany({ where: { id: { in: req.body.data.ids } } });
				deletedItems.map(async (item) => {
					if (item.isGateway && item.gatewayId) {
						await srvcGatewayUpdate({
							where: {
								id: item.gatewayId,
							},
							data: {
								primaryItemId: {
									unset: true,
								},
							},
						});
					}
				});
				let vendorIds = [...new Set(deletedItems.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined))];
				if (req.organization && vendorIds.length !== 0 && deletedItems.length !== 0) {
					await srvcItemUpdateOrganization(req.organization);
					await Promise.all(
						vendorIds.map(async (e) => {
							return await srvcItemUpdateVendor(e);
						})
					);
				}
			}
			serverLogger.info("Items Successfully Deleted", {
				documentIds: req.body.data.ids,
				documentType: "ITEM",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: items, message: "Items Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Item by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Item is not found.
 *
 */

router.param("itemId", async (req, res, next) => {
	try {
		let item: srvcItemReadByIdType = await srvcItemReadById(req.params.itemId);
		if (!item) throw new ServerError("Could not find the specified Item. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.item = item;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
