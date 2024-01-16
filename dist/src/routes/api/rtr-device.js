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
 * This is a router which is used to perform a create one operation on Device and return it in response.
 *
 * @function
 * @name createOneDeviceAPIHandler
 * @memberof router
 * @param {{ name: string, communicationPolicyId: string, description?: string, deviceCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create/one", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDeviceCreate)())], async (req, res, next) => {
    try {
        let { device, components, connectionPolicy, certificate } = await (0, ctrl_device_1.handleDeviceCreate)(req.body, req);
        if (req.organization && device) {
            await (0, services_1.srvcDeviceUpdateOrganization)(req.organization);
            await (0, services_1.srvcDeviceUpdateProject)(device.projectId);
        }
        res.status(200).json({
            data: { device, components, connectionPolicy, certificate },
            message: "Device Created Successfully",
        });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router function for handling the retrieval of a single Device based on the provided deviceId.
 *
 * @function
 * @name readOneDeviceAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the update of a single Device based on the provided deviceId.
 *
 * @function
 * @name updateOneDeviceAPIHandler
 * @memberof router
 * @param {{ name?: string, communicationPolicyId?: string, description?: string, deviceCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the deletion of a single Device based on the provided deviceId.
 *
 * @function
 * @name deleteOneDeviceAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the creation of multiple Devices.
 *
 * @function
 * @name createManyDevicesAPIHandler
 * @memberof router
 * @param {{ name: string, communicationPolicyId: string, description?: string, deviceCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/create/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesCreateMany)())], async (req, res, next) => {
    try {
        if (req.body.data.length > 20) {
            throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
        }
        let resp = await (0, ctrl_device_1.handleDeviceCreateMany)({ data: req.body.data }, req);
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
 * This is a router function for handling the retrieval of multiple Devices.
 *
 * @function
 * @name readManyDevicesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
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
 * This is a router function for handling the update of multiple Devices.
 *
 * @function
 * @name updateManyDevicesAPIHandler
 * @memberof router
 * @param {{ name?: string, communicationPolicyId?: string, description?: string, deviceCode?: string, image?: string, isSecure?: boolean, metadata?: Record<string, any>, tags?: {key: string, value: string}[], componentCount?: number, parameterConfiguration?: { parameterId: string, pins?: number[], type?: "DEVICE" | "COMPONENT", componentNumber?: number}[] }[]} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/update/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesUpdateMany)())], async (req, res, next) => {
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
        await (0, services_1.srvcRevisionCreateMany)({ data: documentStore });
        res.status(200).json({ data: devices, message: "Devices Updated Successfully" });
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
/**
 * This is a router function for handling the deletion of multiple Devices.
 *
 * @function
 * @name deleteManyDevicesAPIHandler
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/delete/many", [mw_auth_1.default, (0, route_validations_1.sanitizeAndValidate)((0, rvs_device_1.validateDevicesDeleteMany)())], async (req, res, next) => {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWRldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9yb3V0ZXMvYXBpL3J0ci1kZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxtRUFNMkM7QUFDM0Msc0RBQW1FO0FBQ25FLGtEQVc2QjtBQUM3Qiw4RUFXdUQ7QUFFdkQsc0ZBQXFFO0FBQ3JFLDBEQUF5RDtBQUV6RCwwRUFBeUU7QUFDekUsdUVBQW9FO0FBRXBFOztHQUVHO0FBRUgsTUFBTSxNQUFNLEdBQUcsaUJBQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUVyRDs7Ozs7Ozs7Ozs7O0dBWUc7QUFDSCxNQUFNLENBQUMsSUFBSSxDQUFDLGFBQWEsRUFBRSxDQUFDLGlCQUFjLEVBQUUsSUFBQSx1Q0FBbUIsRUFBQyxJQUFBLGlDQUFvQixHQUFFLENBQUMsQ0FBQyxFQUFFLEtBQUssRUFBRSxHQUFZLEVBQUUsR0FBYSxFQUFFLElBQWtCLEVBQUUsRUFBRTtJQUNuSixJQUFJLENBQUM7UUFDSixJQUFJLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxnQkFBZ0IsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsZ0NBQWtCLEVBQUMsR0FBRyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsQ0FBQztRQUNwRyxJQUFJLEdBQUcsQ0FBQyxZQUFZLElBQUksTUFBTSxFQUFFLENBQUM7WUFDaEMsTUFBTSxJQUFBLHVDQUE0QixFQUFDLEdBQUcsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUNyRCxNQUFNLElBQUEsa0NBQXVCLEVBQUMsTUFBTSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQ2pELENBQUM7UUFDRCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQztZQUNwQixJQUFJLEVBQUUsRUFBRSxNQUFNLEVBQUUsVUFBVSxFQUFFLGdCQUFnQixFQUFFLFdBQVcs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