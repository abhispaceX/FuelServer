"use strict";
/**
 * This file contains routes related to Item API router
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ctrl_itemType_1 = require("../../controllers/api/ctrl-itemType");
const services_1 = require("../../data/services");
const rvs_itemType_1 = require("../../middleware/route-validations/rvs-itemType");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const prisma_1 = require("../../data/prisma");
const route_validations_1 = require("../../middleware/route-validations");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
/**
 * @typedef {Object} ItemTypeAndThingTypeResult
 * @property {ItemType} ItemType - The Parameter object.
 * @property {ThingType} ThingType - The Vendor object.
 */
/**
 * This is a router which is used to perform a create operation on ItemType and return ItemType and ThingType in response.
 *
 * @function
 * @name POST /api/itemType/create/one
 *
 * @property {string} name - The name of the itemType. Must be a non-empty string.
 * @property {string} organizationId - The Organization ID associated with the itemType. Must be a non-empty string.
 * @property {string} vendorId - The vendor ID associated with the itemType. Must be a non-empty string.
 * @property {string} [description] - (Optional) Description of the itemType.
 * @property {string[]} [parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemTypeAndThingTypeResult} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypeCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Create operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreate)(req.body, req.organization.id);
        if (req.organization && resp.vendor) {
            await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemTypeUpdateVendor)(resp.vendor);
        }
        res.status(200).json({ data: resp.itemType, message: "Item Type Created Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name GET /api/itemType/read/one/:itemTypeId
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:itemTypeId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypeRead)())], async (req, res, next) => {
    try {
        serverLogger_1.serverLogger.info("ItemType Successfully Read: " + req?.itemType?.id, {
            documentId: req?.itemType?.id,
            documentName: req?.itemType?.name,
            documentType: "ITEM_TYPE",
            operation: "READ",
            ref: { organizationId: req?.itemType?.organizationId, vendorId: req?.itemType?.vendorId },
        });
        res.status(200).json({ data: req.itemType, message: "Item Type Policy Retrieved Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name PATCH /api/itemType/update/one/:itemTypeId
 *
 * @property {string} [name] - The name of the itemType. Must be a non-empty string.
 * @property {string} [description] - (Optional) Description of the itemType.
 * @property {string[]} [parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:itemTypeId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypeUpdate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Update operation", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (!req.itemType)
            throw new errorHandler_1.ServerError("Invalid Item Type Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let updatedItemType = await (0, ctrl_itemType_1.handleItemTypeUpdate)({
            itemType: req.itemType,
            data: req.body,
        }, req.organization.id);
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: updatedItemType.id,
                newDocument: updatedItemType,
                oldDocument: req.itemType,
                requestedUpdate: req.body,
                documentName: "ITEMTYPE",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: updatedItemType, message: "Item Type Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a delete operation on ItemType and return it in response.
 * :itemTypeId should be replaced with the Id of the ItemType.
 *
 * @function
 * @name DELETE /api/itemType/delete/one/:itemTypeId
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:itemTypeId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypeDelete)())], async (req, res, next) => {
    try {
        if (!req.itemType)
            throw new errorHandler_1.ServerError("Could not find ItemType. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        if (req.itemType.CommunicationPolicies.length > 0 || req.itemType.Items.length > 0) {
            throw new errorHandler_1.ServerError("This ItemType has Dependencies that need to be removed before it can be deleted. Delete or update the Communication Policies or Items associated with this ItemType.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        }
        let vendor = await (0, services_1.srvcVendorReadById)(req.itemType.vendorId);
        let itemType = await (0, services_1.srvcItemTypeDelete)({ where: { id: req.itemType?.id } });
        if (vendor && itemType && req.organization) {
            await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemTypeUpdateVendor)(vendor);
        }
        serverLogger_1.serverLogger.info("ItemType Successfully Deleted: " + itemType?.id, {
            documentId: itemType?.id,
            documentName: itemType?.name,
            documentType: "ITEM_TYPE",
            operation: "DELETE",
            ref: { organizationId: itemType?.organizationId, vendorId: itemType?.vendorId },
        });
        res.status(200).json({ data: itemType, message: "Item Type Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a create operation on multiple ItemType and return ItemType and ThingType in response.
 *
 * @function
 * @name POST /api/itemType/create/many
 *
 * @property {object[]} body - The array of itemType input object.
 * @property {string} data[].name - The name of the itemType. Must be a non-empty string.
 * @property {string} data[].organizationId - The Organization ID associated with the itemType. Must be a non-empty string.
 * @property {string} data[].vendorId - The vendor ID associated with the itemType. Must be a non-empty string.
 * @property {string} [data[].description] - (Optional) Description of the itemType.
 * @property {string[]} [data[].parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemTypeAndThingTypeResult[]} - Express Response object includes Parameter and Vendor for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Create Many operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreateMany)(req.body.data, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new errorHandler_1.ServerError("No ItemTypes were created, something went wrong.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT),
                data: resp,
            };
        let vendors = [...new Set(response.map((e) => e.value.vendor).filter((e) => e !== null || e !== undefined))];
        if (req.organization && vendors.length !== 0) {
            await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
            await Promise.all(vendors.map(async (e) => {
                return await (0, services_1.srvcItemTypeUpdateVendor)(e);
            }));
        }
        res.status(200).json({ data: resp, message: "ItemTypes Create Request Sent Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a read operation on multiple ItemType and return it in response.
 *
 * @function
 * @name POST /api/itemType/read/many
 *
 * @property {object} where - The condition object for querying records with itemType fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {ItemType[]} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypesReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let itemTypes = await (0, services_1.srvcItemTypeReadMany)({
            where: { ...req.body.where, organizationId: req.organization.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes), 90);
        serverLogger_1.serverLogger.info("ItemTypes Successfully Read", {
            documentType: "ITEM_TYPE",
            operation: "READMANY",
            context: {
                query: JSON.stringify({
                    where: { ...req.body.where, organizationId: req.organization.id },
                    select: req.body.select,
                    orderBy: req.body.orderBy,
                    skip: req.body.skip,
                    take: req.body.take,
                }),
            },
        });
        res.status(200).json({ data: itemTypes, message: "ItemTypes Read Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a update operation on multiple ItemType and return ItemType in response.
 *
 * @function
 * @name PATCH /api/itemType/update/many
 *
 * @property {object[]} body - The array of itemType input object.
 * @property {string} data[].id - The id of the itemType. Must be a non-empty string.
 * @property {string} data[].name - The name of the itemType. Must be a non-empty string.
 * @property {string} [data[].description] - (Optional) Description of the itemType.
 * @property {string[]} [data[].parameterIds] - (Optional) Parameter IDs associated with the itemType.
 *
 * @return {ItemType[]} - Express Response object includes itemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypesUpdateMany)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Update Many operation", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let documentStore = [];
        let itemTypes = (await Promise.allSettled(req.body.data.map(async (e) => {
            try {
                let itemType = await (0, services_1.srvcItemTypeReadById)(e.id);
                if (!itemType)
                    throw new errorHandler_1.ServerError("Could not find the specified ItemType. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                let updatedItemType = await (0, ctrl_itemType_1.handleItemTypeUpdate)({
                    itemType: itemType,
                    data: e,
                }, req.organization.id);
                documentStore.push({
                    documentId: updatedItemType.id,
                    newDocument: updatedItemType,
                    oldDocument: itemType,
                    requestedUpdate: e,
                    documentName: "ITEM_TYPE",
                    accountId: req.account?.id,
                });
                return updatedItemType;
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
        }))).map((itemType) => {
            if (itemType.status === "rejected" && itemType.reason) {
                itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
            }
            return itemType;
        });
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: itemTypes, message: "ItemTypes Updated Successfully" });
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple ItemType and return it in response.
 *
 * @function
 * @name DELETE /api/itemType/delete/many
 *
 * @property {string[]} ids - Array of ItemType Ids to be deleted.
 *
 * @return {ItemType} - Express Response object includes ItemType for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_itemType_1.validateItemTypesDeleteMany)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
        let itemTypes = await prisma_1.mongo.itemType.findMany({
            where: { id: { in: req.body.data.ids }, organizationId: req.organization.id },
            include: { CommunicationPolicies: true, Items: true },
        });
        if (itemTypes && itemTypes.length > 0) {
            itemTypes.map((e) => {
                if (e.CommunicationPolicies.length > 0 || e.Items.length > 0) {
                    throw new errorHandler_1.ServerError(`ItemType: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`, errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
                }
                else
                    return e;
            });
            let deletedItemTypes = await (0, services_1.srvcItemTypeDeleteMany)({ where: { id: { in: req.body.data.ids } } });
            let vendorIds = [...new Set(deletedItemTypes.map((e) => e.vendorId).filter((e) => e !== null || e !== undefined))];
            let vendors = await (0, services_1.srvcVendorReadManyById)(vendorIds);
            if (req.organization && vendors.length !== 0 && deletedItemTypes.length !== 0) {
                await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
                await Promise.all(vendors.map(async (e) => {
                    return await (0, services_1.srvcItemTypeUpdateVendor)(e);
                }));
            }
            serverLogger_1.serverLogger.info("ItemTypes Successfully Deleted", {
                documentIds: req.body.data.ids,
                documentType: "ITEM_TYPE",
                operation: "DELETEMANY",
            });
            res.status(200).json({ data: itemTypes, message: "ItemTypes Deleted Successfully" });
        }
        else
            throw new errorHandler_1.ServerError("No Item Types found with these ids.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
    }
    catch (err) {
        next(err);
    }
});
/**
 * This is a middleware to retrieve a ItemType by ID and attach it to the request object.
 *
 * @function
 * @name itemTypeIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {{id: string, name: string, vendorId: string, organizationId: string, description?: string, parameterIds: string[], Parameters: { id: string, name: string, value?: any | null, type: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON", pinCount?: number | null, pinType?: "DIGITAL" | "ANALOG" | null, vendorId: string, itemTypeIds: string[], messagingPolicyIds: string[], createdAt: Date, updatedAt: Date}[], Items: Item[], CommunicationPolicies: {id: string, name: string, itemTypeId: string, version?: number | null, protocol: "WEBSOCKET" | "MQTT" | "HTTP" | "OCPP" | "ZIGBEE" | "BLEMESH", isFirmwareControlled?: boolean | null, createdAt: Date, updatedAt: Date}[], createdAt: Date, updatedAt: Date}} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified ItemType is not found.
 *
 */
