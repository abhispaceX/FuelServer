"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_device_1 = require("../../controllers/api/ctrl-device");
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const rvs_device_1 = require("../../middleware/route-validations/rvs-device");
const mw_auth_1 = __importDefault(require("../../middleware/authentication/mw-auth"));
const mw_cache_1 = require("../../data/caching/mw-cache");
const route_validations_1 = require("../../middleware/route-validations");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * This file contains routes related to Device API router
 */
const router = express_1.default.Router({ mergeParams: true });
/**
 * @typedef {Object} CreateDeviceReturn
 * @property {Device} Device - The Device object.
 * @property {Components} Components - The Component objects.
 * @property {ActionTemplates} ActionTemplates - The Parameter objects.
 * @property {ConnectionPolicy} ConnectionPolicy - The Vendor object.
 * @property {Certificate} Certificate - The Vendor object.
 *
 */
/**
 * This is a router which is used to perform a create operation on Device and return Device and its Components, ActionTemplates, ConnectionPolicy, Certificate in response.
 *
 * @function
 * @name POST /api/device/create/one
 *
 * @property {string} deviceName - The name of the device. Must be a non-empty string.
 * @property {string} itemId - The ID of the associated item. Must be a non-empty string and a valid MongoDB ID.
 * @property {string} projectId - The ID of the associated project. Must be a non-empty string and a valid PostgreSQL ID.
 * @property {string} serialNumber - The serial number of the device. Must be a non-empty string.
 * @property {object} [metadata] - (Optional) The metadata for the device. Must be an object and not empty.
 * @property {string} [locationId] - (Optional) The ID of the associated location. Must be a string, not empty, and a valid PostgreSQL ID.
 *
 * @return {CreateDeviceReturn} - Express Response object includes Device and its Components, ActionTemplates, ConnectionPolicy, Certificate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceCreate)())], async (req, res, next) => {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let { device, components, connectionPolicy } = await (0, ctrl_device_1.handleDeviceCreate)(req.body, req.organization.id);
        if (req.organization && device) {
            await (0, services_1.srvcDeviceUpdateOrganization)(req.organization);
            await (0, services_1.srvcDeviceUpdateProject)(device.projectId);
        }
        res.status(200).json({
            data: { device, components, connectionPolicy },
            message: "Device Created Successfully",
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on Device and return it in response.
 *
 * ":deviceId" should be replaced with the Id of the Device.
 *
 * @function
 * @name GET /api/device/read/one/:deviceId
 *
 * @return {Device} - Express Response object includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.get("/read/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceRead)())], async (req, res, next) => {
    try {
        res.status(200).json({ data: req.device, message: "Device Retrieved Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform an update operation on Device and return it in response.
 *
 * ":deviceId" should be replaced with the Id of the Device.
 *
 * @function
 * @name PATCH /api/device/update/one/:deviceId
 *
 * @property {string} [deviceName] - (Optional) The name of the device. Must be a non-empty string.
 * @property {string} [projectId] - (Optional) The ID of the associated project. Must be a non-empty string and a valid PostgreSQL ID.
 * @property {object} [metadata] - (Optional) The metadata for the device. Must be an object and not empty.
 * @property {string} [locationId] - (Optional) The ID of the associated location. Must be a string, not empty, and a valid PostgreSQL ID.
 * @property {string} [provisionState] - (Optional) The provision state of the device. Must be a string, not empty, and one of the valid provision states (e.g., "PROVISIONED", "DEPROVISIONED", etc.).
 * @property {string} [deviceStatus] - (Optional) The status of the device. Must be a string, not empty, and one of the valid device states (e.g., "ACTIVE", "INACTIVE", etc.).
 *
 * @return {Device} - Express Response object includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceUpdate)())], async (req, res, next) => {
    try {
        if (!req.device)
            throw new Error("Invalid Device Id, Could not find Device.");
        let updatedDevice = await (0, ctrl_device_1.handleDeviceUpdate)({ device: req.device, data: req.body });
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: updatedDevice.id,
                newDocument: updatedDevice,
                oldDocument: req.device,
                requestedUpdate: req.body,
                documentName: "DEVICE",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: updatedDevice, message: "Device Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a provision operation on Device and return it in response.
 *
 * ":deviceId" should be replaced with the Id of the Device.
 *
 * @function
 * @name PATCH /api/device/provision/one/:deviceId
 *
 * @return {Device} - Express Response object includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/provision/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceProvision)())], async (req, res, next) => {
    try {
        if (!req.device)
            throw new Error("Invalid Device Id, Could not find Device.");
        let provisionedDevice = await (0, ctrl_device_1.provisionDevice)(req.device);
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: provisionedDevice.id,
                newDocument: provisionedDevice,
                oldDocument: req.device,
                requestedUpdate: { provisionState: "COMPLETED" },
                documentName: "DEVICE",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: provisionedDevice, message: "Device Provisioned Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a deprovision operation on Device and return it in response.
 *
 * ":deviceId" should be replaced with the Id of the Device.
 *
 * @function
 * @name PATCH /api/device/deprovision/one/:deviceId
 *
 * @return {Device} - Express Response object includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/deprovision/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceDeProvision)())], async (req, res, next) => {
    try {
        if (!req.device)
            throw new Error("Invalid Device Id, Could not find Device.");
        let deProvisionedDevice = await (0, ctrl_device_1.deProvisionDevice)(req.device);
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: deProvisionedDevice.id,
                newDocument: deProvisionedDevice,
                oldDocument: req.device,
                requestedUpdate: { provisionState: "PENDING" },
                documentName: "DEVICE",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: deProvisionedDevice, message: "Device De-Provisioned Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/*
 * Protected Delete Route
 */
