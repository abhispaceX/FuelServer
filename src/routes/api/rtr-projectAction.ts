/**
 * This file contains routes related to Action API router
 */

import express, { NextFunction, Request, Response } from "express";
import { handleActionRouting, handleMultipleActionRouting } from "../../core/controllers/api/action";
import {
	srvcActionDelete,
	srvcActionDeleteMany,
	srvcActionReadById,
	srvcActionReadMany,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionUpdate,
	srvcDeviceReadById,
	srvcMongoActionTemplateReadFirst,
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

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { validateActionTemplateTrigger, validateDeviceTrigger } from "@/middleware/route-validations/rvs-actionTemplate";
import { handleActionTemplateTrigger } from "@/core/controllers/api/ctrl-actionTemplate";
import { ObjectId } from "mongodb";
import { validateSceneTrigger } from "@/middleware/route-validations/rvs-scene";
import { handleSceneTrigger } from "@/core/controllers/api/ctrl-scene";

const router = express.Router({ mergeParams: true });

router.post(
	"/action/:projectId/create/one",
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
	"/action/:projectId/create/many",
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
	"/actionTemplate/:projectId/trigger/one/:deviceId/:actionTemplateId",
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
	"/actionTemplate/:projectId/trigger/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await srvcMongoActionTemplateReadFirst({
				filter: {
					itemId: new ObjectId(req.device.Item.id),
					utterences: {
						$in: [req.body.utterence], // Check if the 'utterences' array contains the given utterence
					},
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
	"/scene/:projectId/trigger/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.scene) throw new ServerError("Could not find Scene. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let scene = await handleSceneTrigger(req.scene, req.cluster, req.accessContext);
			serverLogger.info("Scene has been triggered with scene id: " + req.scene?.id);
			res.status(200).json({ data: scene, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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
