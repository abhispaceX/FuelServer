import express, { NextFunction, Request, Response } from "express";
import {
	handleActionTemplateCreate,
	handleActionTemplateCreateMany,
	handleActionTemplateDelete,
	handleActionTemplateParameterCreate,
	handleActionTemplateParameterCreateMany,
	handleActionTemplateParameterUpdate,
	handleActionTemplateTrigger,
	handleActionTemplateUpdate,
	handleActionTemplateUpdateMany,
} from "../../controllers/api/ctrl-actionTemplate";
import {
	srvcDeviceReadById,
	srvcItemUpdateOrganization,
	srvcItemUpdateVendor,
	srvcOrganizationUpdate,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcVendorUpdate,
} from "../../data/services";
import {
	validateActionTemplateCreate,
	validateActionTemplateDelete,
	validateActionTemplateParameterCreate,
	validateActionTemplateParameterDelete,
	validateActionTemplateParameterRead,
	validateActionTemplateParameterUpdate,
	validateActionTemplateParametersCreateMany,
	validateActionTemplateParametersDeleteMany,
	validateActionTemplateParametersReadMany,
	validateActionTemplateParametersUpdateMany,
	validateActionTemplateRead,
	validateActionTemplateTrigger,
	validateActionTemplateUpdate,
	validateActionTemplatesCreateMany,
	validateActionTemplatesDeleteMany,
	validateActionTemplatesReadMany,
	validateActionTemplatesUpdateMany,
} from "../../middleware/route-validations/rvs-actionTemplate";

import { Iot } from "aws-sdk";
import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";
import {
	srvcActionTemplateCreateType,
	srvcActionTemplateDelete,
	srvcActionTemplateDeleteMany,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionTemplateReadMany,
} from "../../data/services/srvc-actionTemplate";
import {
	srvcActionTemplateParameterDelete,
	srvcActionTemplateParameterReadById,
	srvcActionTemplateParameterReadMany,
} from "../../data/services/srvc-actionTemplateParameter";

/**
 * This file contains routes related to ActionTemplate API router
 */