router.param("itemTypeId", async (req, res, next) => {
    try {
        let itemType = await (0, services_1.srvcItemTypeReadById)(req.params.itemTypeId);
        if (!itemType)
            throw new errorHandler_1.ServerError("Could not find the specified ItemType. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.itemType = itemType;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW1UeXBlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWl0ZW1UeXBlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxzREFBbUU7QUFDbkUsdUVBQTJIO0FBQzNILGtEQVk2QjtBQUM3QixrRkFTeUQ7QUFHekQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsMEVBQXlFO0FBRXpFLHVFQUE0RjtBQUM1Rix1RUFBb0U7QUFFcEUsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztBQUVoQzs7OztHQUlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7OztHQWVHO0FBRUgsTUFBTSxDQUFDLElBQUksQ0FDVixhQUFhLEVBQ2IsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxxQ0FBc0IsR0FBRSxDQUFDLENBQUMsRUFDL0QsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ3pELElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxHQUFHLENBQUMsWUFBWTtZQUNwQixNQUFNLElBQUksMEJBQVcsQ0FBQyx1REFBdUQsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDdEgsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLG9DQUFvQixFQUFDLEdBQUcsQ0FBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLFlBQVksQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNyRSxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ3JDLE1BQU0sSUFBQSx5Q0FBOEIsRUFBQyxHQUFHLENBQUMsWUFBWSxDQUFDLENBQUM7WUFDdkQsTUFBTSxJQUFBLG1DQUF3QixFQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUM3QyxDQUFDO1FBQ0Qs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