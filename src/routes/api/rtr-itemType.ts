/**
 * This file contains routes related to Item API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleItemTypeCreate, handleItemTypeUpdate } from "../../controllers/api/ctrl-itemType";
import {
	srvcItemTypeCreateMany,
	srvcItemTypeDelete,
	srvcItemTypeDeleteMany,
	srvcItemTypeRead,
	srvcItemTypeReadById,
	srvcItemTypeReadMany,
	srvcItemTypeUpdateMany,
} from "../../data/services";
import {
	validateItemTypeCreate,
	validateItemTypeDelete,
	validateItemTypeRead,
	validateItemTypeUpdate,
	validateItemTypesCreateMany,
	validateItemTypesDeleteMany,
	validateItemTypesReadMany,
	validateItemTypesUpdateMany,
} from "../../middleware/route-validations/rvs-itemType";

import { cacheResponse } from "wavefuel-utils/dist/mjs/types/lib/wf-api";
import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/**
 * This is a router which is used to perform a create one operation on Item and return it in response.
 *
 * @function
 * @name createOneItemTypeAPIHandler
 * @memberof router
 * @param {{name: string, organizationId: string, vendorId: string, description?: string, parameterIds?: string[]}} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create", [sanitizeAndValidate(validateItemTypeCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let { itemType, thingType } = await handleItemTypeCreate({
			name: req.body.name,
			organizationId: req.body.organizationId,
			vendorId: req.body.vendorId,
			description: req.body.description,
			parameterIds: req.body.parameterIds,
		});
		res.status(200).json({ data: { itemType, thingType }, message: "Item Type Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the retrieval of a single ItemType based on the provided itemTypeId.
 *
 * @function
 * @name readOneItemTypeAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get("/read/:itemTypeId", [sanitizeAndValidate(validateItemTypeRead())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		res.status(200).json({ data: req.itemType, message: "Item Type Policy Retrieved Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the update of a single ItemType based on the provided itemTypeId.
 *
 * @function
 * @name updateOneItemTypeAPIHandler
 * @memberof router
 * @param {{ name?: string, description?: string, parameterIds?: string[] }} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch("/update/:itemTypeId", [sanitizeAndValidate(validateItemTypeUpdate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await handleItemTypeUpdate({
			itemType: req.itemType,
			data: {
				name: req.body.name,
				organizationId: req.body.organizationId,
				vendorId: req.body.vendorId,
				description: req.body.description,
				parameterIds: req.body.parameterIds,
			},
		});
		res.status(200).json({ data: itemType, message: "Item Type Updated Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the deletion of a single ItemType based on the provided itemTypeId.
 *
 * @function
 * @name deleteOneItemTypeAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete("/delete/:itemTypeId", [sanitizeAndValidate(validateItemTypeDelete())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let _itemType = await mongo.itemType.findFirstOrThrow({
			where: { id: req.parameter.id },
			select: { CommunicationPolicies: true, Items: true },
		});
		if (_itemType.CommunicationPolicies.length > 0 || _itemType.Items.length > 0) {
			throw new Error(
				"This ItemType has Dependencies that need to be removed before it can be deleted. Delete or update the Communication Policies or Items associated with this ItemType."
			);
		}
		let itemType = await srvcItemTypeDelete({ where: { id: req.itemType?.id } });
		res.status(200).json({ data: itemType, message: "Item Type Deleted Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the creation of multiple ItemTypes.
 *
 * @function
 * @name createManyItemTypesAPIHandler
 * @memberof router
 * @param {{name: string, organizationId: string, vendorId: string, description?: string, parameterIds?: string[]}[]} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post("/createMany", [sanitizeAndValidate(validateItemTypesCreateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = (
			await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					return await handleItemTypeCreate({
						name: e.name,
						organizationId: e.organizationId,
						vendorId: e.vendorId,
						description: e.description,
						parameterIds: e.parameterIds,
					});
				})
			)
		).map((itemType) => {
			if (itemType.status === "rejected" && itemType.reason) {
				itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
			}
			return itemType;
		});
		res.status(200).json({ data: itemTypes, message: "ItemTypes Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the retrieval of multiple ItemTypes.
 *
 * @function
 * @name readManyItemTypesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get("/readMany", [sanitizeAndValidate(validateItemTypesReadMany()), cacheRoute()], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await srvcItemTypeReadMany({
			where: req.body.where,
			select: req.body.select,
			orderBy: req.body.orderBy,
			skip: req.body.skip,
			take: req.body.take,
		});
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes));
		res.status(200).json({ data: itemTypes, message: "ItemTypes Read Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the update of multiple ItemTypes.
 *
 * @function
 * @name updateManyItemTypesAPIHandler
 * @memberof router
 * @param {{ name?: string, description?: string, parameterIds?: string[] }[]} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch("/updateMany", [sanitizeAndValidate(validateItemTypesUpdateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = (
			await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					let itemType = await srvcItemTypeReadById(e.id);
					if (!itemType) throw new Error("Could not find the specified ItemType. Check your url parameters.");
					return await handleItemTypeUpdate({
						itemType: itemType,
						data: {
							name: e.name,
							organizationId: e.organizationId,
							vendorId: e.vendorId,
							description: e.description,
							parameterIds: e.parameterIds,
						},
					});
				})
			)
		).map((itemType) => {
			if (itemType.status === "rejected" && itemType.reason) {
				itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
			}
			return itemType;
		});
		res.status(200).json({ data: itemTypes, message: "ItemTypes Updated Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the deletion of multiple ItemTypes.
 *
 * @function
 * @name deleteManyItemTypesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}[]} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete("/deleteMany", [sanitizeAndValidate(validateItemTypesDeleteMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await mongo.itemType.findMany({
			where: { id: { in: req.body.data.ids } },
			include: { CommunicationPolicies: true, Items: true },
		});
		if (itemTypes && itemTypes.length > 0) {
			itemTypes.map((e) => {
				if (e.CommunicationPolicies.length > 0 || e.Items.length > 0) {
					throw new Error(
						`ItemType: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`
					);
				} else return e;
			});
			await srvcItemTypeDeleteMany({ where: { id: { in: req.body.data.ids } } });
		}
		res.status(200).json({ data: itemTypes, message: "ItemTypes Deleted Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a middleware to retrieve a ItemType by ID and attach it to the request object.
 *
 * @function
 * @name itemTypeIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ItemType is not found.
 *
 */

router.param("itemTypeId", async (req, res, next) => {
	try {
		let itemType = await srvcItemTypeReadById(req.params.itemTypeId);
		if (!itemType) throw new Error("Could not find the specified ItemType. Check your url parameters.");
		else {
			req.itemType = itemType;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified ItemType. Check your url parameters." });
	}
});

export default router;
