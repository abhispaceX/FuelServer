/**
 * This file contains routes related to Communication Policy API router
 */

import express, { NextFunction, Request, Response } from "express";
import {
	handleCommunicationPolicyCreate,
	handleCommunicationPolicyCreateMany,
	handleCommunicationPolicyUpdate,
	handleMessagingPolicyCreate,
	handleMessagingPolicyUpdate,
} from "../../controllers/api/ctrl-communicationPolicy";
import {
	srvcCommunicationPolicyDelete,
	srvcCommunicationPolicyDeleteMany,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadMany,
	srvcMessagingPolicyDelete,
	srvcMessagingPolicyDeleteMany,
	srvcMessagingPolicyReadById,
} from "../../data/services";
import {
	validateCommunicationPoliciesCreateMany,
	validateCommunicationPoliciesDeleteMany,
	validateCommunicationPoliciesReadMany,
	validateCommunicationPoliciesUpdateMany,
	validateCommunicationPolicyCreate,
	validateCommunicationPolicyDelete,
	validateCommunicationPolicyRead,
	validateCommunicationPolicyUpdate,
	validateMessagingPoliciesDeleteMany,
	validateMessagingPoliciesUpdateMany,
	validateMessagingPolicyCreate,
	validateMessagingPolicyCreateMany,
	validateMessagingPolicyDelete,
	validateMessagingPolicyRead,
	validateMessagingPolicyUpdate,
} from "../../middleware/route-validations/rvs-communicationPolicy";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { cacheRoute } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/*
 * Communication Policy Routers
 */

/**
 * This is a router which is used to perform a create one operation on Item and return it in response.
 *
 * @function
 * @name createOneCommunicationPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post("/create", [sanitizeAndValidate(validateCommunicationPolicyCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let { communicationPolicy, baseMessagingPolicies } = await handleCommunicationPolicyCreate(req.body);
		res.status(200).json({ data: { communicationPolicy, baseMessagingPolicies }, message: "Communication Policy Created Successfully" });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

/**
 * This is a router function for handling the retrieval of a single CommunicationPolicy based on the provided communicationPolicyId.
 *
 * @function
 * @name readOneCommunicationPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.get(
	"/read/:communicationPolicyId",
	[sanitizeAndValidate(validateCommunicationPolicyRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.communicationPolicy, message: "Communication Policy Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the update of a single CommunicationPolicy based on the provided communicationPolicyId.
 *
 * @function
 * @name updateOneCommunicationPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch(
	"/update/:communicationPolicyId",
	[sanitizeAndValidate(validateCommunicationPolicyUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy;
			if (req.communicationPolicy) {
				communicationPolicy = await handleCommunicationPolicyUpdate(req.communicationPolicy, req.body);
				res.status(200).json({ data: communicationPolicy, message: "Communication Policy Updated Successfully" });
			} else {
				throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
			}
		} catch (err: any) {
			serverLogger.error(err);
			if (err.name === "Invalid Parameter Match") {
				res.status(400).json({ error: err, data: null });
			} else {
				res.status(400).json({ error: err, data: null });
			}
		}
	}
);

/*
 * Protected Delete Routes
 */

/**
 * This is a router function for handling the deletion of a single CommunicationPolicy based on the provided communicationPolicyId.
 *
 * @function
 * @name deleteOneCommunicationPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete(
	"/delete/:communicationPolicyId",
	[sanitizeAndValidate(validateCommunicationPolicyDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.communicationPolicy?.Items.length !== 0) {
				throw new Error(
					"This Communication Policy has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy."
				);
			}
			let communicationPolicy = await srvcCommunicationPolicyDelete({
				where: { id: req.communicationPolicy?.id },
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

/**
 * This is a router to create a Messaging Policy associated with a Communication Policy and return the result in the response.
 *
 * @function
 * @name createMessagingPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, parameterIds: string[], topic: string, QOS?: number | null, retain?: boolean | null, messageExpiry?: number | null, correlationData?: string | null, payloadFormat?: string | null, confPayloadFormat?: string | null, frequency?: number | null, accessToken?: string | null, isLoggedMessage: boolean, messageType: MessageType, commandType: "SUBSCRIBE" | "PUBLISH" | "POST" | "GET", policyType: "QUERY" | "BOOT" | "SYNC" | "EXECUTE", communicationPolicyId: string, CommunicationPolicy: CommunicationPolicy, Parameters: Parameter[], Transactions: Transaction[], ActionTemplate: ActionTemplate[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while creating the Messaging Policy.
 *
 */

