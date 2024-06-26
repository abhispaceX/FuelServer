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
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
        next(err);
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
        serverLogger_1.serverLogger.info("Device Successfully Read: " + req?.device?.id, {
            documentId: req?.device?.id,
            documentName: req?.device?.deviceName,
            documentType: "DEVICE",
            operation: "READ",
            ref: {
                id: req?.device?.id,
                itemId: req?.device?.itemId,
                deviceStatus: req?.device?.deviceStatus,
                provisionState: req?.device?.provisionState,
                organizationId: req?.device?.organizationId,
                projectId: req?.device?.projectId,
            },
        });
        res.status(200).json({ data: req.device, message: "Device Retrieved Successfully" });
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Device Id, Could not find Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Device Id, Could not find Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Device Id, Could not find Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
        next(err);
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
            serverLogger_1.serverLogger.info("Device Successfully Deleted: " + device.id, {
                documentId: device.id,
                documentName: device.deviceName,
                documentType: "DEVICE",
                operation: "DELETE",
                ref: {
                    id: device.id,
                    itemId: device.itemId,
                    deviceStatus: device.deviceStatus,
                    provisionState: device.provisionState,
                    organizationId: device.organizationId,
                    projectId: device.projectId,
                },
            });
            res.status(200).json({ data: device, message: "Device Deleted Successfully" });
        }
        else {
            throw new errorHandler_1.ServerError("Device Could not be Deleted, de-provision this device before running a delete operation.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT, { deviceId: req.device?.id });
        }
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Max Limit Breach: No More than 20 Documents can be created at one time.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (!req.organization)
            throw new errorHandler_1.ServerError("Could not find Organization. Invalid Read operation", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let resp = await (0, ctrl_device_1.handleDeviceCreateMany)({ data: req.body.data }, req.organization.id);
        const response = resp.filter((res) => res.status === "fulfilled");
        if (!response)
            throw new errorHandler_1.ServerError("No ItemTypes were created, something went wrong.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
        next(err);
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
            where: { ...req.body.where, organizationId: req.organization?.id },
            select: req.body.select,
            orderBy: req.body.orderBy,
            skip: req.body.skip,
            take: req.body.take,
        });
        serverLogger_1.serverLogger.info("Device Successfully Retrieved", {
            documentType: "DEVICE",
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
        res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices), 120);
        res.status(200).json({ data: devices, message: "Devices Read Successfully" });
    }
    catch (err) {
        next(err);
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
            try {
                let device = await (0, services_1.srvcDeviceReadById)(e.id);
                if (!device)
                    throw new errorHandler_1.ServerError("Could not find the specified Device. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
            }
            catch (err) {
                (0, errorHandler_1.handleError)({ err, shouldLog: true, shouldThrow: true });
            }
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
        next(err);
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
            throw new errorHandler_1.ServerError("Cannot run this operation, One or more of the devices, are provisioned. DeProvision these devices first.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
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
        serverLogger_1.serverLogger.info("Device Successfully Retrieved", {
            documentIds: req.body.data.ids,
            documentType: "DEVICE",
            operation: "READMANY",
        });
        res.status(200).json({ data: deletedDevices, message: "Devices Deleted Successfully" });
    }
    catch (err) {
        next(err);
    }
});
router.patch("/update/one/:deviceId/:componentId", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateComponentUpdate)())], async (req, res, next) => {
    try {
        if (!req.device)
            throw new errorHandler_1.ServerError("Invalid Device Id, Could not find Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (!req.component)
            throw new errorHandler_1.ServerError("Invalid Component Id, Could not find Component.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (req.component.deviceId !== req.device?.id)
            throw new errorHandler_1.ServerError("Component does not belongs to the provided Device. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        let updatedComponent = await (0, ctrl_device_1.handleComponentUpdate)(req.component, req.body);
        await (0, services_1.srvcRevisionCreate)({
            data: {
                documentId: updatedComponent.id,
                newDocument: updatedComponent,
                oldDocument: req.device,
                requestedUpdate: req.body,
                documentName: "COMPONENT",
                accountId: req.account?.id,
            },
        });
        res.status(200).json({ data: updatedComponent, message: "Component Updated Successfully" });
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Could not find the specified Device. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("componentId", async (req, res, next) => {
    try {
        let component = await (0, services_1.srvcComponentReadById)(req.params.componentId);
        if (!component)
            throw new errorHandler_1.ServerError("Could not find the specified Component. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        else {
            req.component = component;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWRldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1kZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxtRUFPMkM7QUFDM0Msc0RBQW1FO0FBQ25FLGtEQWE2QjtBQUM3Qiw4RUFZdUQ7QUFFdkQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUN6RCwwRUFBeUU7QUFDekUsdUVBQTRGO0FBQzVGLHVFQUFvRTtBQUVwRTs7R0FFRztBQUVILE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7QUFFckQ7Ozs7Ozs7O0dBUUc7QUFFSDs7Ozs7Ozs7Ozs7Ozs7OztHQWdCRztBQUNILE1BQU0sQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFLENBQUMsaUJBQWMsRUFBRSxJQUFBLHVDQUFtQixFQUFDLElBQUEsaUNBQW9CLEdBQUUsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLEdBQVksRUFBRSxHQUFhLEVBQUUsSUFBa0IsRUFBRSxFQUFFO0lBQ25KLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxHQUFHLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHFEQUFxRCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUMxSSxJQUFJLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxnQkFBZ0IsRUFBRSxHQUFHLE1BQU0sSUFBQSxnQ0FBa0IsRUFBQyxHQUFHLENBQUMsSUFBSSxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDdkcsSUFBSSxHQUFHLENBQUMsWUFBWSxJQUFJLE1BQU0sRUFBRSxDQUFDO1lBQ2hDLE1BQU0sSUFBQSx1Q0FBNEIsRUFBQyxHQUFHLENBQUMsWUFBWSxDQUFDLENBQUM7WUFDckQsTUFBTSxJQUFBLGtDQUF1QixFQUFDLE1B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