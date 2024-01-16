import {
	deProvisionDevice,
	handleDeviceCreate,
	handleDeviceCreateMany,
	handleDeviceUpdate,
	provisionDevice,
} from "../../controllers/api/ctrl-device";
import express, { NextFunction, Request, Response } from "express";
import {
	srvcDeviceCreateType,
	srvcDeviceDelete,
	srvcDeviceDeleteMany,
	srvcDeviceReadById,
	srvcDeviceReadByIdType,
	srvcDeviceReadMany,
	srvcDeviceUpdateOrganization,
	srvcDeviceUpdateProject,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
} from "../../data/services";
import {
	validateDeviceCreate,
	validateDeviceDeProvision,
	validateDeviceDelete,
	validateDeviceProvision,
	validateDeviceRead,
	validateDeviceUpdate,
	validateDevicesCreateMany,
	validateDevicesDeleteMany,
	validateDevicesReadMany,
	validateDevicesUpdateMany,
} from "../../middleware/route-validations/rvs-device";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../data/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * This file contains routes related to Device API router
 */

const router = express.Router({ mergeParams: true });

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
router.post("/create/one", [authMiddleware, sanitizeAndValidate(validateDeviceCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let { device, components, connectionPolicy, certificate } = await handleDeviceCreate(req.body, req);
		if (req.organization && device) {
			await srvcDeviceUpdateOrganization(req.organization);
			await srvcDeviceUpdateProject(device.projectId);
		}
		res.status(200).json({
			data: { device, components, connectionPolicy, certificate },
			message: "Device Created Successfully",
		});
	} catch (err) {
		serverLogger.error(err);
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

router.get(
	"/read/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			res.status(200).json({ data: req.device, message: "Device Retrieved Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.patch(
	"/update/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new Error("Invalid Device Id, Could not find Device.");
			let updatedDevice = await handleDeviceUpdate({ device: req.device!, data: req.body });
			await srvcRevisionCreate({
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
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/provision/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceProvision())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new Error("Invalid Device Id, Could not find Device.");
			let provisionedDevice = await provisionDevice(req.device!);
			await srvcRevisionCreate({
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
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

router.patch(
	"/deprovision/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceDeProvision())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new Error("Invalid Device Id, Could not find Device.");
			let deProvisionedDevice = await deProvisionDevice(req.device!);
			await srvcRevisionCreate({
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
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.delete(
	"/delete/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDeviceDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.device!.provisionState !== "COMPLETED" && req.device!.provisionState !== "IN_PROGRESS") {
				let device = await srvcDeviceDelete({ where: { id: req.device?.id } });
				if (device && req.organization) {
					await srvcDeviceUpdateOrganization(req.organization);
					await srvcDeviceUpdateProject(device.projectId);
				}
				res.status(200).json({ data: device, message: "Device Deleted Successfully" });
			} else {
				res.status(400).json({
					data: null,
					message: "Device Could not be Deleted, de-provision this device before running a delete operation.",
				});
			}
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.post(
	"/create/many",
	[authMiddleware, sanitizeAndValidate(validateDevicesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new Error("Max Limit Breach: No More than 20 Documents can be created at one time.");
			}
			let resp = await handleDeviceCreateMany({ data: req.body.data }, req);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						device: srvcDeviceCreateType;
				  }>[]
				| undefined;
			if (!response)
				throw {
					status: 400,
					err: new Error("No ItemTypes were created, something went wrong."),
					data: resp,
				};
			let projectIds = [...new Set(response.map((e) => e.value.device.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.organization && projectIds.length !== 0) {
				await srvcDeviceUpdateOrganization(req.organization);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			res.status(200).json({ data: resp, message: "Devices Created Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.post(
	"/read/many",
	[authMiddleware, sanitizeAndValidate(validateDevicesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let devices = await srvcDeviceReadMany({
				where: { ...req.body.where, itemId: { in: req.organization?.ItemIds } },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices), 120);
			res.status(200).json({ data: devices, message: "Devices Read Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.post(
	"/update/many",
	[authMiddleware, sanitizeAndValidate(validateDevicesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let documentStore: any[] = [];
			let devices = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						let device = await srvcDeviceReadById(e.id);
						if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
						let updatedDevice = await handleDeviceUpdate({ device, data: e });
						documentStore.push({
							documentId: updatedDevice.id,
							newDocument: updatedDevice,
							oldDocument: device,
							requestedUpdate: e,
							documentName: "DEVICE",
							accountId: req.account?.id,
						});
						return updatedDevice;
					})
				)
			).map((device) => {
				if (device.status === "rejected" && device.reason) {
					device.reason = { message: device.reason.message, stack: device.reason.stack };
				}
				return device;
			});
			await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: devices, message: "Devices Updated Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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

router.post(
	"/delete/many",
	[authMiddleware, sanitizeAndValidate(validateDevicesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let devices = await srvcDeviceReadMany({ where: { id: { in: req.body.data.ids } } });
			if (!devices.every((e) => e.provisionState !== "COMPLETED" && e.provisionState !== "IN_PROGRESS"))
				throw new Error("Cannot run this operation, One or more of the devices, are provisioned. DeProvision these devices first.");
			let deletedDevices = await srvcDeviceDeleteMany({
				where: { id: { in: req.body.data.ids }, provisionState: { notIn: ["COMPLETED", "IN_PROGRESS"] } },
			});
			let projectIds = [...new Set(deletedDevices.map((e) => e.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.organization && projectIds.length !== 0 && deletedDevices.length !== 0) {
				await srvcDeviceUpdateOrganization(req.organization);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			res.status(200).json({ data: deletedDevices, message: "Devices Deleted Successfully" });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ error: err, data: null });
		}
	}
);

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
		let device: srvcDeviceReadByIdType = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
	}
});

export default router;
