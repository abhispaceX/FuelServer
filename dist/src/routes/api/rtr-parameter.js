"use strict";
/**
 * This file contains routes related to Item API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_parameter_1 = require("../../controllers/api/ctrl-parameter");
const services_1 = require("../../data/services");
const rvs_parameter_1 = require("../../middleware/route-validations/rvs-parameter");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
/**
 * @typedef {Object} ParameterAndVendorResult
 * @property {Parameter} parameter - The Parameter object.
 * @property {Vendor} vendor - The Vendor object.
 */
/**
 * This is a router which is used to perform a create operation on Parameter and return Parameter and Vendor in response.
 *
 * @function
 * @name POST /api/parameter/create/one
 *
 * @property {string} name - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} type - The variable type of the parameter.
 * @property {string} vendorId - The vendor ID associated with the parameter. Must be a non-empty string.
 * @property {JSON | undefined} [value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [pinType] - (Optional) The pin type for the parameter.
 *
 * @return {ParameterAndVendorResult} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParameterCreate)())], async (req, res, next) => {
    try {
        let parameter = await (0, ctrl_parameter_1.handleParameterCreate)(req.body);
        res.status(200).json({ data: parameter, message: "Parameter Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name GET /api/parameter/read/one/:parameterId
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while h andling the action routing.
 */
