/**
 * This file contains routes related to Communication Policy API router
 */

import express, { NextFunction, Request, Response } from "express";
import {
	handleCommunicationPolicyCreate,
	handleCommunicationPolicyCreateMany,
	handleCommunicationPolicyUpdate,
	handleMessagingPolicyCreate,
	handleMessagingPolicyCreateMany,
	handleMessagingPolicyDelete,
	handleMessagingPolicyUpdate,
	handleSessionConfigCreate,
	handleSessionConfigDelete,
} from "../../controllers/api/ctrl-communicationPolicy";
import {
	srvcCommunicationPolicyCreateType,
	srvcCommunicationPolicyDelete,
	srvcCommunicationPolicyDeleteMany,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadMany,
	srvcCommunicationPolicyUpdateOrganization,
	srvcCommunicationPolicyUpdateVendor,
	srvcItemTypeReadById,
	srvcItemTypeReadByIdType,
	srvcMessagingPolicyDelete,
	srvcMessagingPolicyDeleteMany,
	srvcMessagingPolicyReadById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorReadById,
	srvcVendorReadMany,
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
	validateSessionConfigCreate,
	validateSessionConfigDelete,
	validateSessionConfigRead,
} from "../../middleware/route-validations/rvs-communicationPolicy";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcSessionConfigReadById, srvcSessionConfigUpdate } from "../../data/services/srvc-sessionConfig";

const router = express.Router({ mergeParams: true });

/*
 * Communication Policy Routers
 */

