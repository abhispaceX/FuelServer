import {
	deProvisionDevice,
	handleComponentUpdate,
	handleDeviceCreate,
	handleDeviceCreateDuplicates,
	handleDeviceCreateMany,
	handleDeviceUpdate,
	provisionDevice,
} from "../../core/controllers/api/ctrl-device";
import express, { NextFunction, Request, Response } from "express";
import {
	srvcComponentReadById,
	srvcComponentReadByIdType,
	srvcDeviceCreateType,
	srvcDeviceDelete,
	srvcDeviceDeleteMany,
	srvcDeviceReadById,
	srvcDeviceReadByIdType,
	srvcDeviceReadMany,
	srvcDeviceUpdateCluster,
	srvcDeviceUpdateMany,
	srvcDeviceUpdateProject,
	srvcProjectReadById,
	srvcProjectReadByIdType,
	srvcProjectUpdate,
	srvcRevisionCreate,
	srvcSegmentUpdateMany,
	srvcSpaceUpdateMany,
} from "../../core/services";
import {
	validateComponentUpdate,
	validateDeviceCreate,
	validateDeviceCreateDuplicates,
	validateDeviceDeProvision,
	validateDeviceDelete,
	validateDeviceProjectUpdate,
	validateDeviceProvision,
	validateDeviceRead,
	validateDeviceUpdate,
	validateDevicesCreateMany,
	validateDevicesDeleteMany,
	validateDevicesReadMany,
	validateDevicesUpdateMany,
} from "../../middleware/route-validations/rvs-device";

import { handleAuthRouting } from "../../middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";

/**
 * This file contains routes related to Device API router
 */

const router = express.Router({ mergeParams: true });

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
router.post("/create/one", [handleAuthRouting, sanitizeAndValidate(validateDeviceCreate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let { device, components, connectionPolicy } = await handleDeviceCreate(req.body, req.cluster.id);
		if (req.cluster && device) {
			await srvcDeviceUpdateCluster(req.cluster);
			await srvcDeviceUpdateProject(device.projectId);
		}
		res.status(200).json({
			data: { device, components, connectionPolicy },
			message: "Device Created Successfully",
		});
	} catch (err) {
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

router.get(
	"/read/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Device Successfully Read: " + req?.device?.id, {
				documentId: req?.device?.id,
				documentName: req?.device?.deviceName,
				documentType: "DEVICE",
				operation: "READ",
				ref: {
					id: req?.device?.id,
					itemId: req?.device?.itemId,
					deviceStatus: req?.device?.deviceStatus,
					provisionState: req?.device?.provisionState,
					clusterId: req?.device?.clusterId,
					projectId: req?.device?.projectId,
				},
			});
			res.status(200).json({ data: req.device, message: "Device Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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

router.patch(
	"/update/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.cluster) throw new ServerError("Invalid Cluster Id, Could not find Cluster.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedDevice = await handleDeviceUpdate({ device: req.device!, data: req.body }, req.cluster?.id);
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
			next(err);
		}
	}
);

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

router.patch(
	"/provision/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceProvision())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
			next(err);
		}
	}
);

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

router.patch(
	"/deprovision/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceDeProvision())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
			next(err);
		}
	}
);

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

