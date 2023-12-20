/**
 * This file contains routes related to Communication Policy API router
 */

import * as controller from "../../controllers/api/ctrl-communicationPolicy";

import { cacheRoute, cacheUIDData } from "../../middleware/caching/mw-cache";
import express, { NextFunction, Request, Response } from "express";
import {
	validateCreateCommunicationPolicy,
	validateCreateManyCommunicationPolicies,
	validateCreateMessagingPolicy,
	validateDeleteCommunicationPolicy,
	validateDeleteManyCommunicationPolicies,
	validateDeleteMessagingPolicy,
	validateReadCommunicationPolicy,
	validateReadManyCommunicationPolicies,
	validateReadMessagingPolicy,
	validateUpdateCommunicationPolicy,
	validateUpdateManyCommunicationPolicies,
	validateUpdateMessagingPolicy,
} from "../../middleware/route-validations/rvs-communicationPolicy";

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
		let { communicationPolicy, syncMessagePolicy } = await controller.createCommunicationPolicy(req.body.name, req.body.protocol);
		res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicy Created Successfully" });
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
			if (!req.isCached) {
				res.locals.cacheModule.addToCache(req.communicationPolicy?.id, Date.now(), JSON.stringify(req.communicationPolicy));
			}
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(req.communicationPolicy), 30);
			res.status(200).json({ data: req.communicationPolicy, message: "CommunicationPolicy Retrieved Successfully" });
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
			let communicationPolicy = await mongo.communicationPolicy.update({
				where: { id: req.communicationPolicy?.id },
				data: { ...req.body },
				select: {
					id: true,
					name: true,
					ConnectionPolicies: true,
					Messages: true,
					protocol: true,
					Items: true,
					version: true,
					createdAt: true,
					updatedAt: true,
				},
			});
			res.locals.cacheModule.addToCache(req.communicationPolicy?.id, Date.now(), JSON.stringify(communicationPolicy));
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Created Successfully" });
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
			let communicationPolicy = await mongo.communicationPolicy.delete({
				where: { id: req.communicationPolicy?.id },
				select: { ...req.body.select },
			});
			res.locals.cacheModule.evictCache(req.communicationPolicy?.id, 0);
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Created Successfully" });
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
			let messagingPolicy = await controller.createMessagingPolicy(req.communicationPolicy, req.body)
			let cache = await cacheUIDData("Write", messagingPolicy.id, messagingPolicy);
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
			if (!req.isCached) {
				res.locals.cacheModule.addToCache(req.messagingPolicy?.id, Date.now(), JSON.stringify(req.messagingPolicy));
			}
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
			let messagingPolicy = await mongo.messagingPolicy.update({
				where: { id: req.messagingPolicy?.id, communicationPolicyId: req.communicationPolicy?.id },
				data: { ...req.body },
				select: {
					id: true,
					topic: true,
					policyType: true,
					messageType: true,
					commandType: true,
					frequency: true,
					QOS: true,
					retain: true,
					messageExpiry: true,
					payloadFormats: true,
					confPayloadFormats: true,
					communicationPolicyId: true,
					correlationData: true,
					isLoggedMessage: true,
					parameterIds: true,
					Parameters: true,
					Transactions: true,
					createdAt: true,
					updatedAt: true,
				},
			});
			res.locals.cacheModule.addToCache(req.messagingPolicy?.id, Date.now(), JSON.stringify(messagingPolicy));
			res.status(200).json({
				data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
				message: "MessagingPolicy Created Successfully",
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
			let communicationPolicy = await mongo.messagingPolicy.delete({ where: { id: req.messagingPolicy?.id }, select: { ...req.body.select } });
			res.locals.cacheModule.evictCache(req.communicationPolicy?.id, 0);
			res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Created Successfully" });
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
			let communicationPolicies = await mongo.communicationPolicy.findMany({
				where: req.body.where,
				orderBy: req.body.orderBy,
				select: req.body.select,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicies), 60);
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Created Successfully" });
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
			let communicationPolicies = await mongo.communicationPolicy.createMany({ data: req.body.data });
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
			let communicationPolicy = await mongo.communicationPolicy.updateMany({ where: { ...req.body.where }, data: { ...req.body.data } });
			let updatedCommunicationPolicies = await mongo.communicationPolicy.findMany({ where: { ...req.body.where } });
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/updateMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateCreateManyCommunicationPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await mongo.communicationPolicy.createMany({ data: req.body.data });
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Created Successfully" });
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
			let communicationPolicy = await mongo.communicationPolicy.deleteMany({ where: { ...req.body.where } });
			res.status(200).json({ data: communicationPolicy, message: "CommunicationPolicies Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/deleteMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateCreateManyCommunicationPolicies())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await mongo.communicationPolicy.createMany({ data: req.body.data });
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Created Successfully" });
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
		let isCached = true;
		let communicationPolicy = await cacheUIDData("Read", req.params.communicationPolicyId);
		if (!communicationPolicy) {
			communicationPolicy = await mongo.communicationPolicy.findFirstOrThrow({
				where: { id: req.params.communicationPolicyId },
				select: {
					id: true,
					name: true,
					ConnectionPolicies: true,
					Messages: true,
					protocol: true,
					Items: true,
					version: true,
					createdAt: true,
					updatedAt: true,
				},
			});
			isCached = false;
		}
		req.communicationPolicy = communicationPolicy;
		req.isCached = isCached;
		next();
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified CommunicationPolicy. Check your url parameters." });
	}
});

router.param("messagingPolicyId", async (req, res, next) => {
	try {
		let isCached = true;
		let messagingPolicy = await cacheUIDData("Read", req.params.messagingPolicy);
		if (!messagingPolicy) {
			messagingPolicy = await mongo.messagingPolicy.findFirstOrThrow({
				where: { id: req.params.messagingPolicy },
			});
			isCached = false;
		}
		req.messagingPolicy = messagingPolicy;
		req.isCached = isCached;
		next();
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified CommunicationPolicy. Check your url parameters." });
	}
});

export default router;