/**
 * @typedef {Object} communicationPolicyAndBaseMessagingPoliciesResult
 * @property {communicationPolicy} communicationPolicy - The Parameter object.
 * @property {baseMessagingPolicies} baseMessagingPolicies - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Communication Policy and return Communication Policy and Base Messaging Policies in response.
 *
 * @function
 * @name POST /api/communicationPolicy/create/one
 *
 * @property {string} name - The name of the communication policy. Must be a non-empty string.
 * @property {string} protocol - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} itemTypeId - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} messageStructure - The message structure of communication Policy. Must be a non-empty string.
 * @property {string} confMessageStructure - The confirmation message structure of communication Policy. Must be a non-empty string.
 * @property {string} [defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {communicationPolicyAndBaseMessagingPoliciesResult} - Express Response object includes communication policy and Base Messaging policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPolicyCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let { communicationPolicy, baseMessagingPolicies, itemType } = await handleCommunicationPolicyCreate(req.body, req.organization.id);
			if (req.organization && communicationPolicy && itemType) {
				await srvcCommunicationPolicyUpdateOrganization(req.organization);
				await srvcCommunicationPolicyUpdateVendor(communicationPolicy.vendorId);
			}
			res.status(200).json({ data: { communicationPolicy, baseMessagingPolicies }, message: "Communication Policy Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:communicationPolicyId",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPolicyRead())],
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
 * This is a router which is used to perform an update operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/one/:communicationPolicyId
 *
 * @property {string} [name] - (Optional) The name of the communication policy. Must be a non-empty string.
 * @property {string} [protocol] - (Optional) The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [itemTypeId] - (Optional) The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} [messageStructure] - (Optional) The message structure of communication Policy.
 * @property {string} [confMessageStructure] - (Optional) The confirmation message structure of communication Policy.
 * @property {string} [defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:communicationPolicyId",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPolicyUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.communicationPolicy) {
				let communicationPolicy = await handleCommunicationPolicyUpdate(req.communicationPolicy, req.body);
				await srvcRevisionCreate({
					data: {
						documentId: communicationPolicy.id,
						newDocument: communicationPolicy,
						oldDocument: req.communicationPolicy,
						requestedUpdate: req.body,
						documentName: "COMMUNICATIONPOLICY",
						accountId: req.account?.id,
					},
				});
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
 * This is a router which is used to perform a delete operation on Communication Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId
 *
 * @return {CommunicationPolicy} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:communicationPolicyId",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPolicyDelete())],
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
			if (req.communicationPolicy.itemTypeId && communicationPolicy && req.organization) {
				await srvcCommunicationPolicyUpdateOrganization(req.organization);
				await srvcCommunicationPolicyUpdateVendor(req.communicationPolicy.vendorId);
			}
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
 * This is a router which is used to perform a create operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/one/:communicationPolicyId/messagingPolicy
 *
 * @property {string} topic - The topic name. Must be a non-empty string.
 * @property {number} QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} parameterIds - An array of parameter IDs.
 * @property {string} payloadFormat - The payload format. Must be a string.
 * @property {string} confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one/:communicationPolicyId/messagingPolicy",
	[authMiddleware, sanitizeAndValidate(validateMessagingPolicyCreate())],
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
 * This is a router which is used to perform a read operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:communicationPolicyId/:messagingPolicyId",
	[authMiddleware, sanitizeAndValidate(validateMessagingPolicyRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({
				data: { messagingPolicy: req.messagingPolicy },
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
 * This is a router which is used to perform a update operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/one/:communicationPolicyId/:messagingPolicyId
 *
 * @property {string} [topic] - (Optional) The topic name. Must be a non-empty string.
 * @property {number} [QOS] - (Optional) The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} [messageType] - (Optional) The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} [policyType] - (Optional) The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} [parameterIds] - (Optional) An array of parameter IDs.
 * @property {string} [payloadFormat] - (Optional) The payload format. Must be a string.
 * @property {string} [confPayloadFormat] - (Optional) The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:communicationPolicyId/:messagingPolicyId",
	[authMiddleware, sanitizeAndValidate(validateMessagingPolicyUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.communicationPolicy && req.messagingPolicy) {
				let messagingPolicy = await handleMessagingPolicyUpdate(req.messagingPolicy!, req.communicationPolicy, req.body);
				await srvcRevisionCreate({
					data: {
						documentId: messagingPolicy.id,
						newDocument: messagingPolicy,
						oldDocument: req.messagingPolicy,
						requestedUpdate: req.body,
						documentName: "MESSAGINGPOLICY",
						accountId: req.account?.id,
					},
				});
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
 * This is a router which is used to perform a delete operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete(
	"/delete/one/:communicationPolicyId/:messagingPolicyId",
	[authMiddleware, sanitizeAndValidate(validateMessagingPolicyDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicy = await handleMessagingPolicyDelete(req.messagingPolicy!);
			res.status(200).json({ data: communicationPolicy, message: "MessagingPolicy Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a create operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/one/:communicationPolicyId/messagingPolicy
 *
 * @property {string} topic - The topic name. Must be a non-empty string.
 * @property {number} QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} parameterIds - An array of parameter IDs.
 * @property {string} payloadFormat - The payload format. Must be a string.
 * @property {string} confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one/:communicationPolicyId/sessionConfig",
	[authMiddleware, sanitizeAndValidate(validateSessionConfigCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let sessionConfig;
			if (req.communicationPolicy) {
				sessionConfig = await handleSessionConfigCreate(req.body);
				res.status(200).json({
					data: { communicationPolicy: req.communicationPolicy, sessionConfig },
					message: "Session Config Created Successfully",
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
 * This is a router which is used to perform a read operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name GET /api/communicationPolicy/read/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:communicationPolicyId/sessionConfig/:sessionConfigId",
	[authMiddleware, sanitizeAndValidate(validateSessionConfigRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({
				data: { sessionConfig: req.sessionConfig },
				message: "SessionConfig Retrieved Successfully",
				cache: true,
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on Messaging Policy and return it in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * :messagingPolicyId should be replaced with the Id of the Messaging Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/one/:communicationPolicyId/:messagingPolicyId
 *
 * @return {MessagingPolicy} - Express Response of object includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete(
	"/delete/one/:communicationPolicyId/sessionConfig/:sessionConfigId",
	[authMiddleware, sanitizeAndValidate(validateSessionConfigDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let sessionConfig = await handleSessionConfigDelete(req.sessionConfig);
			res.status(200).json({ data: sessionConfig, message: "Session Config Deleted Successfully" });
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
 * This is a router which is used to perform a create operation on multiple Communication Policies and return array of Communication Policy and Messaging Policies in response.
 *
 * @function
 * @name POST /api/communicationPolicy/create/many
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} data[].name - The name of the communication policy. Must be a non-empty string.
 * @property {string} data[].protocol - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} data[].itemTypeId - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} data[].messageStructure - The message structure of communication Policy. Must be a non-empty string.
 * @property {string} data[].confMessageStructure - The confirmation message structure of communication Policy. Must be a non-empty string.
 * @property {string} [data[].defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [data[].messageFormat] - (Optional) The message format of communication Policy.
 * 
 * @return {communicationPolicyAndBaseMessagingPoliciesResult[]} - Express Response array of objects includes Communication Policy and Messaging Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPoliciesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 10) {
				throw new Error("Max Limit Breach: No More than 10 Documents can be created at one time.");
			}
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let resp = await handleCommunicationPolicyCreateMany(req.body.data, req.organization.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						itemType: srvcItemTypeReadByIdType;
						communicationPolicy: srvcCommunicationPolicyCreateType;
				  }>[]
				| undefined;
			if (!response)
				throw {
					status: 400,
					err: new Error("No ItemTypes were created, something went wrong."),
					data: resp,
				};
			let vendorIds = [...new Set(response.map((e) => e.value.communicationPolicy?.vendorId).filter((e) => e !== null || e !== undefined))];
			if (req.organization && vendorIds.length !== 0) {
				await srvcCommunicationPolicyUpdateOrganization(req.organization);
				await Promise.all(
					vendorIds.map(async (e) => {
						if (e) {
							return await srvcCommunicationPolicyUpdateVendor(e);
						}
					})
				);
			}
			res.status(200).json({
				data: resp,
				message: "CommunicationPolicies Created Successfully",
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Communication Policies and return Communication Policies in response.
 *
 *
 * @function
 * @name POST /api/communicationPolicy/read/many
 *
 * @property {object} where - The condition object for querying records with Communication Policy fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {CommunicationPolicy[]} - Express Response object includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPoliciesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let communicationPolicies = await srvcCommunicationPolicyReadMany({
				where: { ...req.body.where },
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
 * This is a router which is used to perform a update operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/many
 *
 * @property {object[]} data - The array of communication policy input object.
 * @property {string} data[].id - The Id of the communication policy. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the communication policy. Must be a non-empty string.
 * @property {string} [data[].protocol] - The communication protocol. Must be a non-empty string and one of the valid protocol types.
 * @property {string} [data[].itemTypeId] - The ID of the associated item type. Must be a non-empty string.
 * @property {boolean | undefined} [data[].isFirmwareControlled] - (Optional) Indicates whether firmware is controlled. Must be a boolean value (optional).
 * @property {string} [data[].messageStructure] - (Optional) The message structure of communication Policy.
 * @property {string} [data[].confMessageStructure] - (Optional) The confirmation message structure of communication Policy.
 * @property {string} [data[].defaultConfMessage] - (Optional) The default confirmation message structure of communication Policy.
 * @property {string} [data[].messageFormat] - (Optional) The message format of communication Policy.
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policies for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPoliciesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let documentStore: any[] = [];
			let communicationPolicies = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						let communicationPolicy = await srvcCommunicationPolicyReadById(e.id);
						if (!communicationPolicy) throw new Error("Could not find the specified CommunicationPolicy. Check your url parameters.");
						let updatedCommunicationPolicy = await handleCommunicationPolicyUpdate(communicationPolicy, e);
						documentStore.push({
							documentId: updatedCommunicationPolicy.id,
							newDocument: updatedCommunicationPolicy,
							oldDocument: communicationPolicy,
							requestedUpdate: e,
							documentName: "COMMUNICATIONPOLICY",
							accountId: req.account?.id,
						});
						return updatedCommunicationPolicy;
					})
				)
			).map((communicationPolicy) => {
				if (communicationPolicy.status === "rejected" && communicationPolicy.reason) {
					communicationPolicy.reason = { message: communicationPolicy.reason.message, stack: communicationPolicy.reason.stack };
				}
				return communicationPolicy;
			});
			await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Communication Policies and return Communication Policies in response.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/many
 *
 * @property {string[]} ids - Array of Communication Policy Ids to be deleted.
 *
 * @return {CommunicationPolicy[]} - Express Response array of objects includes Communication Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateCommunicationPoliciesDeleteMany())],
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
				let deletedCommPolicies = await srvcCommunicationPolicyDeleteMany({ where: { id: { in: req.body.data.ids } } });
				let vendorIds = [...new Set(deletedCommPolicies.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined))];
				if (req.organization && vendorIds.length !== 0 && deletedCommPolicies.length !== 0) {
					await srvcCommunicationPolicyUpdateOrganization(req.organization);
					await Promise.all(
						vendorIds.map(async (e) => {
							return await srvcCommunicationPolicyUpdateVendor(e);
						})
					);
				}
			}
			res.status(200).json({ data: communicationPolicies, message: "CommunicationPolicies Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name POST /api/communicationPolicy/create/many/:communicationPolicyId/messagingPolicy
 *
 * @property {object[]} data - The array of messaging policy input object.
 * @property {string} data[].topic - The topic name. Must be a non-empty string.
 * @property {number} data[].QOS - The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} data[].messageType - The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} data[].policyType - The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} data[].parameterIds - An array of parameter IDs.
 * @property {string} data[].payloadFormat - The payload format. Must be a string.
 * @property {string} data[].confPayloadFormat - The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [data[].commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [data[].retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [data[].messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [data[].correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [data[].frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [data[].isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy[]} - Express Response object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many/:communicationPolicyId/messagingPolicy",
	[authMiddleware, sanitizeAndValidate(validateMessagingPolicyCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			if (!req.communicationPolicy) {
				throw new Error("Invalid Communication Policy was sent!");
			}
			let messagingPolicies = await handleMessagingPolicyCreateMany(req.communicationPolicy, req.body.data);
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
 * This is a router which is used to perform a update operation on multiple Messaging Policies and return all Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name PATCH /api/communicationPolicy/update/many/:communicationPolicyId/messagingPolicy
 *
 * @property {object[]} data -  - The array of messaging policy input object.
 * @property {string} data[].id - The Id of messaging policy to be updated. Must be a non-empty string.
 * @property {string} [data[].topic] - (Optional) The topic name. Must be a non-empty string.
 * @property {number} [data[].QOS] - (Optional) The Quality of Service (QOS) level. Must be an integer in the range 0-3, and is required.
 * @property {("ON_OFF" | "SET_ADJUST" | "GETDATA" | "TOGGLE" | "CONTROL" | "CONNECTION" | "START_STOP" |
 *   "LOCK_UNLOCK" | "ARM_DISARM" | "EMERGENCY" | "PLAYBACK" | "QUERY" | "CALIBRATION" | "DIAGNOSTIC" |
 *   "UPDATE" | "STATUS" | "NOTIFICATION" | "CONFIGURATION" | "AUTHENTICATE" | "GROUPING" | "SCENE" | "GEOFENCING" | "SESSION")} [data[].messageType] - (Optional) The message type. Must be a non-empty string and one of the valid message types.
 * @property {("BOOT" | "SYNC" | "QUERY" | "EXECUTE")} [data[].policyType] - (Optional) The policy type. Must be a non-empty string and one of the valid policy types.
 * @property {string[]} [data[].parameterIds] - (Optional) An array of parameter IDs.
 * @property {string} [data[].payloadFormat] - (Optional) The payload format. Must be a string.
 * @property {string} [data[].confPayloadFormat] - (Optional) The confirmation payload format. Must be a string.
 * @property {("SUBSCRIBE" | "PUBLISH" | "POST" | "GET")} [data[].commandType] - (Optional) The command type. Must be a string and one of the valid command types.
 * @property {boolean} [data[].retain] - (Optional) Indicates whether the message should be retained.
 * @property {number} [data[].messageExpiry] - (Optional) The message expiry. Must be an integer.
 * @property {string} [data[].correlationData] - (Optional) The correlation data. Must be a string.
 * @property {number} [data[].frequency] - (Optional) The frequency. Must be an integer.
 * @property {boolean} [data[].isLoggedMessage] - (Optional) The frequency. Must be an integer.
 *
 * @return {MessagingPolicy[]} - Express Response array object includes Messaging policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many/:communicationPolicyId/messagingPolicy",
	[authMiddleware, sanitizeAndValidate(validateMessagingPoliciesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let documentStore: any[] = [];
			let messagingPolicies = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						if (req.communicationPolicy) {
							let messagingPolicy = await srvcMessagingPolicyReadById(e.id);
							if (!messagingPolicy) throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
							let updatedMessagingPolicy = await handleMessagingPolicyUpdate(e, req.communicationPolicy, e);
							documentStore.push({
								documentId: updatedMessagingPolicy.id,
								newDocument: updatedMessagingPolicy,
								oldDocument: messagingPolicy,
								requestedUpdate: e,
								documentName: "MESSAGINGPOLICY",
								accountId: req.account?.id,
							});
							return updatedMessagingPolicy;
						}
					})
				)
			).map((messagingPolicy) => {
				if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
					messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
				}
				return messagingPolicy;
			});
			await srvcRevisionCreateMany({ data: documentStore });
			// let messagingPolicies = await srvcMessagingPolicyUpdateMany({ where: {communicationPolicyId: req.communicationPolicy, ...req.body.where}, data: req.body.data });
			res.status(200).json({ data: messagingPolicies, message: "MessagingPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Messaging Policies and return Messaging Policies in response.
 *
 * :communicationPolicyId should be replaced with the Id of the Communication Policy.
 *
 * @function
 * @name DELETE /api/communicationPolicy/delete/many/:communicationPolicyId/messagingPolicy
 *
 * @property {string[]} ids - Array of Messaging Policy Ids to be deleted.
 *
 * @return {MessagingPolicy[]} - Express Response array of objects includes Messaging Policy for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many/:communicationPolicyId/messagingPolicy",
	[authMiddleware, sanitizeAndValidate(validateMessagingPoliciesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let messagingPolicies = await mongo.messagingPolicy.findMany({
				where: { id: { in: req.body.data.ids } },
			});
			let response: any[] = [];
			if (messagingPolicies && messagingPolicies.length > 0) {
				response = await Promise.allSettled(messagingPolicies.map(e => handleMessagingPolicyDelete(e)))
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
 * @param {Response} res - Express Response object for sending the server response.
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

router.param("sessionConfigId", async (req, res, next) => {
	try {
		let sessionConfig = await mongo.sessionConfig.findFirst({
			where: {
				id: req.params.sessionConfigId,
			},
		});
		if (!sessionConfig) throw new Error("Could not find the specified sessionConfig. Check your url parameters.");
		else {
			req.sessionConfig = sessionConfig;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified sessionConfig. Check your url parameters." });
	}
});

export default router;
