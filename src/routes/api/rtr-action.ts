/**
 * This file contains routes related to Action API router
 */

import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { validateCreateAction, validateCreateManyActions, validateReadAction, validateReadManyActions, } from "../../middleware/route-validations/rvs-action";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { handleActionRouting } from "../../controllers/api/ctrl-action";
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
router.post("/create", [sanitizeAndValidate(validateCreateAction())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
		res.status(200).json({ data: action, message: "Action Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/createMany", [sanitizeAndValidate(validateCreateManyActions())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await Promise.allSettled(
			req.body.map(async (e: any) => {
				let action = await handleActionRouting(e);
				return action;
			})
		);
		res.status(200).json({ data: actions, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get("/read/:actionId", [sanitizeAndValidate(validateReadAction())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/readMany", [sanitizeAndValidate(validateReadManyActions())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await mongo.action.findMany({
			where: req.body.where,
			orderBy: req.body.orderBy,
			select: req.body.select,
			skip: req.body.skip,
			take: req.body.take,
		});
		res.status(200).json({ data: actions, message: "Actions Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/update/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/updateMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/delete/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/deleteMany", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req.body);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.param("actionId", async (req, res, next) => {
	try {
		let action = await mongo.action.findFirstOrThrow({
			where: { id: req.params.actionId },
		});
		req.action = action;
		next();
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Action. Check your url parameters." });
	}
});

export default router;
