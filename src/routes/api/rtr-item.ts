import { CommunicationPolicy, Device, Item, ItemConfigParameter, ItemConfiguration, ItemType } from "../../data/prisma/generated/mongoClient";
/**
 * This file contains routes related to Item API router
 */
import express, { NextFunction, Request, Response } from "express";
import { handleItemCreate, handleItemUpdate } from "../../controllers/api/ctr-item";
import { srvcCommunicationPolicyReadById, srvcItemCreateMany, srvcItemDelete, srvcItemDeleteMany, srvcItemRead, srvcItemReadById, srvcItemReadMany, srvcItemUpdateMany } from "../../data/services";
import { validateItemCreate, validateItemDelete, validateItemRead, validateItemUpdate, validateItemsCreateMany, validateItemsDeleteMany, validateItemsReadMany, validateItemsUpdateMany } from "../../middleware/route-validations/rvs-item";

import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/**
 * This is a router which is used to perform a create one operation on Item and return it in response.
 *
 * @function
 * @name createOneItemAPIHandler
 * @memberof router
 * @param {{ name: string, communicationPolicyId: string, description?: string, itemCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create", [sanitizeAndValidate(validateItemCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let { item, itemThingGroup } = await handleItemCreate(req.body);
		res.status(200).json({ data: { item, itemThingGroup }, message: "Item Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the retrieval of a single Item based on the provided itemId.
 *
 * @function
 * @name readOneItemAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get(
	"/read/:itemId",
	[sanitizeAndValidate(validateItemRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.item, message: "Item Type Policy Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);


/**
 * This is a router function for handling the update of a single Item based on the provided itemId.
 *
 * @function
 * @name updateOneItemAPIHandler
 * @memberof router
 * @param {{ name?: string, communicationPolicyId?: string, description?: string, itemCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/update/:itemId",
	[sanitizeAndValidate(validateItemUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if(!req.item) throw new Error("Invalid Item Id")
			let item = await handleItemUpdate({item: req.item, data: req.body})
			res.status(200).json({ data: item, message: "Item Type Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the retrieval of multiple Items.
 *
 * @function
 * @name readManyItemsAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/readMany",
	[sanitizeAndValidate(validateItemsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let items = await srvcItemReadMany({
				where: req.body.where,
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(items), 90);
			res.status(200).json({ data: items, message: "Items Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the creation of multiple Items.
 *
 * @function
 * @name createManyItemsAPIHandler
 * @memberof router
 * @param {{ name: string, communicationPolicyId: string, description?: string, itemCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/createMany",
	[sanitizeAndValidate(validateItemsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
            let items = await Promise.allSettled(
				req.body.data.map(async (e:any) => {
					return await handleItemCreate(e);
				})
			);
			res.status(200).json({ data: items, message: "Items Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the update of multiple Items.
 *
 * @function
 * @name updateManyItemsAPIHandler
 * @memberof router
 * @param {{ name?: string, communicationPolicyId?: string, description?: string, itemCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/updateMany",
	[sanitizeAndValidate(validateItemsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
            let items = await Promise.allSettled(
				req.body.data.map(async (e:any) => {
                    let item = await srvcItemReadById(e.id);
                    if (!item) throw new Error("Could not find the specified Item. Check your url parameters.");
                    return await handleItemUpdate({item, data: e});
				})
			);
			res.status(200).json({ data: items, message: "Items Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
* Protected Delete Route
*/

/**
 * This is a router function for handling the deletion of a single Item based on the provided itemId.
 *
 * @function
 * @name deleteOneItemAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/delete/:itemId",
	[sanitizeAndValidate(validateItemDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
        try {
			let item = await srvcItemDelete({ where: { id: req.item?.id }});
			res.status(200).json({ data: item, message: "Item Type Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the deletion of multiple Items.
 *
 * @function
 * @name deleteManyItemsAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/deleteMany",
	[sanitizeAndValidate(validateItemsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let items = await srvcItemDeleteMany({ where: { id: {in: req.body.data.ids }, ...req.body.data.where } });
			res.status(200).json({ data: items, message: "Items Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a middleware to retrieve a Item by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Item is not found.
 *
 */

router.param("itemId", async (req, res, next) => {
	try {
		let item: Item & { ItemType: ItemType; CommunicationPolicy: CommunicationPolicy; Devices: Device[]; ItemConfiguration: ItemConfiguration } = await srvcItemReadById(req.params.itemId);
		if (!item) throw new Error("Could not find the specified Item. Check your url parameters.");
		else {
			req.item = item;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Item. Check your url parameters." });
	}
});


export default router;
