/**
 * This file contains routes related to Communication Policy API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleCreateCommunicationPolicy, handleCreateMessagingPolicy, handleUpdateCommunicationPolicy } from "../../controllers/api/ctrl-communicationPolicy";
import { srvcCommunicationPolicyCreateMany, srvcCommunicationPolicyDelete, srvcCommunicationPolicyDeleteMany, srvcCommunicationPolicyReadById, srvcCommunicationPolicyReadMany, srvcCommunicationPolicyUpdate, srvcCommunicationPolicyUpdateMany, srvcMessagingPolicyDelete, srvcMessagingPolicyDeleteMany, srvcMessagingPolicyUpdate, srvcMessagingPolicyUpdateMany } from "../../data/services";
import {
	validateCreateCommunicationPolicy,
	validateCreateManyCommunicationPolicies,
	validateCreateMessagingPolicy,
	validateDeleteCommunicationPolicy,
	validateDeleteManyCommunicationPolicies,
	validateDeleteManyMessagingPolicies,
	validateDeleteMessagingPolicy,
	validateReadCommunicationPolicy,
	validateReadManyCommunicationPolicies,
	validateReadMessagingPolicy,
	validateUpdateCommunicationPolicy,
	validateUpdateManyCommunicationPolicies,
	validateUpdateManyMessagingPolicies,
	validateUpdateMessagingPolicy,
} from "../../middleware/route-validations/rvs-communicationPolicy";

import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/*
 * Communication Policy Routers
 */

/**
 * This is a router which is used to perform a create one operation on communicationPolicy and execute the created communicationPolicy.
 *
 * @function
 * @name createCommunicationPolicyHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 * @throws {Error} If there is an error while handling the communicationPolicy routing.
 *
 */
router.post("/create", [sanitizeAndValidate(validateCreateCommunicationPolicy())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let { communicationPolicy, syncMessagePolicy } = await handleCreateCommunicationPolicy(req.body.name, req.body.protocol, req.body.itemTypeId);
		res.status(200).json({ data: {communicationPolicy, syncMessagePolicy}, message: "Communication Policy Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get(
	"/read/:communicationPolicyId",
	[sanitizeAndValidate(validateReadCommunicationPolicy()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(req.communicationPolicy), 30);
			res.status(200).json({ data: req.communicationPolicy, message: "Communication Policy Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/update/:communicationPolicyId",
	[sanitizeAndValidate(validateUpdateCommunicationPolicy())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await handleUpdateCommunicationPolicy(req.communicationPolicy?.id, req.body)
			res.status(200).json({ data: communicationPolicy, message: "Communication Policy Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.delete(
	"/delete/:communicationPolicyId",
	[sanitizeAndValidate(validateDeleteCommunicationPolicy())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await srvcCommunicationPolicyDelete({
				where: { id: req.communicationPolicy?.id },
				select: { ...req.body.select },
			});
			res.status(200).json({ data: communicationPolicy, message: "Communication Policy Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Messaging Policy Routers
 */

router.post(
	"/create/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateCreateMessagingPolicy())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicy = await handleCreateMessagingPolicy(req.communicationPolicy, req.body)
			res.status(200).json({
				data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
				message: "MessagingPolicy Created Successfully",
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.get(
	"/read/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateReadMessagingPolicy()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(req.communicationPolicy), 30);
			res.status(200).json({
				data: { communicationPolicy: req.communicationPolicy, messagingPolicy: req.messagingPolicy },
				message: "MessagingPolicy Retrieved Successfully",
				cache: true,
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/update/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateUpdateMessagingPolicy())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicy = await srvcMessagingPolicyUpdate({
				where: { id: req.messagingPolicy?.id, communicationPolicyId: req.communicationPolicy?.id },
				data: { ...req.body },
			});
			res.status(200).json({
				data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
				message: "MessagingPolicy Updated Successfully",
				cache: true,
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Protected Route
 */

router.delete(
	"/delete/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateDeleteMessagingPolicy())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await srvcMessagingPolicyDelete({ where: { id: req.messagingPolicy?.id }});
			res.locals.cacheModule.evictCache(req.communicationPolicy?.id, 0);
			res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Protected Routes
 * CRUD Multiple Communication & Messaging Policy Routes
 */

router.post(
	"/readMany",
	[sanitizeAndValidate(validateReadManyCommunicationPolicies()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await srvcCommunicationPolicyReadMany({
				where: req.body.where,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicies), 60);
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/createMany",
	[sanitizeAndValidate(validateCreateManyCommunicationPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await srvcCommunicationPolicyCreateMany({ data: req.body.data });
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/updateMany",
	[sanitizeAndValidate(validateUpdateManyCommunicationPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await srvcCommunicationPolicyUpdateMany({ where: { ...req.body.where }, data: { ...req.body.data } });
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/updateMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateUpdateManyMessagingPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicies = await srvcMessagingPolicyUpdateMany({ where: {communicationPolicyId: req.communicationPolicy, ...req.body.where}, data: req.body.data });
			res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.delete(
	"/deleteMany",
	[sanitizeAndValidate(validateDeleteManyCommunicationPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await srvcCommunicationPolicyDeleteMany({ where: { ...req.body.where } });
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/deleteMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateDeleteManyMessagingPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicies = await srvcMessagingPolicyDeleteMany({ where: {communicationPolicyId: req.communicationPolicy, ...req.body.where} });
			res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Route Params
 * Communication & Messaging Policy Id Param Handlers
 */

router.param("communicationPolicyId", async (req, res, next) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadById(req.params.communicationPolicyId);
		if (!communicationPolicy) throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
		else {
			req.communicationPolicy = communicationPolicy;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified CommunicationPolicy. Check your url parameters." });
	}
});

router.param("messagingPolicyId", async (req, res, next) => {
	try {
		let messagingPolicy = await srvcCommunicationPolicyReadById(req.params.messagingPolicyId);
		if (!messagingPolicy) throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
		else {
			req.messagingPolicy = messagingPolicy;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified MessagingPolicy. Check your url parameters." });
	}
});

export default router;
