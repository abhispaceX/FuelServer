import {
	srvcAccountReadById,
	srvcAccountReadByIdType,
	srvcDeviceReadMany,
	srvcItemReadById,
	srvcOauthTokenReadById,
	srvcProjectReadById,
	srvcSegmentReadFirst,
	srvcVendorReadById,
} from "../../../core/services";
import { ErrorCodes, ServerError } from "../../../core/utils/errors/errorHandler";

export async function googleIntentHandler(data: Record<string, any>, accessToken: string) {
	try {
		let responsePayload: Record<string, any> = {};
		const oauthToken = await srvcOauthTokenReadById(accessToken);
		if (!oauthToken) throw new ServerError("Access Token Invalid", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const account = await srvcAccountReadById(oauthToken?.accountId);
		if (!account) throw new ServerError("Account not found.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (data.inputs && data.inputs.length > 0) {
			await Promise.allSettled(
				data.inputs.map(async (input: Record<string, any>) => {
					const intent = input.intent;
					if (intent === "action.devices.SYNC") {
						responsePayload = {
							requestId: data.requestId,
							payload: await syncIntent(account),
						};
					}
					// if (intent === "action.devices.QUERY") {
					// 	responsePayload = {
					// 		requestId: data.requestId,
					// 		payload: await queryIntent(account),
					// 	};
					// }
				})
			);
		}
		return responsePayload;
	} catch (err) {
		throw err;
	}
}

async function syncIntent(account: srvcAccountReadByIdType) {
	try {
		if (!account) throw new ServerError("Account not found.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let payload: Record<string, any> = {
			agentUserId: account.id,
		};

		//getting devices
		const deviceIds: string[] = [];
		if (!account?.Projects || account.Projects.length === 0) {
			throw new ServerError("Account has no Projects.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		await Promise.allSettled(
			account?.Projects.map(async (Project) => {
				const project = await srvcProjectReadById(Project.id);
				if (project?.DeviceIds && project.DeviceIds.length > 0) {
					project.DeviceIds.map((deviceId: string) => {
						if (!deviceIds.includes(deviceId)) {
							deviceIds.push(deviceId);
						}
					});
				}
			})
		);
		if (deviceIds.length === 0) throw new ServerError("Account has no Devices.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const devices = await srvcDeviceReadMany({
			where: {
				id: {
					in: deviceIds,
				},
			},
		});
		if (!devices || devices.length === 0) throw new ServerError("Account has no Devices.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let devicesPayload: Record<string, any>[] = [];
		await Promise.allSettled(
			devices.map(async (device) => {
				const item = await srvcItemReadById(device.itemId);
				if (!item) throw new ServerError("Item not found.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (item.ItemType.googleDeviceType && item.GoogleConfigs && item.GoogleConfigs.length > 0) {
					const vendor = await srvcVendorReadById(item?.vendorId);
					if (!vendor) throw new ServerError("Vendor not found.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					const segment = await srvcSegmentReadFirst({
						where: {
							DeviceIds: {
								has: device.id,
							},
						},
					});
					let traits: string[] = [];
					let customData: Record<string, any> = {};
					traits = item.GoogleConfigs.map((googleConfig) => {
						customData[googleConfig.trait] = googleConfig.actionTemplateId;
						return "action.devices.traits." + googleConfig.trait;
					});
					if (!item) throw new ServerError("Device has no Item.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					let deviceObject = {
						id: device.id,
						type: "action.devices.types." + item.ItemType.googleDeviceType,
						traits: traits,
						name: {
							name: device.deviceName,
						},
						willReportState: true, //device.isGoogleReportState
						roomHint: "kitchen", //segment.roomHint?segment.roomHint:undefined
						deviceInfo: {
							manufacturer: vendor.name,
							model: item.itemCode ? item.itemCode : "NULL",
						},
						customData: customData,
					};
					devicesPayload.push(deviceObject);
				}
			})
		);
		payload.devices = devicesPayload;
		return payload;
	} catch (err) {
		throw err;
	}
}

async function queryIntent(account: srvcAccountReadByIdType) {
	try {
		if (!account) throw new ServerError("Account not found.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let payload: Record<string, any> = {
			agentUserId: account.id,
		};

		return payload;
	} catch (err) {
		throw err;
	}
}
