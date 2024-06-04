"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_item_1 = require("../../controllers/api/ctrl-item");
const services_1 = require("../../data/services");
const rvs_item_1 = require("../../middleware/route-validations/rvs-item");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const route_validations_1 = require("../../middleware/route-validations");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * This file contains routes related to Item API router
 */
const router = express_1.default.Router({ mergeParams: true });
/**
 * @typedef {Object} ItemAndItemThingGroupResult
 * @property {Item} ItemThingGroup - The Parameter object.
 * @property {ItemThingGroup} ItemThingGroup - The Vendor object.
 */
/**
 * This is a router which is used to perform a create operation on Item and return Item and Item Thing Group in response.
 *
 * @function
 * @name POST /api/item/create/one
 *
 * @property {string} name - The name of the item. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult} - Express Response object includes Item and Item Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let { item, itemThingGroup, communicationPolicy, itemParamConfigurations } = await (0, ctrl_item_1.handleItemCreate)(req.body, req.organization.id);
        if (communicationPolicy && item) {
            await (0, services_1.srvcItemUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemUpdateVendor)(item.vendorId);
        }
        res.status(200).json({ data: { item, itemThingGroup, itemParamConfigurations }, message: "Item Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on Item and return it in response.
 *
 * :itemId should be replaced with the Id of the Item.
 *
 * @function
 * @name GET /api/item/read/one/:itemId
 *
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:itemId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info("Item Successfully Retrieved: " + req?.item?.id, {
            documentId: req?.item?.id,
            documentName: req?.item?.name,
            documentType: "ITEM",
            operation: "READ",
            ref: {
                organizationId: req?.item?.organizationId,
                vendorId: req?.item?.vendorId,
                itemTypeId: req?.item?.itemTypeId,
                communicationPolicyId: req?.item?.communicationPolicyId,
                gatewayId: req?.item?.gatewayId,
                isSecure: req?.item?.isSecure,
                isGateway: req?.item?.isGateway,
            },
        });
        res.status(200).json({ data: req.item, message: "Item Type Policy Retrieved Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on Item and return it in response.
 *
 * :itemId should be replaced with the Id of the Item.
 *
 * @function
 * @name PATCH /api/item/update/one/:itemId
 *
 * @property {string | undefined} [name] - (Optional) The name of the item. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:itemId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemUpdate)())], async (req, res, next) => {
    try {
        if (!req.item)
            throw new errorHandler_1.ServerError("Invalid Item Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let resp = await (0, ctrl_item_1.handleItemUpdate)({ item: req.item, data: req.body });
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: resp.updatedItem.id,
                newDocument: resp.updatedItem,
                oldDocument: req.item,
                requestedUpdate: req.body,
                documentName: "ITEM",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: resp, message: "Item Type Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/*
 * Protected Delete Route
 */
/*
 * Protected Delete Route
 */
