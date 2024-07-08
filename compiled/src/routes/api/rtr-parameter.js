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
const services_1 = require("../../core/services");
const rvs_parameter_1 = require("../../middleware/route-validations/rvs-parameter");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../core/caching/mw-cache");
const prisma_1 = require("../../core/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Create operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_parameter_1.handleParameterCreate)(req.body, req.cluster.id);
        if (req.cluster && resp.vendor && resp.parameter) {
            await (0, services_1.srvcParameterUpdateCluster)(req.cluster);
            await (0, services_1.srvcParameterUpdateVendor)(resp.vendor);
        }
        res.status(200).json({ data: resp.parameter, message: "Parameter Created Successfully" });
    }
    catch (err) {
        next(err);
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
        serverLogger_1.serverLogger.info("Parameter Successfully Read: " + req?.parameter?.id, {
            documentId: req?.parameter?.id,
            documentName: req?.parameter?.name,
            documentType: "PARAMETER",
            operation: "READ",
            ref: {
                clusterId: req?.parameter?.clusterId,
                vendorId: req?.parameter?.vendorId,
                type: req?.parameter?.type,
                value: JSON.stringify(req?.parameter?.value),
            },
        });
        res.status(200).json({ data: req.parameter, message: "Parameter Retrieved Successfully" });
    }
    catch (err) {
        next(err);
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Update operation", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (!req.parameter)
            throw new errorHandler_1.ServerError("Invalid Parameter Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let updatedParameter = await (0, ctrl_parameter_1.handleParameterUpdate)({
            parameter: req.parameter,
            data: req.body,
        }, req.cluster.id);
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
        next(err);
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
            throw new errorHandler_1.ServerError("This Parameter has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        }
        let vendor = await (0, services_1.srvcVendorReadById)(_parameter.vendorId);
        let parameter = await (0, services_1.srvcParameterDelete)({ where: { id: req.parameter?.id } });
        if (vendor && parameter && req.cluster) {
            await (0, services_1.srvcParameterUpdateCluster)(req.cluster);
            await (0, services_1.srvcParameterUpdateVendor)(vendor);
        }
        serverLogger_1.serverLogger.info("Parameter Successfully Deleted: " + parameter?.id, {
            documentId: parameter?.id,
            documentName: parameter?.name,
            documentType: "PARAMETER",
            operation: "DELETE",
            ref: {
                clusterId: parameter?.clusterId,
                vendorId: parameter?.vendorId,
                type: parameter?.type,
                value: JSON.stringify(parameter?.value),
            },
        });
        res.status(200).json({ data: parameter, message: "Parameter Deleted Successfully" });
    }
    catch (err) {
        next(err);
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Create Many operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let parameters = [];
        let resp = (await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                return await (0, ctrl_parameter_1.handleParameterCreate)(e, req.cluster.id);
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((resp) => {
            if (resp.status === "rejected" && resp.reason) {
                resp.reason = { status: "rejected", message: resp.reason.message };
                parameters.push(resp.reason);
                new errorHandler_1.ServerError("Failed to Create Parameter", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            else if (resp.status === "fulfilled" && resp.value) {
                parameters.push({ status: "fullfilled", ...resp.value.parameter });
            }
            return resp;
        });
        const response = resp.filter((res) => res.status === "fulfilled");
        let message = "No Parameters were created";
        if (response && response?.length > 0) {
            message = "Parameters Created Successfully";
            let _vendors = response.map((e) => e.value.vendor).filter((e) => e !== null || e !== undefined);
            let _parameters = response.map((e) => e.value.parameter).filter((e) => e !== null || e !== undefined);
            let vendors = [...new Set(_vendors)];
            if (req.cluster && vendors.length !== 0 && _parameters.length !== 0) {
                await (0, services_1.srvcParameterUpdateCluster)(req.cluster);
                await Promise.all(vendors.map(async (e) => {
                    return await (0, services_1.srvcParameterUpdateVendor)(e);
                }));
            }
        }
        res.status(200).json({ data: parameters, message: message });
    }
    catch (err) {
        next(err);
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let parameters = await (0, services_1.srvcParameterReadMany)({
            where: { ...req.body.where, clusterId: req.cluster.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(parameters), 90);
        serverLogger_1.serverLogger.info("Parameters Successfully Read.", {
            documentType: "PARAMETER",
            operation: "READMANY",
            context: {
                query: JSON.stringify({
                    where: { ...req.body.where, clusterId: req.cluster.id },
                    select: req.body.select,
                    orderBy: req.body.orderBy,
                    skip: req.body.skip,
                    take: req.body.take,
                }),
            },
        });
        res.status(200).json({ data: parameters, message: "Parameters Read Successfully" });
    }
    catch (err) {
        next(err);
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Update Many operation", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let documentStore = [];
        let parameters = (await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                let parameter = await (0, services_1.srvcParameterReadById)(e.id);
                e.id = undefined;
                if (!parameter)
                    throw new errorHandler_1.ServerError("Invalid Parameter Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                let updatedParameter = await (0, ctrl_parameter_1.handleParameterUpdate)({ parameter: parameter, data: e }, req.cluster.id);
                documentStore.push({
                    documentId: updatedParameter.id,
                    newDocument: updatedParameter,
                    oldDocument: parameter,
                    requestedUpdate: e,
                    documentName: "PARAMETER",
                    accountId: req.account?.id,
                });
                return updatedParameter;
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((parameter) => {
            if (parameter.status === "rejected" && parameter.reason) {
                parameter.reason = { message: parameter.reason.message, stack: parameter.reason.stack };
            }
            return parameter;
        });
        // await srvcRevisionCreateMany({ data: documentStore });
        res.status(200).json({ data: parameters, message: "Parameters Updated Successfully" });
    }
    catch (err) {
        next(err);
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
        if (!req.cluster)
            throw new errorHandler_1.ServerError("Could not find Cluster. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        let deleteParameters = await prisma_1.mongo.parameter.findMany({
            where: { id: { in: req.body.data.ids }, clusterId: req.cluster.id },
            include: { ItemConfigParameters: true, ItemTypes: true, MessagingPolicies: true },
        });
        if (deleteParameters && deleteParameters.length > 0) {
            deleteParameters.map(async (e) => {
                if (e.ItemConfigParameters.length > 0 || e.ItemTypes.length > 0 || e.MessagingPolicies.length > 0) {
                    throw new errorHandler_1.ServerError(`Parameter: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Item Types, Messaging Policies or Items associated with this Parameter.`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
                }
                else {
                    return e;
                }
            });
            let parameters = await (0, services_1.srvcParameterDeleteMany)({ where: { id: { in: req.body.data.ids } } });
            let _vendorIds = parameters.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined);
            let vendorIds = [...new Set(_vendorIds)];
            let vendors = await (0, services_1.srvcVendorReadManyById)(vendorIds);
            if (req.cluster && vendors.length !== 0 && parameters.length !== 0) {
                await (0, services_1.srvcParameterUpdateCluster)(req.cluster);
                await Promise.all(vendors.map(async (e) => {
                    return await (0, services_1.srvcParameterUpdateVendor)(e);
                }));
            }
            serverLogger_1.serverLogger.info("Parameters Successfully Deleted.", {
                documentType: "PARAMETER",
                documentIds: req.body.data.ids,
                operation: "DELETEMANY",
            });
            res.status(200).json({ data: parameters, message: "Parameters Deleted Successfully" });
        }
        else
            throw new errorHandler_1.ServerError("No Parameters found with these ids.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
    }
    catch (err) {
        next(err);
    }
});
router.param("parameterId", async (req, res, next) => {
    try {
        let parameter = await (0, services_1.srvcParameterReadById)(req.params.parameterId);
        if (!parameter)
            throw new errorHandler_1.ServerError("Could not find the specified Parameter. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.parameter = parameter;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLXBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1wYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOztHQUVHOzs7OztBQUVILHNEQUFtRTtBQUNuRSx5RUFBb0c7QUFDcEcsa0RBWTZCO0FBQzdCLG9GQVMwRDtBQUcxRCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDhDQUEwQztBQUMxQywwRUFBeUU7QUFDekUsdUVBQTRGO0FBQzVGLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBRXJEOzs7O0dBSUc7QUFFSDs7Ozs7Ozs7Ozs7Ozs7OztHQWdCRztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQ1YsYUFBYSxFQUNiLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsdUNBQXVCLEdBQUUsQ0FBQyxDQUFDLEVBQ2hFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLE9BQU87WUFDZixNQUFNLElBQUksMEJBQVcsQ0FBQyxrREFBa0QsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDakgsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLHNDQUFxQixFQUFDLEdBQUcsQ0FBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNqRSxJQUFJLEdBQUcsQ0FBQyxPQUFPLElBQUksSUFBSSxDQUFDLE1BQU0sSUFBSSxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDbEQsTUFBTSxJQUFBLHFDQUEwQixFQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUM5QyxNQUFNLElBQUEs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