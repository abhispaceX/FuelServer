"use strict";
/**
 * This file contains routes related to Action API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_action_1 = require("../../controllers/api/ctrl-action");
const services_1 = require("../../data/services");
const rvs_action_1 = require("../../middleware/route-validations/rvs-action");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const route_validations_1 = require("../../middleware/route-validations");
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
 * @param {object[]} action - The array of actions. Must not be empty.
 * @param {string} action[].topic - The topic for each action. Must be a non-empty string.
 * @param {object} action[].payload - The payload for each action. Must be a non-empty object.
 * @param {object} [action[].options] - (Optional) The options for each action. Must be an object.
 * @param {number} [action[].options.qos] - (Optional) The QOS value for each action. Must be a number in the range of 0-3.
 * @param {boolean} [action[].options.retain] - (Optional) The Retain value for each action. Must be a boolean.
 * @param {number} [action[].options.messageExpiry] - (Optional) The message expiry for each action. Must be a numeric value representing the number of seconds before expiry.
 * @param {boolean} isUserGenerated - The isUserGenerated flag. Must be a boolean.
 * @param {boolean} isAutomated - The isAutomated flag. Must be a boolean.
 * @param {string} [accountId] - (Optional) The account ID. Must be a string.
 * @param {string} [actionType] - (Optional) The action type. Must be one of the valid action types.
 * @param {object} [metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionCreate)())], async (req, res, next) => {
    try {
        let action = await (0, ctrl_action_1.handleActionRouting)(req.body, req);
        res.status(200).json({ data: action, message: "Action Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        res.status(200).json({ data: req.action, message: "Action Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
 * @param {boolean} [status] - (Optional) The status flag. Must be a boolean.
 * @param {boolean} [isUserGenerated] - (Optional) The isUserGenerated flag. Must be a boolean.
 * @param {boolean} [isAutomated] - (Optional) The isAutomated flag. Must be a boolean.
 * @param {boolean} [isValid] - (Optional) The isValid flag. Must be a boolean.
 * @param {object} [metadata] - (Optional) The metadata for the action. Must be an object.
 * @return {Action} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:actionId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionUpdate)())], async (req, res, next) => {
    try {
        let action = await (0, services_1.srvcActionUpdate)({
            where: { id: req.action?.id },
            data: {
                status: req.body.status,
                isAutomated: req.body.isAutomated,
                isUserGenerated: req.body.isUserGenerated,
                isValid: req.body.isValid,
                metadata: { ...req.action?.metadata, ...req.body.metadata },
            },
        });
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Action and return Promise<Object> in response.
 *
 * @function
 * @name POST /api/action/create/many
 *
 * @param {object[]} data - The array of action input object.
 * @param {object[]} data[].action - The array of actions. Must not be empty.
 * @param {string} data[].action[].topic - The topic for each action. Must be a non-empty string.
 * @param {object} data[].action[].payload - The payload for each action. Must be a non-empty object.
 * @param {object} [data[].action[].options] - (Optional) The options for each action. Must be an object.
 * @param {number} [data[].action[].options.qos] - (Optional) The QOS value for each action. Must be a number in the range of 0-3.
 * @param {boolean} [data[].action[].options.retain] - (Optional) The Retain value for each action. Must be a boolean.
 * @param {number} [data[].action[].options.messageExpiry] - (Optional) The message expiry for each action. Must be a numeric value representing the number of seconds before expiry.
 * @param {boolean} data[].isUserGenerated - The isUserGenerated flag. Must be a boolean.
 * @param {boolean} data[].isAutomated - The isAutomated flag. Must be a boolean.
 * @param {string} [data[].accountId] - (Optional) The account ID. Must be a string.
 * @param {string} [data[].actionType] - (Optional) The action type. Must be one of the valid action types.
 * @param {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {CreateActionReturn[]} - Express Response array of objects includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        let actions = await (0, ctrl_action_1.handleMultipleActionRouting)(req.body.actions, req);
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Action and return Actions in response.
 *
 * @function
 * @name PATCH /api/parameter/update/many
 *
 * @param {object[]} data - The array of action input object.
 * @param {boolean} [data[].status] - (Optional) The status flag. Must be a boolean.
 * @param {boolean} [data[].isUserGenerated] - (Optional) The isUserGenerated flag. Must be a boolean.
 * @param {boolean} [data[].isAutomated] - (Optional) The isAutomated flag. Must be a boolean.
 * @param {boolean} [data[].isValid] - (Optional) The isValid flag. Must be a boolean.
 * @param {object} [data[].metadata] - (Optional) The metadata for the action. Must be an object.
 *
 * @return {Action[]} - Express Response object includes Action for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_action_1.validateActionsUpdateMany)())], async (req, res, next) => {
    try {
        let actions = await Promise.allSettled(req.body.data.map(async (e) => {
            let action = await (0, services_1.srvcActionUpdate)({
                where: { id: req.action?.id },
                data: {
                    status: req.body.status,
                    isAutomated: req.body.isAutomated,
                    isUserGenerated: req.body.isUserGenerated,
                    isValid: req.body.isValid,
                    metadata: { ...req.action?.metadata, ...req.body.metadata },
                },
            });
        }));
        res.status(200).json({ data: actions, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        res.status(200).json({ data: action, message: "Actions Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
            throw new Error("Could not find the specified Action. Check your url parameters.");
        else {
            req.action = action;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Action. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWFjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1hY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUlILHNEQUFtRTtBQUNuRSxtRUFBcUc7QUFDckcsa0RBTzZCO0FBQzdCLDhFQVN1RDtBQUV2RCxzRkFBcUU7QUFDckUsMERBQXlEO0FBRXpELDBFQUF5RTtBQUN6RSx1RUFBb0U7QUFFcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLENBQUMsRUFBQyxXQUFXLEVBQUUsSUFBSSxFQUFDLENBQUMsQ0FBQztBQUVuRDs7Ozs7O0dBTUc7QUFFSDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNCRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsaUNBQW9CLEdBQUUsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25KLElBQUksQ0FBQztRQUNKLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSxpQ0FBbUIsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQ3RELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsNkJBQTZCLEVBQUUsQ0FBQyxDQUFDO0lBQ2hGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxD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