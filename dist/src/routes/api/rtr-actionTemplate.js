"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_actionTemplate_1 = require("../../controllers/api/ctrl-actionTemplate");
const services_1 = require("../../data/services");
const rvs_actionTemplate_1 = require("../../middleware/route-validations/rvs-actionTemplate");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const route_validations_1 = require("../../middleware/route-validations");
const srvc_actionTemplateParameter_1 = require("../../data/services/srvc-actionTemplateParameter");
const srvc_actionTemplate_1 = require("../../data/services/srvc-actionTemplate");
const srvc_actionTemplateParameter_2 = require("../../data/services/srvc-actionTemplateParameter");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * This file contains routes related to ActionTemplate API router
 */
const router = express_1.default.Router({ mergeParams: true });
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let actionTemplate = await (0, ctrl_actionTemplate_1.handleActionTemplateCreate)(req.body);
        res.status(200).json({ data: actionTemplate, message: "ActionTemplate Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.get("/read/one/:actionTemplateId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info(`ActionTemplate Successfully Retrieved: ${req?.actionTemplate?.id}`, {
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
    }
    catch (err) {
        next(err);
    }
});
router.patch("/update/one/:actionTemplateId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateUpdate)())], async (req, res, next) => {
    try {
        if (!req.actionTemplate)
            throw new errorHandler_1.ServerError("Invalid ActionTemplate Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let resp = await (0, ctrl_actionTemplate_1.handleActionTemplateUpdate)({ actionTemplate: req.actionTemplate, data: req.body });
        await (0, services_1.srvcRevisionCreate)({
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
    }
    catch (err) {
        next(err);
    }
});
router.delete("/delete/one/:actionTemplateId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateDelete)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        if (!req.actionTemplate)
            throw new errorHandler_1.ServerError("Invalid Action Template was sent!", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        let actionTemplate = await (0, ctrl_actionTemplate_1.handleActionTemplateDelete)(req.actionTemplate);
        res.status(200).json({ data: actionTemplate, message: "ActionTemplate Type Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/trigger/one/:deviceId/:actionTemplateId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateTrigger)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (!req.device)
            throw new errorHandler_1.ServerError("Could not find Device. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (!req.actionTemplate)
            throw new errorHandler_1.ServerError("Could not find ActionTemplate. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let actionTemplate = await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)(req.body, req.actionTemplate, req.device, req.auth);
        res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/trigger/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateDeviceTrigger)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (!req.device)
            throw new errorHandler_1.ServerError("Could not find Device. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let actionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateReadFirst)({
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
        let triggerActionTemplate = await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)(req.body, actionTemplate, req.device, req.auth);
        res.status(200).json({ data: actionTemplate, message: "ActionTemplate Triggered Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplatesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_actionTemplate_1.handleActionTemplateCreateMany)(req.body.data);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw (new errorHandler_1.ServerError("No ActionTemplates were created, something went wrong."), errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        res.status(200).json({ data: resp, message: "ActionTemplates Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplatesReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let actionTemplates = await (0, srvc_actionTemplate_1.srvcActionTemplateReadMany)({
            where: { ...req.body.where },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actionTemplates), 90);
        serverLogger_1.serverLogger.info(`ActionTemplates Successfully Retrieved`, {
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
    }
    catch (err) {
        next(err);
    }
});
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplatesUpdateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let updatedActionTemplates = await (0, ctrl_actionTemplate_1.handleActionTemplateUpdateMany)({ data: req.body.data });
        res.status(200).json({ data: updatedActionTemplates.actionTemplates, message: "ActionTemplates Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplatesDeleteMany)())], async (req, res, next) => {
    try {
        let actionTemplates = await (0, srvc_actionTemplate_1.srvcActionTemplateReadManyById)(req.body.data.ids);
        if (actionTemplates && actionTemplates.length > 0) {
            actionTemplates.forEach(async (e) => {
                await (0, ctrl_actionTemplate_1.handleActionTemplateDelete)(e);
            });
        }
        res.status(200).json({ data: actionTemplates, message: "ActionTemplates Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/create/one/:actionTemplateId/actionTemplateParameter", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParameterCreate)())], async (req, res, next) => {
    try {
        let actionTemplateParameter;
        if (req.actionTemplate) {
            actionTemplateParameter = await (0, ctrl_actionTemplate_1.handleActionTemplateParameterCreate)(req.actionTemplate, req.body);
            res.status(200).json({
                data: { actionTemplate: req.actionTemplate, actionTemplateParameter },
                message: "Action Template Parameter Created Successfully",
            });
        }
        else {
            throw new errorHandler_1.ServerError("Could not find the specified ActionTemplate. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
    }
    catch (err) {
        next(err);
    }
});
router.get("/read/one/:actionTemplateId/:actionTemplateParameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParameterRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Retrieved: ${req?.actionTemplateParameter?.id}`, {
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
    }
    catch (err) {
        next(err);
    }
});
router.patch("/update/one/:actionTemplateId/:actionTemplateParameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParameterUpdate)())], async (req, res, next) => {
    try {
        if (req.actionTemplate && req.actionTemplateParameter) {
            let actionTemplateParameter = await (0, ctrl_actionTemplate_1.handleActionTemplateParameterUpdate)(req.actionTemplateParameter, req.body);
            await (0, services_1.srvcRevisionCreate)({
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
    }
    catch (err) {
        next(err);
    }
});
router.delete("/delete/one/:actionTemplateId/:actionTemplateParameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParameterDelete)())], async (req, res, next) => {
    try {
        let actionTemplateParameter = await (0, srvc_actionTemplateParameter_2.srvcActionTemplateParameterDelete)({
            where: {
                id: req.actionTemplateParameter.id,
            },
        });
        serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Deleted: ${req?.actionTemplateParameter?.id}`, {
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
    }
    catch (err) {
        next(err);
    }
});
router.post("/create/many/:actionTemplateId/actionTemplateParameter", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParametersCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.actionTemplate) {
            throw new errorHandler_1.ServerError("Invalid Communication Policy was sent!", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        let actionTemplateParameters = await (0, ctrl_actionTemplate_1.handleActionTemplateParameterCreateMany)(req.actionTemplate, req.body.data);
        res.status(200).json({
            data: { actionTemplateParameters },
            message: "MessagingPolicy Created Successfully",
        });
    }
    catch (err) {
        next(err);
    }
});
router.patch("/update/many/:actionTemplateId/actionTemplateParameter", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParametersUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let actionTemplateParameters = (await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                if (req.actionTemplate) {
                    let actionTemplateParameter = await (0, srvc_actionTemplateParameter_2.srvcActionTemplateParameterReadById)(e.id);
                    if (!actionTemplateParameter)
                        throw new errorHandler_1.ServerError("Could not find the specified actionTemplateParameter. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                    let updatedMessagingPolicy = await (0, ctrl_actionTemplate_1.handleActionTemplateParameterUpdate)(actionTemplateParameter, e);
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
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((actionTemplateParameter) => {
            if (actionTemplateParameter.status === "rejected" && actionTemplateParameter.reason) {
                actionTemplateParameter.reason = { message: actionTemplateParameter.reason.message, stack: actionTemplateParameter.reason.stack };
            }
            return actionTemplateParameter;
        });
        if (documentStore && documentStore.length > 0)
            await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.post("/read/many/:actionTemplateId/actionTemplateParameter", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParametersReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        if (!req.actionTemplate)
            throw new errorHandler_1.ServerError("Could not find the specified actionTemplate. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let actionTemplates = await (0, srvc_actionTemplateParameter_2.srvcActionTemplateParameterReadMany)({
            where: { ...req.body.where, actionTemplateId: req.actionTemplate?.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        serverLogger_1.serverLogger.info(`ActionTemplateParameters Successfully Retrieved`, {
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
    }
    catch (err) {
        next(err);
    }
});
router.delete("/delete/many/:actionTemplateId/actionTemplateParameter", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_actionTemplate_1.validateActionTemplateParametersDeleteMany)())], async (req, res, next) => {
    try {
        let actionTemplateParameters = await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterReadManyById)(req.body.data.ids);
        let response = [];
        if (actionTemplateParameters && actionTemplateParameters.length > 0) {
            response = await Promise.allSettled(actionTemplateParameters.map((e) => {
                try {
                    if (e) {
                        (0, srvc_actionTemplateParameter_2.srvcActionTemplateParameterDelete)({
                            where: {
                                id: e.id,
                            },
                        });
                        serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Deleted: ${req?.actionTemplateParameter?.id}`, {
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
                }
                catch (err) {
                    (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
                }
            }));
        }
        res.status(200).json({ data: actionTemplateParameters, message: "MessagingPolicies Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.param("actionTemplateId", async (req, res, next) => {
    try {
        let actionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateReadById)(req.params.actionTemplateId);
        if (!actionTemplate)
            throw new errorHandler_1.ServerError("Could not find the specified ActionTemplate. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.actionTemplate = actionTemplate;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("actionTemplateParameterId", async (req, res, next) => {
    try {
        let actionTemplateParameter = await (0, srvc_actionTemplateParameter_2.srvcActionTemplateParameterReadById)(req.params.actionTemplateParameterId);
        if (!actionTemplateParameter)
            throw new errorHandler_1.ServerError("Could not find the specified MessagingPolicy. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.actionTemplateParameter = actionTemplateParameter;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new errorHandler_1.ServerError("Could not find the specified Device. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFjdGlvblRlbXBsYXRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWFjdGlvblRlbXBsYXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEsc0RBQW1FO0FBQ25FLG1GQVVtRDtBQUNuRCxrREFBcUc7QUFDckcsOEZBbUIrRDtBQUUvRCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDBFQUF5RTtBQUN6RSxtR0FBMkc7QUFDM0csaUZBT2lEO0FBQ2pELG1HQUkwRDtBQUMxRCx1RUFBNEY7QUFDNUYsdUVBQW9FO0FBRXBFOztHQUVHO0FBRUgsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUVyRCxNQUFNLENBQUMsSUFBSSxDQUNWLGFBQWEsRUFDYixDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLGlEQUE0QixHQUFFLENBQUMsQ0FBQyxFQUNyRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMscURBQXFELEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1FBQzFJLElBQUksY0FBYyxHQUFHLE1BQU0sSUFBQSxnREFBMEIsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDaEUsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsY0FBYyxFQUFFLE9BQU8sRUFBRSxxQ0FBcUMsRUFBRSxDQUFDLENBQUM7SUFDaEcsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7SUFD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