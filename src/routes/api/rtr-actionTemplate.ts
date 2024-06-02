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
import { srvcDeviceReadById, srvcRevisionCreate, srvcRevisionCreateMany } from "../../data/services";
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
	validateDeviceTrigger,
} from "../../middleware/route-validations/rvs-actionTemplate";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { srvcActionTemplateParameterReadManyById } from "../../data/services/srvc-actionTemplateParameter";
import {
	srvcActionTemplateCreateType,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionTemplateReadFirst,
	srvcActionTemplateReadMany,
	srvcActionTemplateReadManyById,
} from "../../data/services/srvc-actionTemplate";
import {
	srvcActionTemplateParameterDelete,
	srvcActionTemplateParameterReadById,
	srvcActionTemplateParameterReadMany,
} from "../../data/services/srvc-actionTemplateParameter";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * This file contains routes related to ActionTemplate API router
 */

const router = express.Router({ mergeParams: true });

router.post(
	"/create/one",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let actionTemplate = await handleActionTemplateCreate(req.body);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.get(
	"/read/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info(`ActionTemplate Successfully Retrieved: ${req?.actionTemplate?.id}`, {
				documentId: req?.actionTemplate?.id,
				documentName: req?.actionTemplate?.name,
				documentType: "ACTION_TEMPLATE",
				operation: "READ",
				ref: {
					itemId: req?.actionTemplate?.itemId,
					messagingPolicyId: req?.actionTemplate?.messagingPolicyId,
					actionTemplateType: req?.actionTemplate?.actionTemplateType,
				},
			});
			res.status(200).json({ data: req.actionTemplate, message: "ActionTemplate Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.patch(
	"/update/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionTemplate) throw new ServerError("Invalid ActionTemplate Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let resp = await handleActionTemplateUpdate({ actionTemplate: req.actionTemplate, data: req.body });
			await srvcRevisionCreate({
				data: {
					documentId: resp.updatedActionTemplate.id,
					newDocument: resp.updatedActionTemplate,
					oldDocument: req.actionTemplate,
					requestedUpdate: req.body,
					documentName: "ACTIONTEMPLATE",
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: resp, message: "ActionTemplate Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.delete(
	"/delete/one/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			if (!req.actionTemplate) throw new ServerError("Invalid Action Template was sent!", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			let actionTemplate = await handleActionTemplateDelete(req.actionTemplate);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/trigger/one/:deviceId/:actionTemplateId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.actionTemplate)
				throw new ServerError("Could not find ActionTemplate. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await handleActionTemplateTrigger(req.body, req.actionTemplate, req.device, req.auth);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/trigger/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.device) throw new ServerError("Could not find Device. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplate = await srvcActionTemplateReadFirst({
				where: {
					itemId: req.device.Item.id,
					utterences: {
						has: req.body.utterence,
					},
				},
				include: {
					MessagingPolicy: true,
					ActionTemplateParameters: true,
				},
			});
			let triggerActionTemplate = await handleActionTemplateTrigger(req.body, actionTemplate, req.device, req.auth);
			res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.organization) throw new ServerError("Could not find Organization. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleActionTemplateCreateMany(req.body.data);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						actionTemplate: srvcActionTemplateCreateType;
				  }>[]
				| undefined;
			if (!response) throw (new ServerError("No ActionTemplates were created, something went wrong."), ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "ActionTemplates Created Successfully" });
		} catch (err) {
			next(err);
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
			serverLogger.info(`ActionTemplates Successfully Retrieved`, {
				documentType: "ACTION_TEMPLATE",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.patch(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			let updatedActionTemplates = await handleActionTemplateUpdateMany({ data: req.body.data });
			res.status(200).json({ data: updatedActionTemplates.actionTemplates, message: "ActionTemplates Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.delete(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateActionTemplatesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplates = await srvcActionTemplateReadManyById(req.body.data.ids);
			if (actionTemplates && actionTemplates.length > 0) {
				actionTemplates.forEach(async (e) => {
					await handleActionTemplateDelete(e);
				});
			}
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Deleted Successfully" });
		} catch (err) {
			next(err);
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
				throw new ServerError(
					"Could not find the specified ActionTemplate. Check your url parameters.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
		} catch (err) {
			next(err);
		}
	}
);

router.get(
	"/read/one/:actionTemplateId/:actionTemplateParameterId",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParameterRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info(`ActionTemplateParameter Successfully Retrieved: ${req?.actionTemplateParameter?.id}`, {
				documentId: req?.actionTemplateParameter?.id,
				documentName: req?.actionTemplateParameter?.name,
				documentType: "ACTION_TEMPLATE_PARAMETER",
				operation: "READ",
				ref: {
					actionTemplateId: req?.actionTemplateParameter?.actionTemplateId,
					parameterId: req?.actionTemplateParameter?.parameterId,
					type: req?.actionTemplateParameter?.type,
					value: JSON.stringify(req?.actionTemplateParameter?.value),
				},
			});
			res.status(200).json({
				data: { actionTemplateParameter: req.actionTemplateParameter },
				message: "MessagingPolicy Retrieved Successfully",
				cache: true,
			});
		} catch (err) {
			next(err);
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
				await srvcRevisionCreate({
					data: {
						documentId: actionTemplateParameter.id,
						newDocument: actionTemplateParameter,
						oldDocument: req.actionTemplateParameter,
						requestedUpdate: req.body,
						documentName: "ACTIONTEMPLATE",
						accountId: req.account?.id,
					},
				});
				res.status(200).json({
					data: { actionTemplate: req.actionTemplate, actionTemplateParameter },
					message: "MessagingPolicy Updated Successfully",
					cache: true,
				});
			}
		} catch (err) {
			next(err);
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
			serverLogger.info(`ActionTemplateParameter Successfully Deleted: ${req?.actionTemplateParameter?.id}`, {
				documentId: req?.actionTemplateParameter?.id,
				documentName: req?.actionTemplateParameter?.name,
				documentType: "ACTION_TEMPLATE_PARAMETER",
				operation: "DELETE",
				ref: {
					actionTemplateId: req?.actionTemplateParameter?.actionTemplateId,
					parameterId: req?.actionTemplateParameter?.parameterId,
					type: req?.actionTemplateParameter?.type,
					value: JSON.stringify(req?.actionTemplateParameter?.value),
				},
			});
			res.status(200).json({ data: actionTemplateParameter, message: "ActionTemplateParameter Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/create/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.actionTemplate) {
				throw new ServerError("Invalid Communication Policy was sent!", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			}
			let actionTemplateParameters = await handleActionTemplateParameterCreateMany(req.actionTemplate, req.body.data);
			res.status(200).json({
				data: { actionTemplateParameters },
				message: "MessagingPolicy Created Successfully",
			});
		} catch (err) {
			next(err);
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
						try {
							if (req.actionTemplate) {
								let actionTemplateParameter = await srvcActionTemplateParameterReadById(e.id);
								if (!actionTemplateParameter)
									throw new ServerError(
										"Could not find the specified actionTemplateParameter. Check your url parameters.",
										ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
									);
								let updatedMessagingPolicy = await handleActionTemplateParameterUpdate(actionTemplateParameter, e);
								documentStore.push({
									documentId: updatedMessagingPolicy.id,
									newDocument: updatedMessagingPolicy,
									oldDocument: actionTemplateParameter,
									requestedUpdate: e,
									documentName: "MESSAGINGPOLICY",
									accountId: req.account?.id,
								});
								return updatedMessagingPolicy;
							}
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				)
			).map((actionTemplateParameter) => {
				if (actionTemplateParameter.status === "rejected" && actionTemplateParameter.reason) {
					actionTemplateParameter.reason = { message: actionTemplateParameter.reason.message, stack: actionTemplateParameter.reason.stack };
				}
				return actionTemplateParameter;
			});
			if (documentStore && documentStore.length > 0) await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/read/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.actionTemplate)
				throw new ServerError("Could not find the specified actionTemplate. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let actionTemplates = await srvcActionTemplateParameterReadMany({
				where: { ...req.body.where, actionTemplateId: req.actionTemplate?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			serverLogger.info(`ActionTemplateParameters Successfully Retrieved`, {
				documentType: "ACTION_TEMPLATE_PARAMETER",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, actionTemplateId: req.actionTemplate?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionTemplates), 90);
			res.status(200).json({ data: actionTemplates, message: "ActionTemplates Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.delete(
	"/delete/many/:actionTemplateId/actionTemplateParameter",
	[authMiddleware, sanitizeAndValidate(validateActionTemplateParametersDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let actionTemplateParameters = await srvcActionTemplateParameterReadManyById(req.body.data.ids);
			let response: any[] = [];
			if (actionTemplateParameters && actionTemplateParameters.length > 0) {
				response = await Promise.allSettled(
					actionTemplateParameters.map((e) => {
						try {
							if (e) {
								srvcActionTemplateParameterDelete({
									where: {
										id: e.id,
									},
								});
								serverLogger.info(`ActionTemplateParameter Successfully Deleted: ${req?.actionTemplateParameter?.id}`, {
									documentId: req?.actionTemplateParameter?.id,
									documentName: req?.actionTemplateParameter?.name,
									documentType: "ACTION_TEMPLATE_PARAMETER",
									operation: "DELETE",
									ref: {
										actionTemplateId: req?.actionTemplateParameter?.actionTemplateId,
										parameterId: req?.actionTemplateParameter?.parameterId,
										type: req?.actionTemplateParameter?.type,
										value: JSON.stringify(req?.actionTemplateParameter?.value),
									},
								});
							}
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				);
			}
			res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Deleted Successfully" });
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

export default router;
