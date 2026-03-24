/**
 * This file contains routes related to Action API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleActionRouting, handleMultipleActionRouting } from "../../core/controllers/api/action";
import {
	srvcAccountSessionReadMany,
	srvcActionDelete,
	srvcActionDeleteMany,
	srvcActionReadById,
	srvcActionReadMany,
	srvcActionTemplateParameterReadById,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionTemplateReadFirst,
	srvcActionUpdate,
	srvcClusterReadFirst,
	srvcDeviceReadById,
	srvcProjectReadById,
	srvcSceneReadById,
	srvcSceneReadByIdType,
} from "../../core/services";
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

import { handleAuthRouting } from "@/core/middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { validateActionTemplateTrigger, validateDeviceTrigger } from "@/middleware/route-validations/rvs-actionTemplate";
import { handleActionTemplateTrigger, handleActionTemplateBlueprint, handleDeviceBluetoothBlueprints } from "@/core/controllers/api/ctrl-actionTemplate";
import { handleSceneTrigger } from "@/core/controllers/api/ctrl-scene";
import { validateSceneTrigger } from "@/middleware/route-validations/rvs-scene";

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
router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateActionCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let action: any = await handleActionRouting(req.body, "ACTION", req.cluster, req.accessContext);
			res.status(200).json({ data: action[0].value, message: "Action Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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
	[handleAuthRouting, cacheRoute(), sanitizeAndValidate(validateActionRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info(`Action Successfully Retrieved: ${req?.action?.id}`, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: req?.action?.id,
				operation: "READ",
				documentType: "ACTION",
				ref: {
					id: req?.action?.id,
					isAutomated: req?.action?.isAutomated,
					isUserGenerated: req?.action?.isUserGenerated,
					actionType: req?.action?.actionType,
					accountId: req?.action?.accountId,
					applicationId: req?.action?.applicationId,
					applicationUserId: req?.action?.applicationUserId,
					callerType: req?.action?.callerType,
					deviceIds: req?.action?.Devices.map((e) => e.id),
				},
				context: { devices: req?.action?.Devices },
			});
			res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateActionUpdate())],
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
			serverLogger.info(`Action Successfully Updated: ${action?.id}`, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: action?.id,
				operation: "UPDATE",
				documentType: "ACTION",
				ref: {
					id: action?.id,
					isAutomated: action?.isAutomated,
					isUserGenerated: action?.isUserGenerated,
					actionType: action?.actionType,
					accountId: req?.action?.accountId,
					applicationId: req?.action?.applicationId,
					applicationUserId: req?.action?.applicationUserId,
					callerType: req?.action?.callerType,
					deviceIds: req?.action?.Devices.map((e) => e.id),
				},
				context: { devices: action?.Devices },
			});
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateActionDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let action = await srvcActionDelete({ where: { id: req.action?.id } });
			serverLogger.info(`Action Successfully Deleted: ${action?.id}`, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: action?.id,
				operation: "DELETE",
				documentType: "ACTION",
				ref: {
					id: action?.id,
					isAutomated: action?.isAutomated,
					isUserGenerated: action?.isUserGenerated,
					actionType: action?.actionType,
					accountId: req?.action?.accountId,
					applicationId: req?.action?.applicationId,
					applicationUserId: req?.action?.applicationUserId,
					callerType: req?.action?.callerType,
					deviceIds: req?.action?.Devices.map((e) => e.id),
				},
				context: { devices: action?.Devices },
			});
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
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
 * @property {string} [data[].actionType] - (Optional) The action type. Must be one of the valid action types.
 * @property {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn[]} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateActionsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext && !req.account) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let actions = await handleMultipleActionRouting(req.body.data, req.cluster, req.accessContext);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, cacheRoute(), sanitizeAndValidate(validateActionsReadMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let cluster = await srvcClusterReadFirst({
				where: {
					id: req.cluster?.id,
				},
				include: {
					Accounts: {
						select: { id: true },
					},
				},
			});
			let accountIds = cluster?.Accounts?.map((e) => e.id) || [];
			let actions = await srvcActionReadMany({
				where: { ...req.body.where, accountId: { in: accountIds } },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions), 90);
			serverLogger.info(`Actions Successfully Retrieved`, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				operation: "READMANY",
				documentType: "ACTION",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, accountId: { in: accountIds } },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateActionsUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actions = await Promise.allSettled(
				req.body.data.map(async (e: any) => {
					try {
						let action = await srvcActionReadById(e.id);
						if (action?.metadata && e?.metadata?.action === "APPEND") {
							e.metadata = { ...(action.metadata as Record<string, any>), ...e.metadata.data };
						} else {
							e.metadata = e?.metadata?.data;
						}
						let updatedAction = await srvcActionUpdate({
							where: { id: action?.id },
							data: {
								status: e.status,
								isAutomated: e.isAutomated,
								isUserGenerated: e.isUserGenerated,
								isValid: e.isValid,
								metadata: e.metadata,
							},
						});
						serverLogger.info(`Action Successfully Updated: ${updatedAction?.id}`, {
							indexPrefix: req?.cluster?.id || "SYSTEM",
							documentId: updatedAction?.id,
							operation: "UPDATE",
							documentType: "ACTION",
							ref: {
								id: updatedAction?.id,
								isAutomated: updatedAction?.isAutomated,
								isUserGenerated: updatedAction?.isUserGenerated,
								actionType: updatedAction?.actionType,
								accountId: req?.action?.accountId,
								applicationId: req?.action?.applicationId,
								applicationUserId: req?.action?.applicationUserId,
								callerType: req?.action?.callerType,
								deviceIds: req?.action?.Devices.map((e) => e.id),
							},
							context: { devices: action?.Devices },
						});
					} catch (err) {
						handleError({ err, shouldLog: true, shouldThrow: true });
					}
				})
			);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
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
	[handleAuthRouting, sanitizeAndValidate(validateActionsDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let action = await srvcActionDeleteMany({ where: { id: { in: req.body.data.ids } } });
			serverLogger.info(`Actions Successfully Deleted`, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentIds: req.body.data.ids,
				operation: "DELETEMANY",
				documentType: "ACTION",
			});
			res.status(200).json({ data: action, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/actionTemplate/activate/:deviceId/:actionTemplateId",
	[handleAuthRouting, sanitizeAndValidate(validateActionTemplateTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.actionTemplate)
				throw new ServerError("Could not find ActionTemplate. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await handleActionTemplateTrigger(
				req.body,
				req.actionTemplate,
				req.device,
				"ACTION",
				req.cluster,
				req.accessContext
			);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/actionTemplate/activate/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await srvcActionTemplateReadFirst({
				where: {
					itemId: req.device.Item.id,
					utterances: {
						has: req.body.utterance,
					},
				},
				include: {
					MessagingPolicy: true,
					ActionTemplateParameters: true,
				},
			});
			let triggerActionTemplate = await handleActionTemplateTrigger(
				req.body,
				actionTemplate,
				req.device,
				"ACTION",
				req.cluster,
				req.accessContext
			);
			res.status(200).json({ data: triggerActionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateActionCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let action: any = await handleActionRouting(req.body, "ACTION", req.cluster, req.accessContext);
			res.status(200).json({ data: action[0].value, message: "Action Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/space/:spaceId/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateActionCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let action: any = await handleActionRouting(req.body, "ACTION", req.cluster, req.accessContext);
			res.status(200).json({ data: action[0].value, message: "Action Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/space/:spaceId/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateActionCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Create operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let action: any = await handleActionRouting(req.body, "ACTION", req.cluster, req.accessContext);
			res.status(200).json({ data: action[0].value, message: "Action Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateActionsCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.accessContext && !req.account) {
				//! Change this error message later!
				throw new ServerError("No authentication was sent!", ErrorCodes.AUTHENTICATION_FAILED);
			}
			let actions = await handleMultipleActionRouting(req.body.data, req.cluster, req.accessContext);
			res.status(200).json({ data: actions, message: "Actions Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/actionTemplate/activate/:deviceId/:actionTemplateId",
	[handleAuthRouting, sanitizeAndValidate(validateActionTemplateTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.actionTemplate)
				throw new ServerError("Could not find ActionTemplate. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await handleActionTemplateTrigger(
				req.body,
				req.actionTemplate,
				req.device,
				"ACTION",
				req.cluster,
				req.accessContext
			);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.get(
	"/project/:projectId/actionTemplate/blueprint/:deviceId/:actionTemplateId",
	[handleAuthRouting],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.actionTemplate)
				throw new ServerError("Could not find ActionTemplate. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);

			let blueprint = await handleActionTemplateBlueprint(
				req.actionTemplate,
				req.device
			);
			res.status(200).json({ data: blueprint, message: "ActionTemplate Blueprint Generated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.get(
	"/project/:projectId/actionTemplate/bluetooth-blueprints/:deviceId",
	// [handleAuthRouting],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);

			let blueprints = await handleDeviceBluetoothBlueprints(req.device);
			res.status(200).json({ data: blueprints, message: "ActionTemplate Bluetooth Blueprints Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/actionTemplate/activate/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await srvcActionTemplateReadFirst({
				where: {
					itemId: req.device.Item.id,
					utterances: {
						has: req.body.utterance, // Check if the 'utterances' array contains the given utterance
					},
				},
				include: {
					ActionTemplateParameters: true,
				},
			});
			let triggerActionTemplate = await handleActionTemplateTrigger(
				req.body,
				actionTemplate,
				req.device,
				"ACTION",
				req.cluster,
				req.accessContext
			);
			res.status(200).json({ data: triggerActionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/scene/activate/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.scene) throw new ServerError("Could not find Scene. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let scene = await handleSceneTrigger(req.scene, req.cluster, req.accessContext);
			serverLogger.info("Scene has been triggered with scene id: " + req.scene?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				operation: "ACTION",
				documentId: req.scene?.id,
				documentType: "SCENE",
				ref: {
					id: req.scene?.id,
					sceneId: req.scene?.id,
					spaceId: req.scene?.spaceId,
				},
			});
			res.status(200).json({ data: scene, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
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
		if (!action) throw new ServerError("Could not find the specified Action. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.action = action;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("actionTemplateId", async (req, res, next) => {
	try {
		let actionTemplate: srvcActionTemplateReadByIdType = await srvcActionTemplateReadById(req.params.actionTemplateId);
		if (!actionTemplate)
			throw new ServerError("Could not find the specified ActionTemplate. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.actionTemplate = actionTemplate;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("actionTemplateParameterId", async (req, res, next) => {
	try {
		let actionTemplateParameter = await srvcActionTemplateParameterReadById(req.params.actionTemplateParameterId);
		if (!actionTemplateParameter)
			throw new ServerError("Could not find the specified MessagingPolicy. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.actionTemplateParameter = actionTemplateParameter;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("deviceId", async (req, res, next) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new ServerError("Could not find the specified Device. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("projectId", async (req, res, next) => {
	try {
		let project = await srvcProjectReadById(req.params.projectId);
		if (!project) throw new ServerError("Could not find the specified Project. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.project = project;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("sceneId", async (req, res, next) => {
	try {
		const scene: srvcSceneReadByIdType = await srvcSceneReadById(req.params.sceneId);
		if (!scene) throw new ServerError("Could not find the specified Scene. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.scene = scene;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
