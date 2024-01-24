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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Create operation");
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreate)(req.body, req.organization.id);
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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Update operation");
        if (!req.itemType)
            throw new Error("Invalid Item Type Id");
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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Create Many operation");
        let resp = await (0, ctrl_itemType_1.handleItemTypeCreateMany)(req.body.data, req.organization.id);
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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Update Many operation");
        let documentStore = [];
        let itemTypes = (await Promise.allSettled(req.body.data.map(async (e) => {
            let itemType = await (0, services_1.srvcItemTypeReadById)(e.id);
            if (!itemType)
                throw new Error("Could not find the specified ItemType. Check your url parameters.");
            let updatedItemType = await (0, ctrl_itemType_1.handleItemTypeUpdate)({
                itemType: itemType,
                data: e,
            }, req.organization.id);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWl0ZW1UeXBlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy9hcGkvcnRyLWl0ZW1UeXBlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQTs7R0FFRzs7Ozs7QUFFSCxzREFBbUU7QUFDbkUsdUVBQTJIO0FBQzNILGtEQWE2QjtBQUM3QixrRkFTeUQ7QUFHekQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsMEVBQXlFO0FBQ3pFLHVFQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDOzs7O0dBSUc7QUFFSDs7Ozs7Ozs7Ozs7Ozs7O0dBZUc7QUFFSCxNQUFNLENBQUMsSUFBSSxDQUNWLGFBQWEsRUFDYixDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLHFDQUFzQixHQUFFLENBQUMsQ0FBQyxFQUMvRCxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDekQsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx1REFBdUQsQ0FBQyxDQUFDO1FBQ2hHLElBQUksSUFBSSxHQUFHLE1BQU0sSUFBQSxvQ0FBb0IsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDckUsSUFBSSxHQUFHLENBQUMsWUFBWSxJQUFJLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNyQyxNQUFNLElBQUEseUNBQThCLEVBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBQ3ZELE1BQU0sSUFBQSxtQ0FBd0IsRUFBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDN0MsQ0FBQztRQUNELEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFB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