/**
 * This file contains routes related to Action API router
 */

import * as controller from "../../controllers/mqtt/ctrl-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { handleActionRouting, handleMultipleActionRouting } from "../../controllers/api/ctrl-action";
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

const router = express.Router({mergeParams: true});

/**
 * This is a router which is used to perform a create one operation on action and execute the created action.
 *
 * @function
 * @name createActionHandler
 * @memberof router
 * @param {{action: {topic: string, payload: Record<string, any>, options?: {qos?: number, retain?: boolean, messageExpiry?: number;}}[], isUserGenerated: boolean, isAutomated: boolean, accountId?: string, actionType?: "CONTROL" | "GETDATA" | "SENSING" | "SECURITY" | "READ" | "WRITE" | "SUBSCRIBE" | "COMMAND" | "CONFIGURE" | "FIRMWARE" | "STATUS" | "AUTHENTICATE" | "DIAGNOSTIC" | "SESSION", metadata?: Record<string, any>}} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create/one", [authMiddleware, sanitizeAndValidate(validateActionCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body, req);
		res.status(200).json({ data: action, message: "Action Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the retrieval of a single Action based on the provided actionId.
 *
 * @function
 * @name readOneActionAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the update of a single Action based on the provided actionId.
 *
 * @function
 * @name updateOneActionAPIHandler
 * @memberof router
 * @param {{status?: boolean, isUserGenerated?: boolean, isAutomated?: boolean, isValid?: boolean, metadata?: Record<string, any>}} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/update/one/:actionId",
	[authMiddleware, sanitizeAndValidate(validateActionUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let action = await srvcActionUpdate({
				where: { id: req.action?.id },
				data: {
					status: req.body.status,
					isAutomated: req.body.isAutomated,
					isUserGenerated: req.body.isUserGenerated,
					isValid: req.body.isValid,
					metadata: { ...(req.action?.metadata as Record<string, any>), ...req.body.metadata },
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
 * This is a router function for handling the deletion of a single Action based on the provided actionId.
 *
 * @function
 * @name deleteOneActionAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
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
 * This is a router function for handling the creation of multiple Actions.
 *
 * @function
 * @name createManyActionsAPIHandler
 * @memberof router
 * @param {{action: {topic: string, payload: Record<string, any>, options?: {qos?: number, retain?: boolean, messageExpiry?: number;}}[], isUserGenerated: boolean, isAutomated: boolean, accountId?: string, actionType?: "CONTROL" | "GETDATA" | "SENSING" | "SECURITY" | "READ" | "WRITE" | "SUBSCRIBE" | "COMMAND" | "CONFIGURE" | "FIRMWARE" | "STATUS" | "AUTHENTICATE" | "DIAGNOSTIC" | "SESSION", metadata?: Record<string, any>}[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			let actions = await handleMultipleActionRouting(req.body.actions, req);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the retrieval of multiple Actions.
 *
 * @function
 * @name readManyActionsAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the update of multiple Actions.
 *
 * @function
 * @name updateManyActionsAPIHandler
 * @memberof router
 * @param {{id: string, status?: boolean, isUserGenerated?: boolean, isAutomated?: boolean, isValid?: boolean, metadata?: Record<string, any>}[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actions = await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					let action = await srvcActionUpdate({
						where: { id: req.action?.id },
						data: {
							status: req.body.status,
							isAutomated: req.body.isAutomated,
							isUserGenerated: req.body.isUserGenerated,
							isValid: req.body.isValid,
							metadata: { ...(req.action?.metadata as Record<string, any>), ...req.body.metadata },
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
 * This is a router function for handling the deletion of multiple Actions.
 *
 * @function
 * @name deleteManyActionsAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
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