const router = express.Router({ mergeParams: true });

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let actionTemplate = await handleActionTemplateCreate(req.body);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.get(
	"/read/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.actionTemplate, message: "ActionTemplate Type Policy Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/update/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionTemplate) throw new Error("Invalid ActionTemplate Id");
			let resp = await handleActionTemplateUpdate({ actionTemplate: req.actionTemplate, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: resp.updatedActionTemplate.id,
					newDocument: resp.updatedActionTemplate,
					oldDocument: req.actionTemplate,
					requestedUpdate: req.body,
					documentName: "GATEWAY",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: resp, message: "ActionTemplate Type Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.delete(
	"/delete/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let _actionTemplate = await mongo.actionTemplate.findFirstOrThrow({
				where: { id: req.actionTemplate!.id },
			});
			let actionTemplate = await handleActionTemplateDelete(_actionTemplate);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Type Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/trigger/one/:deviceId/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			if (!req.device) throw new Error("Could not find Device. Invalid Read operation");
			if (!req.actionTemplate) throw new Error("Could not find ActionTemplate. Invalid Read operation");
			let actionTemplate = await handleActionTemplateTrigger(req.body, req.actionTemplate, req.device, req.auth);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			if (!req.organization) throw new Error("Could not find Organization. Invalid Read operation");
			let resp = await handleActionTemplateCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						actionTemplate: srvcActionTemplateCreateType;
				  }>[]
				| undefined;
			if (!response)
				throw {
					status: 400,
					err: new Error("No ActionTemplates were created, something went wrong."),
					data: resp,
				};
			res.status(200).json({ data: resp, message: "ActionTemplates Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplates = await srvcActionTemplateReadMany({
				where: { ...req.body.where },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionTemplates), 90);
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			let updatedActionTemplates = await handleActionTemplateUpdateMany({ data: req.body.data });
			res.status(200).json({ data: updatedActionTemplates.actionTemplates, message: "ActionTemplates Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplates = await mongo.actionTemplate.findMany({
				where: { id: { in: req.body.data.ids } },
			});
			if (actionTemplates && actionTemplates.length > 0) {
				actionTemplates.forEach(async (e) => {
					await handleActionTemplateDelete(e);
				});
			}
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/create/one/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParameterCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplateParameter;
			if (req.actionTemplate) {
				actionTemplateParameter = await handleActionTemplateParameterCreate(req.actionTemplate, req.body);
				res.status(200).json({
					data: { actionTemplate: req.actionTemplate, actionTemplateParameter },
					message: "Action Template Parameter Created Successfully",
				});
			} else {
				throw new Error("Could not find the specified ActionTemplate. Check your url parameters.");
			}
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.get(
	"/read/one/:actionTemplateId/:actionTemplateParameterId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParameterRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({
				data: { actionTemplateParameter: req.actionTemplateParameter },
				message: "MessagingPolicy Retrieved Successfully",
				cache: true,
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/update/one/:actionTemplateId/:actionTemplateParameterId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParameterUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.actionTemplate && req.actionTemplateParameter) {
				let actionTemplateParameter = await handleActionTemplateParameterUpdate(req.actionTemplateParameter!, req.body);
				//! add ACTIONTEMPLATE and ACTIONTEMPLATEPARAMETER in revision model
				// await srvcRevisionCreate({
				// 	data: {
				// 		documentId: actionTemplateParameter.id,
				// 		newDocument: actionTemplateParameter,
				// 		oldDocument: req.actionTemplateParameter,
				// 		requestedUpdate: req.body,
				// 		documentName: "MESSAGINGPOLICY",
				// 		accountId: req.account?.id,
				// 	},
				// });
				res.status(200).json({
					data: { actionTemplate: req.actionTemplate, actionTemplateParameter },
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

router.delete(
	"/delete/one/:actionTemplateId/:actionTemplateParameterId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParameterDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplateParameter = await srvcActionTemplateParameterDelete({
				where: {
					id: req.actionTemplateParameter!.id,
				},
			});
			res.status(200).json({ data: actionTemplateParameter, message: "ActionTemplateParameter Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/create/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			// if (req.body.data.length > 20) {
			// 	throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			// }
			if (!req.actionTemplate) {
				throw new Error("Invalid Communication Policy was sent!");
			}
			let actionTemplateParameters = await handleActionTemplateParameterCreateMany(req.actionTemplate, req.body.data);
			res.status(200).json({
				data: { actionTemplateParameters },
				message: "MessagingPolicy Created Successfully",
			});
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/update/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let documentStore: any[] = [];
			let actionTemplateParameters = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						if (req.actionTemplate) {
							let actionTemplateParameter = await srvcActionTemplateParameterReadById(e.id);
							if (!actionTemplateParameter)
								throw new Error("Could not find the specified actionTemplateParameter. Check your url parameters.");
							let updatedMessagingPolicy = await handleActionTemplateParameterUpdate(actionTemplateParameter, e);
							// documentStore.push({
							// 	documentId: updatedMessagingPolicy.id,
							// 	newDocument: updatedMessagingPolicy,
							// 	oldDocument: actionTemplateParameter,
							// 	requestedUpdate: e,
							// 	documentName: "MESSAGINGPOLICY",
							// 	accountId: req.account?.id,
							// });
							return updatedMessagingPolicy;
						}
					})
				)
			).map((actionTemplateParameter) => {
				if (actionTemplateParameter.status === "rejected" && actionTemplateParameter.reason) {
					actionTemplateParameter.reason = { message: actionTemplateParameter.reason.message, stack: actionTemplateParameter.reason.stack };
				}
				return actionTemplateParameter;
			});
			// await srvcRevisionCreateMany({ data: documentStore });
			// let actionTemplateParameters = await srvcMessagingPolicyUpdateMany({ where: {actionTemplateId: req.actionTemplate, ...req.body.where}, data: req.body.data });
			res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.post(
	"/read/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionTemplate) throw new Error("Could not find the specified actionTemplate. Check your url parameters.");
			let actionTemplates = await srvcActionTemplateParameterReadMany({
				where: { ...req.body.where, actionTemplateId: req.actionTemplate?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionTemplates), 90);
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.delete(
	"/delete/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplateParameters = await mongo.actionTemplateParameter.findMany({
				where: { id: { in: req.body.data.ids } },
			});
			let response: any[] = [];
			if (actionTemplateParameters && actionTemplateParameters.length > 0) {
				response = await Promise.allSettled(
					actionTemplateParameters.map((e) =>
						srvcActionTemplateParameterDelete({
							where: {
								id: e.id,
							},
						})
					)
				);
			}
			res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.param("actionTemplateId", async (req, res, next) => {
	try {
		let actionTemplate: srvcActionTemplateReadByIdType = await srvcActionTemplateReadById(req.params.actionTemplateId);
		if (!actionTemplate) throw new Error("Could not find the specified ActionTemplate. Check your url parameters.");
		else {
			req.actionTemplate = actionTemplate;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified ActionTemplate. Check your url parameters." });
	}
});

router.param("actionTemplateParameterId", async (req, res, next) => {
	try {
		let actionTemplateParameter = await srvcActionTemplateParameterReadById(req.params.actionTemplateParameterId);
		if (!actionTemplateParameter) throw new Error("Could not find the specified MessagingPolicy. Check your url parameters.");
		else {
			req.actionTemplateParameter = actionTemplateParameter;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified MessagingPolicy. Check your url parameters." });
	}
});

router.param("deviceId", async (req, res, next) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified MessagingPolicy. Check your url parameters." });
	}
});

export default router;
