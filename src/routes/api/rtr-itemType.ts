/**
 * This file contains routes related to Item API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleItemTypeCreate, handleItemTypeCreateMany, handleItemTypeUpdate } from "@/core/controllers/api/ctrl-itemType";
import {
	srvcItemTypeDelete,
	srvcItemTypeDeleteMany,
	srvcItemTypeReadById,
	srvcItemTypeReadMany,
	srvcItemTypeUpdateCluster,
	srvcItemTypeUpdateVendor,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorReadManyByIdType,
} from "@/core/services";
import {
	validateItemTypeCreate,
	validateItemTypeDelete,
	validateItemTypeRead,
	validateItemTypeUpdate,
	validateItemTypesCreateMany,
	validateItemTypesDeleteMany,
	validateItemTypesReadMany,
	validateItemTypesUpdateMany,
} from "@/middleware/route-validations/rvs-itemType";

import { handleAuthRouting } from "@/middleware/authentication/mw-auth";
import { cacheRoute } from "@/core/caching/mw-cache";
import { mongo } from "@/core/prisma";
import { sanitizeAndValidate } from "@/middleware/route-validations";
import { ItemType } from "@/core/prisma/generated/mongoClient";
import { ErrorCodes, ServerError, handleError } from "@/core/utils/errors/errorHandler";
import { serverLogger } from "@/core/utils/logger/serverLogger";
import { CreateThingTypeResponse } from "@aws-sdk/client-iot";

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} ItemTypeAndThingTypeResult
 * @property {ItemType} ItemType - The Parameter object.
 * @property {ThingType} ThingType - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on ItemType and return ItemType and ThingType in response.
 *
 * @function
 * @name POST /api/itemType/create/one
 *
 * @property {string} name - The name of the itemType. Must be a non-empty string.
 * @property {string} clusterId - The Cluster ID associated with the itemType. Must be a non-empty string.
 * @property {string} vendorId - The vendor ID associated with the itemType. Must be a non-empty string.
 * @property {string} [description] - (Optional) Description of the itemType.
 * @property {string[]} [parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemTypeAndThingTypeResult} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypeCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleItemTypeCreate(req.body, req.cluster.id);
			if (req.cluster) {
				await srvcItemTypeUpdateCluster(req.cluster);
				if (resp.vendors && resp.vendors.length > 0) {
					await Promise.allSettled(
						resp.vendors.map((vendor) => {
							srvcItemTypeUpdateVendor(vendor.id);
						})
					);
				}
			}
			res.status(200).json({ data: resp.itemType, message: "Item Type Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name GET /api/itemType/read/one/:itemTypeId
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:itemTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypeRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("ItemType Successfully Read: " + req?.itemType?.id, {
				documentId: req?.itemType?.id,
				documentName: req?.itemType?.name,
				documentType: "ITEM_TYPE",
				operation: "READ",
				ref: { clusterId: req?.itemType?.clusterId, vendorIds: req?.itemType?.vendorIds },
			});
			res.status(200).json({ data: req.itemType, message: "Item Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name PATCH /api/itemType/update/one/:itemTypeId
 *
 * @property {string} [name] - The name of the itemType. Must be a non-empty string.
 * @property {string} [description] - (Optional) Description of the itemType.
 * @property {string[]} [parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:itemTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypeUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Update operation", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.itemType) throw new ServerError("Invalid Item Type Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedItemType = await handleItemTypeUpdate(
				{
					itemType: req.itemType!,
					data: req.body,
				},
				req.cluster.id
			);
			await srvcRevisionCreate({
				data: {
					documentId: updatedItemType.id,
					newDocument: updatedItemType,
					oldDocument: req.itemType,
					requestedUpdate: req.body,
					documentName: "ITEMTYPE",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedItemType, message: "Item Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name DELETE /api/itemType/delete/one/:itemTypeId
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:itemTypeId",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypeDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.itemType) throw new ServerError("Could not find ItemType. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			if (req.itemType.CommunicationPolicies.length > 0 || req.itemType.Items.length > 0) {
				throw new ServerError(
					"This ItemType has Dependencies that need to be removed before it can be deleted. Delete or update the Communication Policies or Items associated with this ItemType.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT
				);
			}
			let itemType = await srvcItemTypeDelete({ where: { id: req.itemType?.id } });
			if (itemType && req.cluster) {
				await srvcItemTypeUpdateCluster(req.cluster);
				if (req.itemType.vendorIds && req.itemType.vendorIds.length > 0) {
					await Promise.allSettled(
						req.itemType.vendorIds.map((vendorId) => {
							srvcItemTypeUpdateVendor(vendorId);
						})
					);
				}
			}
			serverLogger.info("ItemType Successfully Deleted: " + itemType?.id, {
				documentId: itemType?.id,
				documentName: itemType?.name,
				documentType: "ITEM_TYPE",
				operation: "DELETE",
				ref: { clusterId: itemType?.clusterId, vendorIds: itemType?.vendorIds },
			});
			res.status(200).json({ data: itemType, message: "Item Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple ItemType and return ItemType and ThingType in response.
 *
 * @function
 * @name POST /api/itemType/create/many
 *
 * @property {object[]} body - The array of itemType input object.
 * @property {string} data[].name - The name of the itemType. Must be a non-empty string.
 * @property {string} data[].clusterId - The Cluster ID associated with the itemType. Must be a non-empty string.
 * @property {string} data[].vendorId - The vendor ID associated with the itemType. Must be a non-empty string.
 * @property {string} [data[].description] - (Optional) Description of the itemType.
 * @property {string[]} [data[].parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemTypeAndThingTypeResult[]} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create Many operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleItemTypeCreateMany(req.body.data, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						itemType: ItemType;
						vendors: srvcVendorReadManyByIdType;
						thingType: CreateThingTypeResponse;
				  }>[]
				| undefined;
			if (!response)
				throw {
					status: 400,
					err: new ServerError("No ItemTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT),
					data: resp,
				};
			let vendorIds: string[] = [];
			response.map((e) =>
				e.value.vendors.map((vendor) => {
					if (vendor?.id) vendorIds.push(vendor.id);
				})
			);
			vendorIds = [...new Set(vendorIds)];
			if (req.cluster) {
				await srvcItemTypeUpdateCluster(req.cluster);
				if (vendorIds && vendorIds.length > 0) {
					await Promise.all(
						vendorIds.map(async (e) => {
							return await srvcItemTypeUpdateVendor(e);
						})
					);
				}
			}
			res.status(200).json({ data: resp, message: "ItemTypes Create Request Sent Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple ItemType and return it in response.
 *
 * @function
 * @name POST /api/itemType/read/many
 *
 * @property {object} where - The condition object for querying records with itemType fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {ItemType[]} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let itemTypes = await srvcItemTypeReadMany({
				where: { ...req.body.where, clusterId: req.cluster.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes), 90);
			serverLogger.info("ItemTypes Successfully Read", {
				documentType: "ITEM_TYPE",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: itemTypes, message: "ItemTypes Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple ItemType and return ItemType in response.
 *
 * @function
 * @name PATCH /api/itemType/update/many
 *
 * @property {object[]} body - The array of itemType input object.
 * @property {string} data[].id - The id of the itemType. Must be a non-empty string.
 * @property {string} data[].name - The name of the itemType. Must be a non-empty string.
 * @property {string} [data[].description] - (Optional) Description of the itemType.
 * @property {string[]} [data[].parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemType[]} - Express Response object includes itemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Update Many operation", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let documentStore: any[] = [];
			let itemTypes = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						try {
							let itemType = await srvcItemTypeReadById(e.id);
							if (!itemType)
								throw new ServerError(
									"Could not find the specified ItemType. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							let updatedItemType = await handleItemTypeUpdate(
								{
									itemType: itemType,
									data: e,
								},
								req.cluster!.id
							);
							documentStore.push({
								documentId: updatedItemType.id,
								newDocument: updatedItemType,
								oldDocument: itemType,
								requestedUpdate: e,
								documentName: "ITEM_TYPE",
								accountId: req.account?.id,
							});
							return updatedItemType;
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				)
			).map((itemType) => {
				if (itemType.status === "rejected" && itemType.reason) {
					itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
				}
				return itemType;
			});
			await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: itemTypes, message: "ItemTypes Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple ItemType and return it in response.
 *
 * @function
 * @name DELETE /api/itemType/delete/many
 *
 * @property {string[]} ids - Array of ItemType Ids to be deleted.
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateItemTypesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			let itemTypes = await mongo.itemType.findMany({
				where: { id: { in: req.body.data.ids }, clusterId: req.cluster.id },
				include: { CommunicationPolicies: true, Items: true },
			});
			if (itemTypes && itemTypes.length > 0) {
				itemTypes.map((e) => {
					if (e.CommunicationPolicies.length > 0 || e.Items.length > 0) {
						throw new ServerError(
							`ItemType: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`,
							ErrorCodes.FAILED_TO_DELETE_DOCUMENT
						);
					} else return e;
				});
				let deletedItemTypes = await srvcItemTypeDeleteMany({ where: { id: { in: req.body.data.ids } } });
				let _vendorIds: string[] = [];
				deletedItemTypes.map((e) =>
					e.vendorIds.map((vendor) => {
						_vendorIds.push(vendor);
					})
				);
				let vendorIds = [...new Set(_vendorIds)];
				if (req.cluster && deletedItemTypes.length !== 0) {
					await srvcItemTypeUpdateCluster(req.cluster);
					if (vendorIds && vendorIds.length > 0) {
						await Promise.all(
							vendorIds.map(async (e) => {
								if (e) return await srvcItemTypeUpdateVendor(e);
							})
						);
					}
				}
				serverLogger.info("ItemTypes Successfully Deleted", {
					documentIds: req.body.data.ids,
					documentType: "ITEM_TYPE",
					operation: "DELETEMANY",
				});
				res.status(200).json({ data: itemTypes, message: "ItemTypes Deleted Successfully" });
			} else throw new ServerError("No Item Types found with these ids.", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
		} catch (err) {
			next(err);
		}
	}
);

router.get("/list", [handleAuthRouting], async (req: Request, res: Response, next: NextFunction) => {
	const page = parseInt(req.query.page as string) || undefined;
	const limit = parseInt(req.query.limit as string) || undefined;
	const skip = page && limit && (page - 1) * limit;
	const search = req.query.search || undefined;
	const searchKeys = req.query.search || undefined;
	const rawQuery = req.body.query || undefined;
	const allowedKeys = ["id", "name", "type"]; // Add or remove fields as needed
	try {
		let whereClause = {};

		if (rawQuery) {
			whereClause = rawQuery;
		} else if (typeof search === "string" && search.trim() !== "") {
			if (typeof search === "string" && search.trim() !== "") {
				const searchFields = typeof searchKeys === "string" ? searchKeys.split(",").filter((field) => allowedKeys.includes(field)) : ["name"]; // Default fields if not specified

				if (searchFields.length === 0) {
					return res.status(400).json({ message: "No valid search fields provided" });
				}

				whereClause = {
					clusterId: req.cluster?.id,
					OR: searchFields.map((field) => ({
						[field]: { contains: search, mode: "insensitive" },
					})),
				};
			}
		} else {
			whereClause = { clusterId: req.cluster?.id };
		}
		serverLogger.info(`Reading ItemType List for ${req.account?.email}`);
		const [itemTypes, totalItemTypes] = await Promise.all([
			srvcItemTypeReadMany({
				where: whereClause,
				take: limit,
				skip: skip,
				orderBy: { id: "asc" },
				select: {
					id: true,
					name: true,
					synonyms: true,
					description: true,
					createdAt: true,
					updatedAt: true,
					_count: {
						select: {
							Items: true,
							CommunicationPolicies: true,
							Parameters: true,
						},
					},
				},
			}),
			mongo.itemType.count({ where: whereClause }),
		]);
		if (res.locals.cacheModule) {
			res.locals.cacheModule.addToCache(
				res.locals.cacheKey,
				Date.now(),
				JSON.stringify({
					itemTypes,
					currentPage: page,
					totalPages: page && limit ? Math.ceil(totalItemTypes / limit) : undefined,
					totalCount: totalItemTypes,
				}),
				120
			);
		}
		res.status(200).json({
			data: {
				itemTypes,
				currentPage: page,
				totalPages: page && limit ? Math.ceil(totalItemTypes / limit) : undefined,
				totalCount: totalItemTypes,
			},
			message: "ItemType Read Successfully",
		});
	} catch (err) {
		next(err);
	}
});

/**
 * This is a middleware to retrieve a ItemType by ID and attach it to the request object.
 *
 * @function
 * @name itemTypeIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, clusterId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ItemType is not found.
 *
 */

router.param("itemTypeId", async (req, res, next) => {
	try {
		let itemType = await srvcItemTypeReadById(req.params.itemTypeId);
		if (!itemType) throw new ServerError("Could not find the specified ItemType. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.itemType = itemType;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
