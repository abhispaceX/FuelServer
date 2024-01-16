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
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreate)(req.body, req);
        if (req.organization && resp.vendor) {
            await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemTypeUpdateVendor)(resp.vendor);
        }
        res.status(200).json({ data: resp.itemType, message: "Item Type Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        res.status(200).json({ data: req.itemType, message: "Item Type Policy Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        if (!req.itemType)
            throw new Error("Invalid Item Type Id");
        let updatedItemType = await (0, ctrl_itemType_1.handleItemTypeUpdate)({
            itemType: req.itemType,
            data: req.body,
        }, req);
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
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        let _itemType = await prisma_1.mongo.itemType.findFirstOrThrow({
            where: { id: req.itemType.id },
            select: { vendorId: true, CommunicationPolicies: true, Items: true },
        });
        if (_itemType.CommunicationPolicies.length > 0 || _itemType.Items.length > 0) {
            throw new Error("This ItemType has Dependencies that need to be removed before it can be deleted. Delete or update the Communication Policies or Items associated with this ItemType.");
        }
        let vendor = await (0, services_1.srvcVendorReadById)(_itemType.vendorId);
        let itemType = await (0, services_1.srvcItemTypeDelete)({ where: { id: req.itemType?.id } });
        if (vendor && itemType && req.organization) {
            await (0, services_1.srvcItemTypeUpdateOrganization)(req.organization);
            await (0, services_1.srvcItemTypeUpdateVendor)(vendor);
        }
        res.status(200).json({ data: itemType, message: "Item Type Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreateMany)(req.body.data, req);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new Error("No ItemTypes were created, something went wrong."),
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
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
            throw new Error("Could not find Organization. Invalid Read operation");
        let itemTypes = await (0, services_1.srvcItemTypeReadMany)({
            where: { ...req.body.where, vendorId: { in: req.organization?.VendorIds }, organizationId: req.organization.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes), 90);
        res.status(200).json({ data: itemTypes, message: "ItemTypes Read Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
        let documentStore = [];
        let itemTypes = (await Promise.allSettled(req.body.data.map(async (e) => {
            let itemType = await (0, services_1.srvcItemTypeReadById)(e.id);
            if (!itemType)
                throw new Error("Could not find the specified ItemType. Check your url parameters.");
            let updatedItemType = await (0, ctrl_itemType_1.handleItemTypeUpdate)({
                itemType: itemType,
                data: e,
            }, req);
            documentStore.push({
                documentId: updatedItemType.id,
                newDocument: updatedItemType,
                oldDocument: itemType,
                requestedUpdate: e,
                documentName: "ITEMTYPE",
                accountId: req.account?.id,
            });
            return updatedItemType;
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
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
            throw new Error("Could not find Organization. Invalid Read operation");
        let itemTypes = await prisma_1.mongo.itemType.findMany({
            where: { id: { in: req.body.data.ids }, organizationId: req.organization.id },
            include: { CommunicationPolicies: true, Items: true },
        });
        if (itemTypes && itemTypes.length > 0) {
            itemTypes.map((e) => {
                if (e.CommunicationPolicies.length > 0 || e.Items.length > 0) {
                    throw new Error(`ItemType: ${e.name} has Dependencies that need to be removed before it can be deleted. Delete or update the Items or Communication Policies associated with this ItemType.`);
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
            res.status(200).json({ data: itemTypes, message: "ItemTypes Deleted Successfully" });
        }
        else
            throw new Error("No Item Types found with these ids.");
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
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
            throw new Error("Could not find the specified ItemType. Check your url parameters.");
        else {
            req.itemType = itemType;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified ItemType. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW1UeXBlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWl0ZW1UeXBlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxzREFBbUU7QUFDbkUsdUVBQTJIO0FBQzNILGtEQWE2QjtBQUM3QixrRkFTeUQ7QUFHekQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsMEVBQXlFO0FBQ3pFLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDOzs7O0dBSUc7QUFFSDs7Ozs7Ozs7Ozs7Ozs7O0dBZUc7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUNWLGFBQWEsRUFDYixDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLHFDQUFzQixHQUFFLENBQUMsQ0FBQyxFQUMvRCxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLG9DQUFvQixFQUFDLEdBQUcsQ0FBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLENBQUM7UUFDckQsSUFBSSxHQUFHLENBQUMsWUFBWSxJQUFJLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNyQyxNQUFNLElBQUEseUNBQThCLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ3ZELE1BQU0sSUFBQSxtQ0FBd0IsRUFBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDN0MsQ0FBQztRQUNELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEVBQUUsSUFBSSxFQUFFLElBQUksQ0FBQyxRQUFRLEVBQUUsT0FBTyxFQUFFLGdDQUFnQyxFQUFFLENBQUMsQ0FBQztJQUMxRixDQUFDO0lBQUMsT0FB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