router.get("/read/one/:parameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParameterRead)())], async (req, res, next) => {
    try {
        res.status(200).json({ data: req.parameter, message: "Parameter Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name PATCH /api/parameter/update/one/:parameterId
 *
 * @property {string} [name] - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} [type] - The variable type of the parameter.
 * @property {JSON | undefined} [value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [pinType] - (Optional) The pin type for the parameter.
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:parameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParameterUpdate)())], async (req, res, next) => {
    try {
        if (!req.parameter)
            throw new Error("Invalid Parameter Id");
        let updatedParameter = await (0, ctrl_parameter_1.handleParameterUpdate)({
            parameter: req.parameter,
            data: req.body,
        });
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: updatedParameter.id,
                newDocument: updatedParameter,
                oldDocument: req.parameter,
                requestedUpdate: req.body,
                documentName: "PARAMETER",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: updatedParameter, message: "Parameter Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on Parameter and return it in response.
 *
 * :parameterId should be replaced with the Id of the Parameter.
 *
 * @function
 * @name DELETE /api/parameter/delete/one/:parameterId
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:parameterId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParameterDelete)())], async (req, res, next) => {
    try {
        let _parameter = await prisma_1.mongo.parameter.findFirstOrThrow({
            where: { id: req.parameter.id },
            select: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
        });
        if (_parameter.ItemConfigParameters.length > 0 || _parameter.ItemTypes.length > 0 || _parameter.MessagingPolicies.length > 0) {
            throw new Error("This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.");
        }
        let parameter = await (0, services_1.srvcParameterDelete)({ where: { id: req.parameter?.id } });
        res.status(200).json({ data: parameter, message: "Parameter Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Parameter and return Parameter and Vendor in response.
 *
 * @function
 * @name POST /api/parameter/create/many
 *
 * @property {object[]} data - The array of parameter input object.
 * @property {string} data[].name - The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} data[].type - The variable type of the parameter.
 * @property {string} data[].vendorId - The vendor ID associated with the parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data[].value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [data[].pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data[].pinType] - (Optional) The pin type for the parameter.
 *
 * @return {ParameterAndVendorResult[]} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParametersCreateMany)())], async (req, res, next) => {
    try {
        let parameters = (await Promise.allSettled(req.body.data.map(async (e) => {
            return await (0, ctrl_parameter_1.handleParameterCreate)(e);
        }))).map((parameter) => {
            if (parameter.status === "rejected" && parameter.reason) {
                parameter.reason = { message: parameter.reason.message, stack: parameter.reason.stack };
            }
            return parameter;
        });
        res.status(200).json({ data: parameters, message: "Parameters Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Parameter and return it in response.
 *
 * @function
 * @name POST /api/parameter/read/many
 *
 * @property {object} where - The condition object for querying records with parameter fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Parameter[]} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParametersReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let parameters = await (0, services_1.srvcParameterReadMany)({
            where: { ...req.body.where, vendorId: { in: [req.organization?.VendorIds] } },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(parameters), 90);
        res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Parameter and return Parameter in response.
 *
 * @function
 * @name PATCH /api/parameter/update/many
 *
 * @property {object[]} data - The array of parameter input object.
 * @property {string} data[].id - The id of the parameter. Must be a non-empty string.
 * @property {string} [data[].name] - (Optional) The name of the parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} [data[].type] - (Optional) The variable type of the parameter.
 * @property {string} [data[].vendorId] - (Optional) The vendor ID associated with the parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data[].value] - (Optional) The value associated with item parameter.
 * @property {number | undefined} [data[].pinCount] - (Optional) The pin count for the parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data[].pinType] - (Optional) The pin type for the parameter.
 *
 * @return {Parameter[]} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParametersUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let parameters = (await Promise.allSettled(req.body.data.map(async (e) => {
            let parameter = await (0, services_1.srvcParameterReadById)(e.id);
            e.id = undefined;
            if (!parameter)
                throw new Error("Invalid Parameter Id");
            let updatedParameter = await (0, ctrl_parameter_1.handleParameterUpdate)({ parameter: parameter, data: e });
            documentStore.push({
                documentId: updatedParameter.id,
                newDocument: updatedParameter,
                oldDocument: parameter,
                requestedUpdate: e,
                documentName: "PARAMETER",
                accountId: req.account?.id,
            });
            return updatedParameter;
        }))).map((parameter) => {
            if (parameter.status === "rejected" && parameter.reason) {
                parameter.reason = { message: parameter.reason.message, stack: parameter.reason.stack };
            }
            return parameter;
        });
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Parameter and return it in response.
 *
 * @function
 * @name DELETE /api/parameter/delete/many
 *
 * @property {string[]} ids - Array of Parameter Ids to be deleted.
 *
 * @return {Parameter} - Express Response object includes Parameter for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_parameter_1.validateParametersDeleteMany)())], async (req, res, next) => {
    try {
        let parameters = await prisma_1.mongo.parameter.findMany({
            where: { id: { in: req.body.data.ids } },
            include: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
        });
        if (parameters && parameters.length > 0) {
            parameters.map((e) => {
                if (e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
                    throw new Error(`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`);
                }
                else
                    return e;
            });
            await (0, services_1.srvcParameterDeleteMany)({ where: { id: { in: req.body.data.ids } } });
        }
        res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.param("parameterId", async (req, res, next) => {
    try {
        let parameter = await (0, services_1.srvcParameterReadById)(req.params.parameterId);
        if (!parameter)
            throw new Error("Could not find the specified Parameter. Check your url parameters.");
        else {
            req.parameter = parameter;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Parameter. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLXBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1wYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUVILHNEQUFtRTtBQUNuRSx5RUFBb0c7QUFDcEcsa0RBQTZLO0FBQzdLLG9GQVMwRDtBQUUxRCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDhDQUEwQztBQUMxQywwRUFBeUU7QUFDekUsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEM7Ozs7R0FJRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7O0dBZ0JHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLEVBQUUsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSx1Q0FBdUIsR0FBRSxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDdEosSUFBSTtRQUNILElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSxzQ0FBcUIsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDdEQsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLE9BQU8sRUFBRSxnQ0FBZ0MsRUFBRSxDQUFDLENBQUM7S0FDckY7SUFBQyxPQUFPLEdBQUcsRUFBRTtRQUNiLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztLQUNqRDtBQUNGLENBQUMsQ0FBQyxDQUFDO0FBRUg7Ozs7Ozs7Ozs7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