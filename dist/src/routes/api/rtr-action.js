"use strict";
/**
 * This file contains routes related to Action API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const action_1 = require("../../controllers/api/action");
const services_1 = require("../../data/services");
const rvs_action_1 = require("../../middleware/route-validations/rvs-action");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const route_validations_1 = require("../../middleware/route-validations");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router({ mergeParams: true });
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
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Create operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        if (req.account?.id && !req.body.accountId) {
            req.body.accountId = req.account?.id;
        }
        if (!req.auth) {
            //! Change this error message later!
            throw new errorHandler_1.ServerError("No authentication was sent!", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
        }
        let action = await (0, action_1.handleActionRouting)(req.body, req.auth);
        res.status(200).json({ data: action[0].value, message: "Action Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.get("/read/one/:actionId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info(`Action Successfully Retrieved: ${req?.action?.id}`, {
            documentId: req?.action?.id,
            operation: "READ",
            documentType: "ACTION",
            ref: {
                id: req?.action?.id,
                isAutomated: req?.action?.isAutomated,
                isUserGenerated: req?.action?.isUserGenerated,
                actionType: req?.action?.actionType,
                accountId: req?.action?.accountId,
                deviceIds: req?.action?.deviceIds,
            },
            context: { devices: req?.action?.Devices },
        });
        res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.patch("/update/one/:actionId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionUpdate)())], async (req, res, next) => {
    try {
        if (req?.action?.metadata && req?.body?.metadata?.action === "APPEND") {
            req.body.metadata = { ...req.action.metadata, ...req.body.metadata.data };
        }
        else {
            req.body.metadata = req?.body?.metadata?.data;
        }
        let action = await (0, services_1.srvcActionUpdate)({
            where: { id: req.action?.id },
            data: {
                status: req.body.status,
                isAutomated: req.body.isAutomated,
                isUserGenerated: req.body.isUserGenerated,
                isValid: req.body.isValid,
                metadata: req.body.metadata,
            },
        });
        serverLogger_1.serverLogger.info(`Action Successfully Updated: ${action?.id}`, {
            documentId: action?.id,
            operation: "UPDATE",
            documentType: "ACTION",
            ref: {
                id: action?.id,
                isAutomated: action?.isAutomated,
                isUserGenerated: action?.isUserGenerated,
                actionType: action?.actionType,
                accountId: action?.accountId,
                deviceIds: action?.deviceIds,
            },
            context: { devices: action?.Devices },
        });
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.delete("/delete/one/:actionId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionDelete)())], async (req, res, next) => {
    try {
        let action = await (0, services_1.srvcActionDelete)({ where: { id: req.action?.id } });
        serverLogger_1.serverLogger.info(`Action Successfully Deleted: ${action?.id}`, {
            documentId: action?.id,
            operation: "DELETE",
            documentType: "ACTION",
            ref: {
                id: action?.id,
                isAutomated: action?.isAutomated,
                isUserGenerated: action?.isUserGenerated,
                actionType: action?.actionType,
                accountId: action?.accountId,
                deviceIds: action?.deviceIds,
            },
            context: { devices: action?.Devices },
        });
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
 * @property {string} [data[].accountId] - (Optional) The account ID. Must be a string.
 * @property {string} [data[].actionType] - (Optional) The action type. Must be one of the valid action types.
 * @property {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn[]} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        for (let i in req.body.data) {
            if (req.account?.id && !req.body.data[i].action.accountId) {
                req.body.data[i].action.accountId = req.account?.id;
            }
        }
        if (!req.auth) {
            //! Change this error message later!
            throw new errorHandler_1.ServerError("No authentication was sent!", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
        }
        let actions = await (0, action_1.handleMultipleActionRouting)(req.body.data, req.auth);
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let actions = await (0, services_1.srvcActionReadMany)({
            where: { ...req.body.where, accountId: { in: req.organization?.AccountIds } },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions), 90);
        serverLogger_1.serverLogger.info(`Actions Successfully Retrieved`, {
            operation: "READMANY",
            documentType: "ACTION",
            context: {
                query: JSON.stringify({
                    where: { ...req.body.where, accountId: { in: req.organization?.AccountIds } },
                    select: req.body.select,
                    orderBy: req.body.orderBy,
                    skip: req.body.skip,
                    take: req.body.take,
                }),
            },
        });
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsUpdateMany)())], async (req, res, next) => {
    try {
        let actions = await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                let action = await (0, services_1.srvcActionReadById)(e.id);
                if (action?.metadata && e?.metadata?.action === "APPEND") {
                    e.metadata = { ...action.metadata, ...e.metadata.data };
                }
                else {
                    e.metadata = e?.metadata?.data;
                }
                let updatedAction = await (0, services_1.srvcActionUpdate)({
                    where: { id: action?.id },
                    data: {
                        status: e.status,
                        isAutomated: e.isAutomated,
                        isUserGenerated: e.isUserGenerated,
                        isValid: e.isValid,
                        metadata: e.metadata,
                    },
                });
                serverLogger_1.serverLogger.info(`Action Successfully Updated: ${updatedAction?.id}`, {
                    documentId: updatedAction?.id,
                    operation: "UPDATE",
                    documentType: "ACTION",
                    ref: {
                        id: updatedAction?.id,
                        isAutomated: updatedAction?.isAutomated,
                        isUserGenerated: updatedAction?.isUserGenerated,
                        actionType: updatedAction?.actionType,
                        accountId: updatedAction?.accountId,
                        deviceIds: updatedAction?.deviceIds,
                    },
                    context: { devices: action?.Devices },
                });
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }));
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsDeleteMany)())], async (req, res, next) => {
    try {
        let action = await (0, services_1.srvcActionDeleteMany)({ where: { id: { in: req.body.data.ids } } });
        serverLogger_1.serverLogger.info(`Actions Successfully Deleted`, {
            documentIds: req.body.data.ids,
            operation: "DELETEMANY",
            documentType: "ACTION",
        });
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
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
        let action = await (0, services_1.srvcActionReadById)(req.params.actionId);
        if (!action)
            throw new errorHandler_1.ServerError("Could not find the specified Action. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.action = action;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1hY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUVILHNEQUFtRTtBQUNuRSx5REFBZ0c7QUFDaEcsa0RBQXVJO0FBQ3ZJLDhFQVN1RDtBQUV2RCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDBFQUF5RTtBQUN6RSx1RUFBNEY7QUFDNUYsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7Ozs7OztHQU1HO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FzQkc7QUFDSCxNQUFNLENBQUMsSUFBSSxDQUFDLGFBQWEsRUFBRSxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLGlDQUFvQixHQUFFLENBQUMsQ0FBQyxFQUFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNuSixJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyx1REFBdUQsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDNUksSUFBSSxHQUFHLENBQUMsT0FBTyxFQUFFLEVBQUUsSUFBSSxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDNUMsR0FBRyxDQUFDLElBQUksQ0FBQyxTQUFTLEdBQUcsR0FBRyxDQUFDLE9BQU8sRUFBRSxFQUFFLENBQUM7UUFDdEMsQ0FBQztRQUNELElBQUksQ0FBQyxHQUFHLENBQUMsSUFBSSxFQUFFLENBQUM7WUFDZixvQ0FBb0M7WUFDcEMsTUFBTSxJQUFJLDBCQUFXLENBQUMsNkJBQTZCLEVBQUUseUJBQVUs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