"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_gateway_1 = require("../../controllers/api/ctrl-gateway");
const services_1 = require("../../data/services");
const rvs_gateway_1 = require("../../middleware/route-validations/rvs-gateway");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
/**
 * This file contains routes related to Gateway API router
 */
const router = express_1.default.Router({ mergeParams: true });
/**
 * @typedef {Object} ItemAndItemThingGroupResult
 * @property {Gateway} ItemThingGroup - The Parameter object.
 * @property {ItemThingGroup} ItemThingGroup - The Vendor object.
 */
/**
 * This is a router which is used to perform a create operation on Gateway and return Gateway and Gateway Thing Group in response.
 *
 * @function
 * @name POST /api/gateway/create/one
 *
 * @property {string} name - The name of the gateway. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The gateway code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ItemAndItemThingGroupResult} - Express Response object includes Gateway and Gateway Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewayCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let { gateway, item, communicationPolicy } = await (0, ctrl_gateway_1.handleGatewayCreate)(req.body, req.organization.id);
        await (0, services_1.srvcOrganizationUpdate)({
            where: {
                id: req.organization.id,
            },
            data: {
                ItemIds: {
                    push: item.item.id,
                }
            }
        });
        await (0, services_1.srvcVendorUpdate)({
            where: {
                id: item.item.vendorId,
            },
            data: {
                ItemIds: {
                    push: item.item.id
                }
            }
        });
        res.status(200).json({ data: { gateway, item }, message: "Gateway Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Gateway and return it in response.
 *
 * :gatewayId should be replaced with the Id of the Gateway.
 *
 * @function
 * @name GET /api/gateway/read/one/:gatewayId
 *
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:gatewayId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewayRead)())], async (req, res, next) => {
    try {
        res.status(200).json({ data: req.gateway, message: "Gateway Type Policy Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on Gateway and return it in response.
 *
 * :gatewayId should be replaced with the Id of the Gateway.
 *
 * @function
 * @name PATCH /api/gateway/update/one/:gatewayId
 *
 * @property {string | undefined} [name] - (Optional) The name of the gateway. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The gateway code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:gatewayId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewayUpdate)())], async (req, res, next) => {
    try {
        if (!req.gateway)
            throw new Error("Invalid Gateway Id");
        let resp = await (0, ctrl_gateway_1.handleGatewayUpdate)({ gateway: req.gateway, data: req.body });
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: resp.updatedGateway.id,
                newDocument: resp.updatedGateway,
                oldDocument: req.gateway,
                requestedUpdate: req.body,
                documentName: "GATEWAY",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: resp, message: "Gateway Type Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/*
 * Protected Delete Route
 */
/*
 * Protected Delete Route
 */
/**
 * This is a router which is used to perform a delete operation on Gateway and return it in response.
 *
 * ":gatewayId" should be replaced with the Id of the Gateway.
 *
 * @function
 * @name DELETE /api/gateway/delete/one/:gatewayId
 *
 * @return {Gateway} - Express Response object includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:gatewayId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewayDelete)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let _gateway = await prisma_1.mongo.gateway.findFirstOrThrow({
            where: { id: req.gateway.id },
            include: { Items: true },
        });
        let gateway = await (0, ctrl_gateway_1.handleGatewayDelete)(_gateway, req.organization);
        res.status(200).json({ data: gateway, message: "Gateway Type Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Gateways and return array of Gateway and Gateway Thing Group in response.
 *
 * @function
 * @name POST /api/gateway/create/many
 *
 * @property {object[]} data - The array of gateway input object.
 * @property {string} data[].name - The name of the gateway. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The gateway code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {ItemAndItemThingGroupResult[]} - Express Response array of objects includes Gateway and Gateway Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewaysCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let resp = await (0, ctrl_gateway_1.handleGatewayCreateMany)(req.body.data, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new Error("No Gateways were created, something went wrong."),
                data: resp,
            };
        res.status(200).json({ data: resp, message: "Gateways Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Gateway and return it in response.
 *
 * @function
 * @name POST /api/gateway/read/many
 *
 * @property {object} where - The condition object for querying records with gateway fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewaysReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let gateways = await (0, srvc_gateway_1.srvcGatewayReadMany)({
            where: { ...req.body.where, vendorId: { in: req.organization?.VendorIds } },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(gateways), 90);
        res.status(200).json({ data: gateways, message: "Gateways Read Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Gateways and return array of Gateways in response.
 *
 * @function
 * @name PATCH /api/gateway/update/many
 *
 * @property {object[]} data - The array of gateway input object.
 * @property {string} data[].id - The Id of the gateway. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the gateway. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the gateway. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The gateway code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewaysUpdateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        let updatedGateways = await (0, ctrl_gateway_1.handleGatewayUpdateMany)({ data: req.body.data });
        await (0, services_1.srvcRevisionCreateMany)({ data: updatedGateways.documentStore });
        res.status(200).json({ data: updatedGateways.gateways, message: "Gateways Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Gateways and return array of Gateways in response.
 *
 * @function
 * @name DELETE /api/gateway/delete/many
 *
 * @property {string[]} ids - Array of Gateway Ids to be deleted.
 *
 * @return {Gateway[]} - Express Response array of objects includes Gateway for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_gateway_1.validateGatewaysDeleteMany)())], async (req, res, next) => {
    try {
        let gateways = await prisma_1.mongo.gateway.findMany({
            where: { id: { in: req.body.data.ids } },
            include: { Items: true },
        });
        if (gateways && gateways.length > 0) {
            gateways.forEach(async (e) => {
                await (0, ctrl_gateway_1.handleGatewayDelete)(e, req.organization);
            });
        }
        res.status(200).json({ data: gateways, message: "Gateways Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a middleware to retrieve a Gateway by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Gateway is not found.
 *
 */
router.param("gatewayId", async (req, res, next) => {
    try {
        let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(req.params.gatewayId);
        if (!gateway)
            throw new Error("Could not find the specified Gateway. Check your url parameters.");
        else {
            req.gateway = gateway;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Gateway. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWdhdGV3YXkuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItZ2F0ZXdheS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLHNEQUFtRTtBQUNuRSxxRUFNNEM7QUFDNUMsa0RBQTJIO0FBQzNILGdGQVN3RDtBQUd4RCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDhDQUEwQztBQUMxQywwRUFBeUU7QUFDekUsdUVBQW9FO0FBQ3BFLG1FQU8wQztBQUUxQzs7R0FFRztBQUVILE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7Ozs7R0FJRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQTBCRztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQ1YsYUFBYSxFQUNiLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsbUNBQXFCLEdBQUUsQ0FBQyxDQUFDLEVBQzlELEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUN6RCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDOUYsSUFBSSxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsR0FBRyxNQUFNLElBQUEsa0NBQW1CLEVBQUMsR0FBRyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ3RHLE1BQU0sSUFBQSxpQ0FBc0IsRUFBQztZQUM1QixLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRTthQUN2QjtZQUNELElBQUksRUFBRTtnQkFDTCxPQUFPLEVBQUU7b0JBQ1IsSUFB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