/**
 * This is a router which is used to perform a delete operation on Device and return it in response.
 *
 * ":deviceId" should be replaced with the Id of the Device.
 *
 * @function
 * @name DELETE /api/device/delete/one/:deviceId
 *
 * @return {Device} - Express Response object includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/one/:deviceId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceDelete)())], async (req, res, next) => {
    try {
        if (req.device.provisionState !== "COMPLETED" && req.device.provisionState !== "IN_PROGRESS") {
            let device = await (0, services_1.srvcDeviceDelete)({ where: { id: req.device?.id } });
            if (device && req.organization) {
                await (0, services_1.srvcDeviceUpdateOrganization)(req.organization);
                await (0, services_1.srvcDeviceUpdateProject)(device.projectId);
            }
            res.status(200).json({ data: device, message: "Device Deleted Successfully" });
        }
        else {
            res.status(400).json({
                data: null,
                message: "Device Could not be Deleted, de-provision this device before running a delete operation.",
            });
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a create operation on multiple Devices and return Devices and its Components, ActionTemplates, ConnectionPolicies, Certificates in response.
 *
 * @function
 * @name POST /api/device/create/many
 *
 * @property {object[]} data - The array of device input object.
 * @property {string} data[].deviceName - The name of the device. Must be a non-empty string.
 * @property {string} data[].itemId - The ID of the associated item. Must be a non-empty string and a valid MongoDB ID.
 * @property {string} data[].projectId - The ID of the associated project. Must be a non-empty string and a valid PostgreSQL ID.
 * @property {string} data[].serialNumber - The serial number of the device. Must be a non-empty string.
 * @property {object} [metadata] - (Optional) The metadata for the device. Must be an object and not empty.
 * @property {string} [locationId] - (Optional) The ID of the associated location. Must be a string, not empty, and a valid PostgreSQL ID.
 *
 * @return {CreateDeviceReturn[]} - Express Response array of objects includes Device and its Components, ActionTemplates, ConnectionPolicy, Certificate for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        let resp = await (0, ctrl_device_1.handleDeviceCreateMany)({ data: req.body.data }, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw {
                status: 400,
                err: new Error("No ItemTypes were created, something went wrong."),
                data: resp,
            };
        let projectIds = [...new Set(response.map((e) => e.value.device.projectId).filter((e) => e !== null || e !== undefined))];
        if (req.organization && projectIds.length !== 0) {
            await (0, services_1.srvcDeviceUpdateOrganization)(req.organization);
            await Promise.all(projectIds.map(async (e) => {
                return await (0, services_1.srvcDeviceUpdateProject)(e);
            }));
        }
        res.status(200).json({ data: resp, message: "Devices Created Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a read operation on multiple Devices and return them in response.
 *
 * @function
 * @name POST /api/device/read/many
 *
 * @property {object} where - The condition object for querying records with device fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Device[]} - Express Response array of objects includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post("/read/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesReadMany)()), (0, mw_cache_1.cacheRoute)()], async (req, res, next) => {
    try {
        let devices = await (0, services_1.srvcDeviceReadMany)({
            where: { ...req.body.where, itemId: { in: req.organization?.ItemIds } },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices), 120);
        res.status(200).json({ data: devices, message: "Devices Read Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a update operation on multiple Devices and return them in response.
 *
 *
 * @function
 * @name PATCH /api/device/update/many/:deviceId
 *
 * @property {object[]} data - The array of device input object.
 * @property {string} data[].id - The id of the device. Must be a non-empty string.
 * @property {string} [data[].deviceName] - (Optional) The name of the device. Must be a non-empty string.
 * @property {string} [data[].projectId] - (Optional) The ID of the associated project. Must be a non-empty string and a valid PostgreSQL ID.
 * @property {object} [data[].metadata] - (Optional) The metadata for the device. Must be an object and not empty.
 * @property {string} [data[].locationId] - (Optional) The ID of the associated location. Must be a string, not empty, and a valid PostgreSQL ID.
 * @property {string} [data[].provisionState] - (Optional) The provision state of the device. Must be a string, not empty, and one of the valid provision states (e.g., "PROVISIONED", "DEPROVISIONED", etc.).
 * @property {string} [data[].deviceStatus] - (Optional) The status of the device. Must be a string, not empty, and one of the valid device states (e.g., "ACTIVE", "INACTIVE", etc.).
 *
 * @return {Device[]} - Express Response array of objects includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.patch("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesUpdateMany)())], async (req, res, next) => {
    try {
        let documentStore = [];
        let devices = (await Promise.allSettled(req.body.data.map(async (e) => {
            let device = await (0, services_1.srvcDeviceReadById)(e.id);
            if (!device)
                throw new Error("Could not find the specified Device. Check your url parameters.");
            let updatedDevice = await (0, ctrl_device_1.handleDeviceUpdate)({ device, data: e });
            documentStore.push({
                documentId: updatedDevice.id,
                newDocument: updatedDevice,
                oldDocument: device,
                requestedUpdate: e,
                documentName: "DEVICE",
                accountId: req.account?.id,
            });
            return updatedDevice;
        }))).map((device) => {
            if (device.status === "rejected" && device.reason) {
                device.reason = { message: device.reason.message, stack: device.reason.stack };
            }
            return device;
        });
        // await srvcRevisionCreateMany({ data: documentStore });
        res.status(200).json({ data: devices, message: "Devices Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router which is used to perform a delete operation on multiple Devices and return them in response.
 *
 * @function
 * @name DELETE /api/device/delete/many
 *
 * @property {string[]} ids - Array of Device Ids to be deleted.
 *
 * @return {Device[]} - Express Response array of objects includes Device for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.delete("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesDeleteMany)())], async (req, res, next) => {
    try {
        let devices = await (0, services_1.srvcDeviceReadMany)({ where: { id: { in: req.body.data.ids } } });
        if (!devices.every((e) => e.provisionState !== "COMPLETED" && e.provisionState !== "IN_PROGRESS"))
            throw new Error("Cannot run this operation, One or more of the devices, are provisioned. DeProvision these devices first.");
        let deletedDevices = await (0, services_1.srvcDeviceDeleteMany)({
            where: { id: { in: req.body.data.ids }, provisionState: { notIn: ["COMPLETED", "IN_PROGRESS"] } },
        });
        let projectIds = [...new Set(deletedDevices.map((e) => e.projectId).filter((e) => e !== null || e !== undefined))];
        if (req.organization && projectIds.length !== 0 && deletedDevices.length !== 0) {
            await (0, services_1.srvcDeviceUpdateOrganization)(req.organization);
            await Promise.all(projectIds.map(async (e) => {
                return await (0, services_1.srvcDeviceUpdateProject)(e);
            }));
        }
        res.status(200).json({ data: deletedDevices, message: "Devices Deleted Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a middleware to retrieve a Device by ID and attach it to the request object.
 *
 * @function
 * @name deviceIdMiddleware
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Device is not found.
 *
 */
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new Error("Could not find the specified Device. Check your url parameters.");
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWRldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1kZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxtRUFNMkM7QUFDM0Msc0RBQW1FO0FBQ25FLGtEQVc2QjtBQUM3Qiw4RUFXdUQ7QUFFdkQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCwwRUFBeUU7QUFDekUsdUVBQW9FO0FBRXBFOztHQUVHO0FBRUgsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUVyRDs7Ozs7Ozs7R0FRRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7O0dBZ0JHO0FBQ0gsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLEVBQUUsQ0FBQyxpQkFBYyxFQUFFLElBQUEsdUNBQW1CLEVBQUMsSUFBQSxpQ0FBb0IsR0FBRSxDQUFDLENBQUMsRUFBRSxLQUFLLEVBQUUsR0FBWSxFQUFFLEdBQWEsRUFBRSxJQUFrQixFQUFFLEVBQUU7SUFDbkosSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxxREFBcUQsQ0FBQyxDQUFDO1FBQzlGLElBQUksRUFBRSxNQUFNLEVBQUUsVUFBVSxFQUFFLGdCQUFnQixFQUFFLEdBQUcsTUFBTSxJQUFBLGdDQUFrQixFQUFDLEdBQUcsQ0FBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLFlBQVksQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN2RyxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksTUFBTSxFQUFFLENBQUM7WUFDaEMsTUFBTSxJQUFBLHVDQUE0QixFQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUNyRCxNQUFNLElBQUEsa0NBQXVCLEVBQUMsTUFBTSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQ2pELENBQUM7UUFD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