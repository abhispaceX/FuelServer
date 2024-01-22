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
const router = express_1.default.Router({ mergeParams: true });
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
        let resp = await (0, ctrl_parameter_1.handleParameterCreate)(req.body, req);
        if (req.organization && resp.vendor && resp.parameter) {
            await (0, services_1.srvcParameterUpdateOrganization)(req.organization);
            await (0, services_1.srvcParameterUpdateVendor)(resp.vendor);
        }
        res.status(200).json({ data: resp.parameter, message: "Parameter Created Successfully" });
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
 * @throws {Error} If there is an error while handling the action routing.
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
        }, req);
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
            select: { id: true, vendorId: true, ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
        });
        if (_parameter.ItemConfigParameters.length > 0 || _parameter.ItemTypes.length > 0 || _parameter.MessagingPolicies.length > 0) {
            throw new Error("This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.");
        }
        let vendor = await (0, services_1.srvcVendorReadById)(_parameter.vendorId);
        let parameter = await (0, services_1.srvcParameterDelete)({ where: { id: req.parameter?.id } });
        if (vendor && parameter && req.organization) {
            await (0, services_1.srvcParameterUpdateOrganization)(req.organization);
            await (0, services_1.srvcParameterUpdateVendor)(vendor);
        }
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
        let resp = (await Promise.allSettled(req.body.data.map(async (e) => {
            return await (0, ctrl_parameter_1.handleParameterCreate)(e, req);
        }))).map((resp) => {
            if (resp.status === "rejected" && resp.reason) {
                resp.reason = { message: resp.reason.message, stack: resp.reason.stack };
            }
            return resp;
        });
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new Error("No Parameters were created, something went wrong."),
                data: resp,
            };
        let _vendors = response.map((e) => e.value.vendor).filter((e) => e !== null || e !== undefined);
        let _parameters = response.map((e) => e.value.parameter).filter((e) => e !== null || e !== undefined);
        let vendors = [...new Set(_vendors)];
        if (req.organization && vendors.length !== 0 && _parameters.length !== 0) {
            await (0, services_1.srvcParameterUpdateOrganization)(req.organization);
            await Promise.all(vendors.map(async (e) => {
                return await (0, services_1.srvcParameterUpdateVendor)(e);
            }));
        }
        res.status(200).json({ data: resp, message: "Parameters Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(err.status ? err.status : 400).json({ error: err, data: err.data ? err.data : null });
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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let parameters = await (0, services_1.srvcParameterReadMany)({
            where: { ...req.body.where, vendorId: { in: req.organization?.VendorIds }, organizationId: req.organization.id },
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
            let updatedParameter = await (0, ctrl_parameter_1.handleParameterUpdate)({ parameter: parameter, data: e }, req);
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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let parameters = await prisma_1.mongo.parameter.findMany({
            where: { id: { in: req.body.data.ids }, organizationId: req.organization.id },
            include: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
        });
        if (parameters && parameters.length > 0) {
            parameters.map(async (e) => {
                if (e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
                    throw new Error(`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`);
                }
                else {
                    return e;
                }
            });
            let deletedParameters = await (0, services_1.srvcParameterDeleteMany)({ where: { id: { in: req.body.data.ids } } });
            let _vendorIds = deletedParameters.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined);
            let vendorIds = [...new Set(_vendorIds)];
            let vendors = await (0, services_1.srvcVendorReadManyById)(vendorIds);
            if (req.organization && vendors.length !== 0 && deletedParameters.length !== 0) {
                await (0, services_1.srvcParameterUpdateOrganization)(req.organization);
                await Promise.all(vendors.map(async (e) => {
                    return await (0, services_1.srvcParameterUpdateVendor)(e);
                }));
            }
            res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
        }
        else
            throw new Error("No Parameters found with these ids.");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLXBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1wYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUVILHNEQUFtRTtBQUNuRSx5RUFBb0c7QUFDcEcsa0RBWTZCO0FBQzdCLG9GQVMwRDtBQUkxRCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDhDQUEwQztBQUMxQywwRUFBeUU7QUFDekUsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7Ozs7R0FJRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7O0dBZ0JHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixhQUFhLEVBQ2IsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSx1Q0FBdUIsR0FBRSxDQUFDLENBQUMsRUFDaEUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksSUFBSSxHQUFHLE1BQU0sSUFBQSxzQ0FBcUIsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxDQUFDO1FBQ3RELElBQUksR0FBRyxDQUFDLFlBQVksSUFBSSxJQUFJLENBQUMsTUFBTSxJQUFJLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztZQUN2RCxNQUFNLElBQUEsMENBQStCLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ3hELE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUNELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLElBQUksQ0FBQyxTQUFTLEVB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