router.delete(
	"/delete/one/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.device!.provisionState !== "COMPLETED" && req.device!.provisionState !== "IN_PROGRESS") {
				let device = await srvcDeviceDelete({ where: { id: req.device?.id } });
				if (device && req.cluster) {
					await srvcDeviceUpdateCluster(req.cluster);
					await srvcDeviceUpdateProject(device.projectId);
				}
				serverLogger.info("Device Successfully Deleted: " + device.id, {
					documentId: device.id,
					documentName: device.deviceName,
					documentType: "DEVICE",
					operation: "DELETE",
					ref: {
						id: device.id,
						itemId: device.itemId,
						deviceStatus: device.deviceStatus,
						provisionState: device.provisionState,
						clusterId: device.clusterId,
						projectId: device.projectId,
					},
				});
				res.status(200).json({ data: device, message: "Device Deleted Successfully" });
			} else {
				throw new ServerError(
					"Device Could not be Deleted, de-provision this device before running a delete operation.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT,
					{ deviceId: req.device?.id }
				);
			}
		} catch (err) {
			next(err);
		}
	}
);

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

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateDevicesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleDeviceCreateMany({ data: req.body.data }, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					device: srvcDeviceCreateType;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No ItemTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let projectIds = [...new Set(response.map((e) => e.value.device.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.cluster && projectIds.length !== 0) {
				await srvcDeviceUpdateCluster(req.cluster);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			res.status(200).json({ data: resp, message: "Devices Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateDevicesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let devices = await srvcDeviceReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			serverLogger.info("Device Successfully Retrieved", {
				documentType: "DEVICE",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices), 120);
			res.status(200).json({ data: devices, message: "Devices Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateDevicesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let documentStore: any[] = [];
			let devices = (
				await Promise.allSettled(
					req.body.data.map(async (e: any) => {
						try {
							let device = await srvcDeviceReadById(e.id);

							if (!req.cluster)
								throw new ServerError("Invalid Cluster Id, Could not find Cluster.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							if (!device)
								throw new ServerError(
									"Could not find the specified Device. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							let updatedDevice = await handleDeviceUpdate({ device, data: e }, req.cluster?.id);
							documentStore.push({
								documentId: updatedDevice.id,
								newDocument: updatedDevice,
								oldDocument: device,
								requestedUpdate: e,
								documentName: "DEVICE",
								accountId: req.account?.id,
							});
							return updatedDevice;
						} catch (err) {
							handleError({ err, shouldLog: true, shouldThrow: true });
						}
					})
				)
			).map((device) => {
				if (device.status === "rejected" && device.reason) {
					device.reason = { message: device.reason.message, stack: device.reason.stack };
				}
				return device;
			});
			// await srvcRevisionCreateMany({ data: documentStore });
			res.status(200).json({ data: devices, message: "Devices Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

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

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateDevicesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let devices = await srvcDeviceReadMany({ where: { id: { in: req.body.data.ids } } });
			if (!devices.every((e) => e.provisionState !== "COMPLETED" && e.provisionState !== "IN_PROGRESS"))
				throw new ServerError(
					"Cannot run this operation, One or more of the devices, are provisioned. DeProvision these devices first.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT
				);
			let deletedDevices = await srvcDeviceDeleteMany({
				where: { id: { in: req.body.data.ids }, provisionState: { notIn: ["COMPLETED", "IN_PROGRESS"] } },
			});
			let projectIds = [...new Set(deletedDevices.map((e) => e.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.cluster && projectIds.length !== 0 && deletedDevices.length !== 0) {
				await srvcDeviceUpdateCluster(req.cluster);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			serverLogger.info("Device Successfully Retrieved", {
				documentIds: req.body.data.ids,
				documentType: "DEVICE",
				operation: "READMANY",
			});
			res.status(200).json({ data: deletedDevices, message: "Devices Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.patch(
	"/update/one/:deviceId/:componentId",
	[handleAuthRouting, sanitizeAndValidate(validateComponentUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.component) throw new ServerError("Invalid Component Id, Could not find Component.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (req.component.deviceId !== req.device?.id)
				throw new ServerError(
					"Component does not belongs to the provided Device. Check your url parameters.",
					ErrorCodes.FAILED_TO_READ_DOCUMENT
				);
			let updatedComponent = await handleComponentUpdate(req.component, req.body);
			await srvcRevisionCreate({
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
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/create/duplicates",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceCreateDuplicates())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.count > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleDeviceCreateDuplicates(req.body, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
					device: srvcDeviceCreateType;
				}>[]
				| undefined;
			if (!response) throw new ServerError("No ItemTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let projectIds = [...new Set(response.map((e) => e.value.device.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.cluster && projectIds.length !== 0) {
				await srvcDeviceUpdateCluster(req.cluster);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			res.status(200).json({ data: resp, message: "Devices Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.patch(
	"/update/one/:deviceId/project/:projectId",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceProjectUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Invalid Cluster Id, Could not find Cluster.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.project) throw new ServerError("Invalid Project Id, Could not find Project.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedDevice = await handleDeviceUpdate({ device: req.device!, data: { projectId: req.project.id } }, req.cluster?.id);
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
			next(err);
		}
	}
);

router.patch(
	"/update/one/:deviceId/deviceStatus",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Invalid Cluster Id, Could not find Cluster.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.device) throw new ServerError("Invalid Device Id, Could not find Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!req.body.deviceStatus) throw new ServerError("Provide Device Status.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedDevice = await handleDeviceUpdate({ device: req.device!, data: { deviceStatus: req.body.deviceStatus } }, req.cluster?.id);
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
			next(err);
		}
	}
);

router.post(
	"/create/duplicates/provision",
	[handleAuthRouting, sanitizeAndValidate(validateDeviceCreateDuplicates())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let resp = await handleDeviceCreateDuplicates(req.body, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						device: srvcDeviceCreateType;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No ItemTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let projectIds = [...new Set(response.map((e) => e.value.device.projectId).filter((e) => e !== null || e !== undefined))];
			if (req.cluster && projectIds.length !== 0) {
				await srvcDeviceUpdateCluster(req.cluster);
				await Promise.all(
					projectIds.map(async (e) => {
						return await srvcDeviceUpdateProject(e);
					})
				);
			}
			await Promise.allSettled(
				resp.map(async (e) => {
					if (e.status === "fulfilled") {
						let device = await srvcDeviceReadById(e.value.device.id);
						await provisionDevice(device);
					}
				})
			);
			res.status(200).json({ data: resp, message: "Devices Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/provision/many",
	[handleAuthRouting, sanitizeAndValidate(validateDevicesReadMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let devices: any = await srvcDeviceUpdateMany({
				where: { ...req.body.where, clusterId: req.cluster?.id, provisionState: { notIn: ["COMPLETED", "IN_PROGRESS"] } },
				data: { provisionState: "COMPLETED" },
			});
			// let resp = await Promise.allSettled(
			// 	devices.map(async (device) => {
			// 		return await provisionDevice(device);
			// 	})
			// );
			// res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices), 120);
			res.status(200).json({ data: devices, message: "Devices Provisioned Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.patch(
	"/move/many",
	[handleAuthRouting],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Invalid Cluster Id, Could not find Cluster.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let previousProjectId = req.body.previousProjectId;
			let newProjectId = req.body.newProjectId;
			if (!previousProjectId || !newProjectId) throw new ServerError("Provide Previous or New Project Id Not Provided.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let previousProject = await srvcProjectReadById(previousProjectId);
			let newProject = await srvcProjectReadById(newProjectId);
			if (!previousProject || !newProject) throw new ServerError("Invalid Project Id, Could not find Project.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			let updatedPreviousProject = await srvcProjectUpdate({ where: { id: previousProjectId }, data: { DeviceIds: [] } });
			let updatePreviousSpaces = await srvcSpaceUpdateMany({ where: { projectId: previousProjectId }, data: { DeviceIds: [] } });
			let updatePreviousSegments = await srvcSegmentUpdateMany({ where: { projectId: previousProjectId }, data: { DeviceIds: [] } });
			let updatedNewProject = await srvcProjectUpdate({ where: { id: newProjectId }, data: { DeviceIds: previousProject.DeviceIds } });
			let updatedDevices = await srvcDeviceUpdateMany({ where: { projectId: previousProjectId }, data: { projectId: newProjectId } });
			res.status(200).json({ data: updatedDevices, message: "Device Updated Successfully" });
		} catch (err) {
			next(err);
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
		if (!device) throw new ServerError("Could not find the specified Device. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("componentId", async (req, res, next) => {
	try {
		let component: srvcComponentReadByIdType = await srvcComponentReadById(req.params.componentId);
		if (!component)
			throw new ServerError("Could not find the specified Component. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.component = component;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("projectId", async (req, res, next) => {
	try {
		let project: srvcProjectReadByIdType = await srvcProjectReadById(req.params.projectId);
		if (!project) throw new ServerError("Could not find the specified Project. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.project = project;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
