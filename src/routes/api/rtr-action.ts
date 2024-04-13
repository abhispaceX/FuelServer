/**
 * This file contains routes related to Action API router
 */

import * as controller from "../../controllers/mqtt/ctrl-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { handleActionRouting, handleMultipleActionRouting } from "../../controllers/api/action";
import {
	srvcActionDelete,
	srvcActionDeleteMany,
	srvcActionReadById,
	srvcActionReadMany,
	srvcActionUpdate,
	srvcActionUpdateMany,
} from "../../data/services";
import {
	validateActionCreate,
	validateActionDelete,
	validateActionRead,
	validateActionUpdate,
	validateActionsCreateMany,
	validateActionsDeleteMany,
	validateActionsReadMany,
	validateActionsUpdateMany,
} from "../../middleware/route-validations/rvs-action";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object[]} CreateActionReturn
 * @property {Transaction[]} transactions - The Device object.
 * @property {ActionSpec} actionSpec - The actionSpec object.
 * @property {PublishResponse} publishResponse - The publishResponse object.
 * 
 */

/**
 * This is a router which is used to perform a create operation on Action and return Promise<Object> in response.
 *
 * @function
 * @name POST /api/action/create/one
 *
 * @property {object[]} action - The array of actions. Must not be empty.
 * @property {string} action[].topic - The topic for each action. Must be a non-empty string.
 * @property {object} action[].payload - The payload for each action. Must be a non-empty object.
 * @property {object} [action[].options] - (Optional) The options for each action. Must be an object.
 * @property {number} [action[].options.qos] - (Optional) The QOS value for each action. Must be a number in the range of 0-3.
 * @property {boolean} [action[].options.retain] - (Optional) The Retain value for each action. Must be a boolean.
 * @property {number} [action[].options.messageExpiry] - (Optional) The message expiry for each action. Must be a numeric value representing the number of seconds before expiry.
 * @property {boolean} isUserGenerated - The isUserGenerated flag. Must be a boolean.
 * @property {boolean} isAutomated - The isAutomated flag. Must be a boolean.
 * @property {string} [accountId] - (Optional) The account ID. Must be a string.
 * @property {string} [actionType] - (Optional) The action type. Must be one of the valid action types.
 * @property {object} [metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [authMiddleware, sanitizeAndValidate(validateActionCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.organization) throw new Error("Could not find Organization. Invalid Create operation");
		if (req.account?.id && !req.body.accountId) {
			req.body.accountId = req.account?.id;
		}
		if(!req.auth){ //! Change this error message later!
			throw new Error("No authentication was sent!");
		}
		let action = await handleActionRouting(req.body, req.auth);
		res.status(200).json({ data: action, message: "Action Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router which is used to perform a read operation on Action and return it in response.
 * 
 * ":actionId" should be replaced with the Id of the Device.
 *
 * @function
 * @name GET /api/device/read/one/:actionId
 *
 * @return {Action} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get(
	"/read/one/:actionId",
	[authMiddleware, sanitizeAndValidate(validateActionRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform an update operation on Action and return it in response.
 * 
 * ":actionId" should be replaced with the Id of the Device.
 * 
 * @function
 * @name PATCH /api/action/update/one/:actionId
 * 
 * @property {boolean} [status] - (Optional) The status flag. Must be a boolean.
 * @property {boolean} [isUserGenerated] - (Optional) The isUserGenerated flag. Must be a boolean.
 * @property {boolean} [isAutomated] - (Optional) The isAutomated flag. Must be a boolean.
 * @property {boolean} [isValid] - (Optional) The isValid flag. Must be a boolean.
 * @property {object} [metadata] - (Optional) The metadata for the action. Must be an object.
 * @return {Action} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:actionId",
	[authMiddleware, sanitizeAndValidate(validateActionUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req?.action?.metadata && req?.body?.metadata?.action === "APPEND") {
				req.body.metadata = { ...(req.action.metadata as Record<string, any>), ...req.body.metadata.data };
			} else {
				req.body.metadata = req?.body?.metadata?.data;
			}
			let action = await srvcActionUpdate({
				where: { id: req.action?.id },
				data: {
					status: req.body.status,
					isAutomated: req.body.isAutomated,
					isUserGenerated: req.body.isUserGenerated,
					isValid: req.body.isValid,
					metadata: req.body.metadata,
				},
			});
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Protected Delete Routes
 */