router.post(
	"/create/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateMessagingPolicyCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicy;
			if (req.communicationPolicy) {
				messagingPolicy = await handleMessagingPolicyCreate(req.communicationPolicy, req.body);
				res.status(200).json({
					data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
					message: "MessagingPolicy Created Successfully",
				});
			} else {
				throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
			}
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router to retrieve a Messaging Policy associated with a Communication Policy and return the result in the response.
 *
 * @function
 * @name readMessagingPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while retrieving the Messaging Policy.
 *
 */

router.get(
	"/read/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateMessagingPolicyRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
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

/**
 * This is a router to update a Messaging Policy associated with a Communication Policy and return the updated result in the response.
 *
 * @function
 * @name updateMessagingPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while updating the Messaging Policy.
 *
 */

router.patch(
	"/update/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateMessagingPolicyUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicy;
			if (req.communicationPolicy) {
				messagingPolicy = await handleMessagingPolicyUpdate(req.messagingPolicy?.id, req.communicationPolicy, req.body);
				res.status(200).json({
					data: { communicationPolicy: req.communicationPolicy, messagingPolicy },
					message: "MessagingPolicy Updated Successfully",
					cache: true,
				});
			}
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router to delete a Messaging Policy associated with a Communication Policy and return the updated Communication Policy in the response.
 *
 * @function
 * @name deleteMessagingPolicyAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while deleting the Messaging Policy.
 */
router.delete(
	"/delete/:communicationPolicyId/:messagingPolicyId",
	[sanitizeAndValidate(validateMessagingPolicyDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if ((req?.messagingPolicy!.ActionTemplates.length || 0) > 0) {
				throw new Error(
					`MessagingPolicy: ${req.messagingPolicy!.topic} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`
				);
			}
			let communicationPolicy = await srvcMessagingPolicyDelete({ where: { id: req.messagingPolicy?.id } });
			res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/*
 * Protected Many Operation Routes
 */

/**
 * This is a router function for handling the creation of multiple CommunicationPolicys.
 *
 * @function
 * @name createManyCommunicationPolicysAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/createMany",
	[sanitizeAndValidate(validateCommunicationPoliciesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 10) {
				throw new Error("Max Limit Breach: No More than 10 Documents can be created at one time.");
			}

			let communicationPolicies = await mongo.$transaction(
				async (transaction) => {
					let resp = await Promise.allSettled(
						req.body.data.map(async (e: any) => {
							return await handleCommunicationPolicyCreateMany(e, transaction);
						})
					);
					return resp.map((itemType) => {
						if (itemType.status === "rejected" && itemType.reason) {
							itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
						}
						return itemType;
					});
				},
				{ maxWait: 3000, timeout: 40000 }
			);

			res.status(200).json({
				data: communicationPolicies,
				message: "CommunicationPolicies Created Successfully",
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the retrieval of multiple CommunicationPolicys.
 *
 * @function
 * @name readManyCommunicationPolicysAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.post(
	"/readMany",
	[sanitizeAndValidate(validateCommunicationPoliciesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await srvcCommunicationPolicyReadMany({
				where: req.body.where,
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicies), 90);
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the update of multiple CommunicationPolicys.
 *
 * @function
 * @name updateManyCommunicationPolicysAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.patch(
	"/updateMany",
	[sanitizeAndValidate(validateCommunicationPoliciesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						let communicationPolicy = await srvcCommunicationPolicyReadById(e.id);
						if (!communicationPolicy) throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
						return await handleCommunicationPolicyUpdate(communicationPolicy, e);
					})
				)
			).map((communicationPolicy) => {
				if (communicationPolicy.status === "rejected" && communicationPolicy.reason) {
					communicationPolicy.reason = { message: communicationPolicy.reason.message, stack: communicationPolicy.reason.stack };
				}
				return communicationPolicy;
			});
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router function for handling the deletion of multiple CommunicationPolicys.
 *
 * @function
 * @name deleteManyCommunicationPolicysAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */

router.delete(
	"/deleteMany",
	[sanitizeAndValidate(validateCommunicationPoliciesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await mongo.communicationPolicy.findMany({
				where: { id: { in: req.body.data.ids } },
				include: { Items: true },
			});
			if (communicationPolicies && communicationPolicies.length > 0) {
				communicationPolicies.map((e) => {
					if (e.Items.length !== 0) {
						throw new Error(
							`Communication Policy: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items associated with this Communication Policy.`
						);
					} else return e;
				});
				await srvcCommunicationPolicyDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router to create multiple Messaging Policies associated with a Communication Policy and return information about the created policies in the response.
 *
 * @function
 * @name createManyMessagingPoliciesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while creating the Messaging Policies.
 *
 */

router.post(
	"/createMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateMessagingPolicyCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			let messagingPolicies = await mongo.$transaction(
				async (transaction) => {
					let resp = await Promise.allSettled(
						req.body.data.map(async (e: any) => {
							if (req.communicationPolicy) return await handleMessagingPolicyCreate(req.communicationPolicy, e, transaction);
						})
					);
					return resp.map((messagingPolicy) => {
						if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
							messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
						}
						return messagingPolicy;
					});
				},
				{ maxWait: 3000, timeout: 20000 }
			);
			res.status(200).json({
				data: { messagingPolicies },
				message: "MessagingPolicy Created Successfully",
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router to update multiple Messaging Policies associated with a Communication Policy and return information about the updated policies in the response.
 *
 * @function
 * @name updateManyMessagingPoliciesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while updating the Messaging Policies.
 *
 */

router.patch(
	"/updateMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateMessagingPoliciesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicies = (await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					if (req.communicationPolicy) {
						return await handleMessagingPolicyUpdate(e.id, req.communicationPolicy, e);
					}
				})
			)).map((messagingPolicy) => {
				if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
					messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
				}
				return messagingPolicy;
			});
			// let messagingPolicies = await srvcMessagingPolicyUpdateMany({ where: {communicationPolicyId: req.communicationPolicy, ...req.body.where}, data: req.body.data });
			res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router to delete multiple Messaging Policies associated with a Communication Policy and return information about the deleted policies in the response.
 *
 * @function
 * @name deleteManyMessagingPoliciesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while deleting the Messaging Policies.
 *
 */

router.delete(
	"/deleteMany/:communicationPolicyId/messagingPolicy",
	[sanitizeAndValidate(validateMessagingPoliciesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicies = await mongo.messagingPolicy.findMany({
				where: { id: { in: req.body.data.ids } },
				include: { ActionTemplates: true },
			});
			if (messagingPolicies && messagingPolicies.length > 0) {
				messagingPolicies.map((e) => {
					if ((e.ActionTemplates.length || 0) > 0) {
						throw new Error(
							`MessagingPolicy: ${e.topic} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`
						);
					}
				});
				await srvcMessagingPolicyDeleteMany({
					where: {
						communicationPolicyId: req.communicationPolicy!.id,
						id: {
							in: [...req.body.data.ids],
						},
					},
				});
			}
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

/**
 * This is a middleware to retrieve a CommunicationPolicy by ID and attach it to the request object.
 *
 * @function
 * @name communicationPolicyIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, Messages: MessagingPolicy[], ConnectionPolicies: ConnectionPolicy[], Items: Item[], ItemType?: {id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], createdAt: Date, updatedAt: Date} | null, createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified CommunicationPolicy is not found.
 *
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

/**
 * This is a middleware to handle the retrieval of a Messaging Policy based on the provided messagingPolicyId parameter and attach it to the request object.
 *
 * @function
 * @name handleMessagingPolicyParam
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while retrieving the Messaging Policy.
 *
 */

router.param("messagingPolicyId", async (req, res, next) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadById(req.params.messagingPolicyId);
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
