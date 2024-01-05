/**
 * This file contains routes related to Action API router
 */

import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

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

import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/**
 * This is a router which is used to perform a create one operation on action and execute the created action.
 *
 * @function
 * @name createActionHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create", [sanitizeAndValidate(validateActionCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
		res.status(200).json({ data: action, message: "Action Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get("/read/:actionId", [sanitizeAndValidate(validateActionRead()), cacheRoute()], async (req: Request, res: Response, next: NextFunction) => {
	try {
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(req.item), 30);
		res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/update/:actionId", [sanitizeAndValidate(validateActionUpdate())], async (req: Request, res: Response, next: NextFunction) => {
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
});

/*
 * Protected Delete Routes
 */

router.post("/delete/:actionId", [sanitizeAndValidate(validateActionDelete())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionDelete({ where: { id: req.action?.id } });
		res.status(200).json({ data: action, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/createMany", [sanitizeAndValidate(validateActionsCreateMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await handleMultipleActionRouting(req.body.actions);
		res.status(200).json({ data: actions, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/readMany", [sanitizeAndValidate(validateActionsReadMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await srvcActionReadMany({
			where: req.body.where,
			orderBy: req.body.orderBy,
			skip: req.body.skip,
			take: req.body.take,
		});
		res.status(200).json({ data: actions, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/updateMany", [sanitizeAndValidate(validateActionsUpdateMany())], async (req: Request, res: Response, next: NextFunction) => {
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
});

router.post("/deleteMany", [sanitizeAndValidate(validateActionsDeleteMany())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await srvcActionDeleteMany({ where: { id: { in: req.body.data.ids }, ...req.body.data.where } });
		res.status(200).json({ data: action, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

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