/**
 * This is a router which is used to perform a delete operation on Action and return it in response.
 * 
 * :actionId should be replaced with the Id of the Action.
 *
 * @function
 * @name DELETE /api/action/delete/:actionId
 *
 * @return {Action} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:actionId",
	[authMiddleware, sanitizeAndValidate(validateActionDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let action = await srvcActionDelete({ where: { id: req.action?.id } });
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Action and return Promise<Object> in response.
 *
 * @function
 * @name POST /api/action/create/many
 *
 * @property {object[]} data - The array of action input object.
 * @property {object[]} data[].action - The array of actions. Must not be empty.
 * @property {string} data[].action[].topic - The topic for each action. Must be a non-empty string.
 * @property {object} data[].action[].payload - The payload for each action. Must be a non-empty object.
 * @property {object} [data[].action[].options] - (Optional) The options for each action. Must be an object.
 * @property {number} [data[].action[].options.qos] - (Optional) The QOS value for each action. Must be a number in the range of 0-3.
 * @property {boolean} [data[].action[].options.retain] - (Optional) The Retain value for each action. Must be a boolean.
 * @property {number} [data[].action[].options.messageExpiry] - (Optional) The message expiry for each action. Must be a numeric value representing the number of seconds before expiry.
 * @property {boolean} data[].isUserGenerated - The isUserGenerated flag. Must be a boolean.
 * @property {boolean} data[].isAutomated - The isAutomated flag. Must be a boolean.
 * @property {string} [data[].accountId] - (Optional) The account ID. Must be a string.
 * @property {string} [data[].actionType] - (Optional) The action type. Must be one of the valid action types.
 * @property {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn[]} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			for(let i in req.body.data){
				if (req.account?.id && !req.body.data[i].action.accountId) {
					req.body.data[i].action.accountId = req.account?.id;
				}
			}
			if(!req.auth){ //! Change this error message later!
				throw new Error("No authentication was sent!");
			}
			let actions = await handleMultipleActionRouting(req.body.data, req.auth);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Actions and return it in response.
 *
 * @function
 * @name POST /api/action/read/many
 * 
 * @property {object} where - The condition object for querying records with action fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 * 
 * @return {Action[]} - Express Response array of object includes Actions for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateActionsReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actions = await srvcActionReadMany({
				where: { ...req.body.where, accountId: { in: req.organization?.AccountIds } },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions), 90);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Action and return Actions in response.
 *
 * @function
 * @name PATCH /api/parameter/update/many
 * 
 * @property {object[]} data - The array of action input object.
 * @property {boolean} [data[].status] - (Optional) The status flag. Must be a boolean.
 * @property {boolean} [data[].isUserGenerated] - (Optional) The isUserGenerated flag. Must be a boolean.
 * @property {boolean} [data[].isAutomated] - (Optional) The isAutomated flag. Must be a boolean.
 * @property {boolean} [data[].isValid] - (Optional) The isValid flag. Must be a boolean.
 * @property {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {Action[]} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actions = await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					let action = await srvcActionReadById(e.id);
					if (action?.metadata && e?.metadata?.action === "APPEND") {
						e.metadata = { ...(action.metadata as Record<string, any>), ...e.metadata.data };
					} else {
						e.metadata = e?.metadata?.data;
					}
					await srvcActionUpdate({
						where: { id: action?.id },
						data: {
							status: e.status,
							isAutomated: e.isAutomated,
							isUserGenerated: e.isUserGenerated,
							isValid: e.isValid,
							metadata: e.metadata,
						},
					});
				})
			);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Action and return it in response.
 *
 * @function
 * @name DELETE /api/action/delete/many
 * 
 * @property {string[]} ids - Array of Action Ids to be deleted.
 *
 * @return {Action[]} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateActionsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let action = await srvcActionDeleteMany({ where: { id: { in: req.body.data.ids } } });
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a middleware to retrieve a Action by ID and attach it to the request object.
 *
 * @function
 * @name actionIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Action is not found.
 *
 */

router.param("actionId", async (req, res, next) => {
	try {
		let action = await srvcActionReadById(req.params.actionId);
		if (!action) throw new Error("Could not find the specified Action. Check your url parameters.");
		else {
			req.action = action;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Action. Check your url parameters." });
	}
});

export default router;