/**
 * This is a router which is used to perform a delete operation on Item and return it in response.
 *
 * ":itemId" should be replaced with the Id of the Item.
 *
 * @function
 * @name DELETE /api/item/delete/one/:itemId
 *
 * @return {Item} - Express Response object includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:itemId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemDelete)())], async (req, res, next) => {
    try {
        if (!req.item)
            throw new errorHandler_1.ServerError("Could not find Item. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        if (req.item.Devices.length > 0) {
            throw new errorHandler_1.ServerError("This Item has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        }
        let item = await (0, services_1.srvcItemDelete)({ where: { id: req.item?.id } });
        if (item.isGateway && item.gatewayId) {
            await (0, srvc_gateway_1.srvcGatewayUpdate)({
                where: {
                    id: item.gatewayId,
                },
                data: {
                    primaryItemId: {
                        unset: true,
                    },
                },
            });
        }
        if (item && req.organization) {
            await (0, services_1.srvcItemUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemUpdateVendor)(item.vendorId);
        }
        serverLogger_1.serverLogger.info("Item Successfully Deleted: " + item?.id, {
            documentId: item?.id,
            documentName: item?.name,
            documentType: "ITEM",
            operation: "DELETE",
            ref: {
                organizationId: item?.organizationId,
                vendorId: item?.vendorId,
                itemTypeId: item?.itemTypeId,
                communicationPolicyId: item?.communicationPolicyId,
                gatewayId: item?.gatewayId,
                isSecure: item?.isSecure,
                isGateway: item?.isGateway,
            },
        });
        res.status(200).json({ data: item, message: "Item Type Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Items and return array of Item and Item Thing Group in response.
 *
 * @function
 * @name POST /api/item/create/many
 *
 * @property {object[]} data - The array of item input object.
 * @property {string} data[].name - The name of the item. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {ItemAndItemThingGroupResult[]} - Express Response array of objects includes Item and Item Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemsCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_item_1.handleItemCreateMany)(req.body.data, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw new errorHandler_1.ServerError("No ItemTypes were created, something went wrong.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let vendorIds = [...new Set(response.map((e) => e.value.item.vendorId).filter((e) => e !== null || e !== undefined))];
        if (req.organization && vendorIds.length !== 0) {
            await (0, services_1.srvcItemUpdateOrganization)(req.organization);
            await Promise.all(vendorIds.map(async (e) => {
                return await (0, services_1.srvcItemUpdateVendor)(e);
            }));
        }
        res.status(200).json({ data: resp, message: "Items Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Item and return it in response.
 *
 * @function
 * @name POST /api/item/read/many
 *
 * @property {object} where - The condition object for querying records with item fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemsReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let items = await (0, services_1.srvcItemReadMany)({
            where: { ...req.body.where, organizationId: req.organization?.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(items), 90);
        serverLogger_1.serverLogger.info("Items Successfully Retrieved.", {
            documentType: "ITEM",
            operation: "READMANY",
            context: {
                query: JSON.stringify({
                    where: { ...req.body.where, organizationId: req.organization?.id },
                    select: req.body.select,
                    orderBy: req.body.orderBy,
                    skip: req.body.skip,
                    take: req.body.take,
                }),
            },
        });
        res.status(200).json({ data: items, message: "Items Read Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Items and return array of Items in response.
 *
 * @function
 * @name PATCH /api/item/update/many
 *
 * @property {object[]} data - The array of item input object.
 * @property {string} data[].id - The Id of the item. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the item. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the item. Must be a string.
 * @property {string | undefined} [data[].itemCode] - (Optional) The item code name. Must be a non-empty string.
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
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemsUpdateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let updatedItems = await (0, ctrl_item_1.handleItemUpdateMany)({ data: req.body.data });
        if (updatedItems.documentStore && updatedItems.documentStore.length > 0)
            await (0, services_1.srvcRevisionCreateMany)({ data: updatedItems.documentStore });
        res.status(200).json({ data: updatedItems.items, message: "Items Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Items and return array of Items in response.
 *
 * @function
 * @name DELETE /api/item/delete/many
 *
 * @property {string[]} ids - Array of Item Ids to be deleted.
 *
 * @return {Item[]} - Express Response array of objects includes Item for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_item_1.validateItemsDeleteMany)())], async (req, res, next) => {
    try {
        let items = await (0, services_1.srvcItemReadManyById)(req.body.data.ids);
        if (items && items.length > 0) {
            items.forEach((e) => {
                if (e && e.Devices.length > 0) {
                    throw new errorHandler_1.ServerError(`Item: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
                }
            });
            let deletedItems = await (0, services_1.srvcItemDeleteMany)({ where: { id: { in: req.body.data.ids } } });
            deletedItems.map(async (item) => {
                if (item.isGateway && item.gatewayId) {
                    await (0, srvc_gateway_1.srvcGatewayUpdate)({
                        where: {
                            id: item.gatewayId,
                        },
                        data: {
                            primaryItemId: {
                                unset: true,
                            },
                        },
                    });
                }
            });
            let vendorIds = [...new Set(deletedItems.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined))];
            if (req.organization && vendorIds.length !== 0 && deletedItems.length !== 0) {
                await (0, services_1.srvcItemUpdateOrganization)(req.organization);
                await Promise.all(vendorIds.map(async (e) => {
                    return await (0, services_1.srvcItemUpdateVendor)(e);
                }));
            }
        }
        serverLogger_1.serverLogger.info("Items Successfully Deleted", {
            documentIds: req.body.data.ids,
            documentType: "ITEM",
            operation: "DELETEMANY",
        });
        res.status(200).json({ data: items, message: "Items Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a middleware to retrieve a Item by ID and attach it to the request object.
 *
 * @function
 * @name itemIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Item is not found.
 *
 */
router.param("itemId", async (req, res, next) => {
    try {
        let item = await (0, services_1.srvcItemReadById)(req.params.itemId);
        if (!item)
            throw new errorHandler_1.ServerError("Could not find the specified Item. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.item = item;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW0uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL2FwaS9ydHItaXRlbS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLHNEQUFtRTtBQUNuRSwrREFBaUk7QUFDakksa0RBWTZCO0FBQzdCLDBFQVNxRDtBQUdyRCxzRkFBcUU7QUFDckUsMERBQXlEO0FBQ3pELDBFQUF5RTtBQUN6RSxtRUFBcUU7QUFDckUsdUVBQTRGO0FBQzVGLHVFQUFvRTtBQUVwRTs7R0FFRztBQUVILE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7Ozs7R0FJRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQTBCRztBQUVILE1BQU0sQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsNkJBQWtCLEdBQUUsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ2pKLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxHQUFHLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHFEQUFxRCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUMxSSxJQUFJLEVBQUUsSUFBSSxFQUFFLGNBQWMsRUFBRSxtQkFBbUIsRUFBRSx1QkFBdUIsRUFBRSxHQUFHLE1BQU0sSUFBQSw0QkFBZ0IsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDbkksSUFBSSxtQkFBbUIsSUFBSSxJQUFJLEVBQUUsQ0FBQztZQUNqQyxNQUFNLElBQUEscUNBQTBCLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ25ELE1BQU0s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