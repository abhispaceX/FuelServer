import { Space } from "../../core/prisma/generated/postgresClient";
import { postgres } from "../../core/prisma";
import {
	srvcAddressReadById,
	srvcDeviceReadById,
	srvcProjectReadById,
	srvcSpaceCreate,
	srvcSpaceReadById,
	srvcSpaceReadFirst,
	srvcSpaceTypeReadById,
	srvcSpaceUpdate,
} from "../../core/services";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";

type handleSpaceCreateData = {
	name: string;
	projectId: string;
	DeviceIds?: string[];
	spaceTypeId?: string;
	addressId?: string;
	numberOfFloors?: number;
	alexaDeviceId?: string;
};

type handleSpaceUpdateData = {
	name?: string;
	projectId?: string;
	DeviceIds?: string[] | { push?: string[]; pop?: string[] };
	spaceTypeId?: string;
	addressId?: string;
	numberOfFloors?: number;
	alexaDeviceId?: string;
};

/**
 * Function to handle the creation of a space based on the provided data.
 *
 * @async
 * @function
 * @name handleSpaceCreate
 * @param {handleSpaceData} data - Data containing information for space creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created space and its associated vendor.
 *
 * @throws {Error} If an error occurs during the space creation process.
 *
 */
export async function handleSpaceCreate(data: handleSpaceCreateData) {
	try {
		data = {
			name: data.name,
			projectId: data.projectId,
			DeviceIds: data.DeviceIds,
			spaceTypeId: data.spaceTypeId,
			addressId: data.addressId,
			numberOfFloors: data.numberOfFloors,
			alexaDeviceId: data.alexaDeviceId,
		};
		const space = await postgres.$transaction(
			async (transaction) => {
				const project = await srvcProjectReadById(data.projectId);
				if (!project) throw new ServerError("Invalid ProjectId, review if Project Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const isValidSpaceName = await srvcSpaceReadFirst({ where: { name: data.name, projectId: data.projectId } });
				if (isValidSpaceName)
					throw new ServerError(
						"Space already exists with this Name and Project Id, these two combined need to be unique.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				if (data.spaceTypeId) {
					const spaceType = await srvcSpaceTypeReadById(data.spaceTypeId);
					if (!spaceType) throw new ServerError("Invalid SpaceTypeId, review if SpaceType Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (data.addressId) {
					const address = await srvcAddressReadById(data.addressId);
					if (!address) throw new ServerError("Invalid AddressId, review if Address Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (data.alexaDeviceId) {
					const alexaDevice = await srvcDeviceReadById(data.alexaDeviceId);
					if (!alexaDevice) throw new ServerError("Invalid AlexaDeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (data.DeviceIds && data.DeviceIds.length > 0) {
					await Promise.allSettled(
						data.DeviceIds.map(async (deviceId) => {
							const device = await srvcDeviceReadById(deviceId);
							if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							const isValidDeviceSpace = await srvcSpaceReadFirst({ where: { DeviceIds: { has: deviceId } } });
							if (isValidDeviceSpace)
								throw new ServerError(
									"Device already exists in Another Space, remove Device from another Space before adding it to this Space.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
						})
					);
				}
				const space = await srvcSpaceCreate({ data: data }, transaction);
				return space;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		serverLogger.info("Space Successfully Generated: " + space.id, {
			documentId: space.id,
			documentName: space.name,
			operation: "CREATE",
			ref: { projectId: space.projectId, DeviceIds: space.DeviceIds, numberOfFloors: space.numberOfFloors },
		});

		return { space };
	} catch (err) {
		//
		throw err;
	}
}

export async function handleSpaceCreateMany(data: handleSpaceCreateData[]) {
	try {
		let spaces = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleSpaceCreateData) => {
						e = {
							name: e.name,
							projectId: e.projectId,
							DeviceIds: e.DeviceIds,
							spaceTypeId: e.spaceTypeId,
							addressId: e.addressId,
							numberOfFloors: e.numberOfFloors,
							alexaDeviceId: e.alexaDeviceId,
						};

						const project = await srvcProjectReadById(e.projectId);
						if (!project) throw new ServerError("Invalid ProjectId, review if Project Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						const isValidSpaceName = await srvcSpaceReadFirst({ where: { name: e.name, projectId: e.projectId } });
						if (isValidSpaceName)
							throw new ServerError(
								"Space already exists with this Name and Project Id, these two combined need to be unique.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (e.spaceTypeId) {
							const spaceType = await srvcSpaceTypeReadById(e.spaceTypeId);
							if (!spaceType)
								throw new ServerError("Invalid SpaceTypeId, review if SpaceType Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}
						if (e.addressId) {
							const address = await srvcAddressReadById(e.addressId);
							if (!address) throw new ServerError("Invalid AddressId, review if Address Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}
						if (e.alexaDeviceId) {
							const alexaDevice = await srvcDeviceReadById(e.alexaDeviceId);
							if (!alexaDevice)
								throw new ServerError("Invalid AlexaDeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}
						if (e.DeviceIds && e.DeviceIds.length > 0) {
							await Promise.allSettled(
								e.DeviceIds.map(async (deviceId) => {
									const device = await srvcDeviceReadById(deviceId);
									if (!device)
										throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
									const isValidDeviceSpace = await srvcSpaceReadFirst({ where: { DeviceIds: { has: deviceId } } });
									if (isValidDeviceSpace)
										throw new ServerError(
											"Device already exists in Another Space, remove Device from another Space before adding it to this Space.",
											ErrorCodes.FAILED_TO_CREATE_DOCUMENT
										);
								})
							);
						}
						const space = await srvcSpaceCreate(
							{
								data: e,
							},
							transaction
						);

						serverLogger.info("Space Successfully Generated: " + space.id, {
							documentId: space.id,
							documentName: space.name,
							documentType: "TRIGGER",
							operation: "CREATE",
							ref: {
								projectId: space.projectId,
								DeviceIds: space.DeviceIds,
								numberOfFloors: space.numberOfFloors,
							},
						});
						return { space };
					})
				);
				return resp.map((space) => {
					if (space.status === "rejected" && space.reason) {
						space.reason = { message: space.reason.message, stack: space.reason.stack };
					}
					return space;
				});
			},
			{ maxWait: 3000, timeout: 10000 }
		);

		return spaces;
	} catch (err) {
		throw err;
	}
}

/**
 * Function to handle the update of a space based on the provided data.
 *
 * @async
 * @function
 * @name handleSpaceUpdate
 * @param {Space} space - The space to be updated.
 * @param {handleSpaceData} data - Data containing information for space update.
 * @returns {Promise<Space>} - A promise that resolves to the updated space.
 *
 * @throws {Error} If an error occurs during the space update process.
 *
 */
export async function handleSpaceUpdate(params: { space: Space; data: handleSpaceUpdateData }) {
	try {
		params.data = {
			name: params.data.name,
			projectId: params.data.projectId,
			DeviceIds: params.data.DeviceIds,
			spaceTypeId: params.data.spaceTypeId,
			addressId: params.data.addressId,
			numberOfFloors: params.data.numberOfFloors,
			alexaDeviceId: params.data.alexaDeviceId,
		};

		if (params.data.projectId !== undefined && params.data.projectId !== null) {
			throw new ServerError(
				"ProjectId Cannot be changed once Space is created, delete the Space if required.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		if (params.data.name && params.data.name !== params.space.name) {
			const isValidSpaceName = await srvcSpaceReadFirst({ where: { name: params.data.name, projectId: params.space.projectId } });
			if (isValidSpaceName)
				throw new ServerError(
					"Space already exists with this Name and Vendor Id, these two combined need to be unique.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
		}
		if (params.data.spaceTypeId) {
			const spaceType = await srvcSpaceTypeReadById(params.data.spaceTypeId);
			if (!spaceType) throw new ServerError("Invalid SpaceTypeId, review if SpaceType Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		if (params.data.addressId) {
			const address = await srvcAddressReadById(params.data.addressId);
			if (!address) throw new ServerError("Invalid AddressId, review if Address Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		if (params.data.alexaDeviceId) {
			const alexaDevice = await srvcDeviceReadById(params.data.alexaDeviceId);
			if (!alexaDevice) throw new ServerError("Invalid AlexaDeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		let deviceIds: string[] = [...params.space.DeviceIds];
		if (!(params.data.DeviceIds instanceof Array)) {
			if (params.data.DeviceIds && params.data.DeviceIds.push) {
				params.data.DeviceIds.push.forEach((e: string) => {
					if (!deviceIds.includes(e)) {
						deviceIds.push(e);
					}
				});
			}
			if (params?.data?.DeviceIds?.pop) {
				params.data.DeviceIds.pop.forEach((e: string) => {
					if (deviceIds.includes(e)) {
						let index = deviceIds.indexOf(e);
						deviceIds.splice(index, 1);
					}
				});
			}
		} else {
			deviceIds = params.data.DeviceIds;
		}
		if (deviceIds && deviceIds.length > 0) {
			const res = await Promise.allSettled(
				deviceIds.map(async (deviceId) => {
					const device = await srvcDeviceReadById(deviceId);
					if (!device) {
						throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					}
					const isValidDeviceSpace = await srvcSpaceReadFirst({ where: { DeviceIds: { has: deviceId } } });
					if (isValidDeviceSpace?.id && isValidDeviceSpace?.id !== params.space.id) {
						throw new ServerError(
							"Device already exists in Another Space, remove Device from another Space before adding it to this Space.",
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
					}
				})
			);
			res.map((e) => {
				if (e.status === "rejected") {
					throw new ServerError(e.reason, ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
			});
		}
		const modData = {
			name: params.data.name,
			DeviceIds: deviceIds,
			spaceTypeId: params.data.spaceTypeId,
			addressId: params.data.addressId,
			numberOfFloors: params.data.numberOfFloors,
			alexaDeviceId: params.data.alexaDeviceId,
		};
		const updatedSpace = await srvcSpaceUpdate({ where: { id: params.space.id }, data: modData });

		serverLogger.info("Space Successfully Updated: " + updatedSpace.id, {
			documentId: updatedSpace.id,
			documentName: updatedSpace.name,
			operation: "UPDATE",
			ref: {
				projectId: updatedSpace.projectId,
				DeviceIds: updatedSpace.DeviceIds,
				numberOfFloors: updatedSpace.numberOfFloors,
			},
		});

		return updatedSpace;
	} catch (err) {
		//
		throw err;
	}
}

export async function handleSpaceUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		projectId?: string;
		DeviceIds?: string[] | { push?: string[]; pop?: string[] };
		spaceTypeId?: string;
		addressId?: string;
		numberOfFloors?: number;
		alexaDeviceId?: string;
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let spaces = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (_spaces: {
							id: string;
							name?: string;
							projectId?: string;
							DeviceIds?: string[] | { push?: string[]; pop?: string[] };
							spaceTypeId?: string;
							addressId?: string;
							numberOfFloors?: number;
							alexaDeviceId?: string;
						}) => {
							const space = await srvcSpaceReadById(_spaces.id);
							if (!space)
								throw new ServerError(
									"Could not find the specified Space. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							_spaces = {
								id: _spaces.id,
								name: _spaces.name,
								projectId: _spaces.projectId,
								DeviceIds: _spaces.DeviceIds,
								spaceTypeId: _spaces.spaceTypeId,
								addressId: _spaces.addressId,
								numberOfFloors: _spaces.numberOfFloors,
								alexaDeviceId: _spaces.alexaDeviceId,
							};

							if (_spaces.projectId !== undefined && _spaces.projectId !== null) {
								throw new ServerError(
									"ProjectId Cannot be changed once Space is created, delete the Space if required.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							}
							if (_spaces.name && _spaces.name !== space.name) {
								const isValidSpaceName = await srvcSpaceReadFirst({
									where: { name: _spaces.name, projectId: space.projectId },
								});
								if (isValidSpaceName)
									throw new ServerError(
										"Space already exists with this Name and Vendor Id, these two combined need to be unique.",
										ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
									);
							}
							if (_spaces.spaceTypeId) {
								const spaceType = await srvcSpaceTypeReadById(_spaces.spaceTypeId);
								if (!spaceType)
									throw new ServerError("Invalid SpaceTypeId, review if SpaceType Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							}
							if (_spaces.addressId) {
								const address = await srvcAddressReadById(_spaces.addressId);
								if (!address)
									throw new ServerError("Invalid AddressId, review if Address Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							}
							if (_spaces.alexaDeviceId) {
								const alexaDevice = await srvcDeviceReadById(_spaces.alexaDeviceId);
								if (!alexaDevice)
									throw new ServerError("Invalid AlexaDeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							}
							let deviceIds: string[] = [...space.DeviceIds];
							if (!(_spaces.DeviceIds instanceof Array)) {
								if (_spaces.DeviceIds && _spaces.DeviceIds.push) {
									_spaces.DeviceIds.push.forEach((e: string) => {
										if (!deviceIds.includes(e)) {
											deviceIds.push(e);
										}
									});
								}
								if (_spaces?.DeviceIds?.pop) {
									_spaces.DeviceIds.pop.forEach((e: string) => {
										if (deviceIds.includes(e)) {
											let index = deviceIds.indexOf(e);
											deviceIds.splice(index, 1);
										}
									});
								}
							} else {
								deviceIds = _spaces.DeviceIds;
							}
							if (deviceIds && deviceIds.length > 0) {
								const res = await Promise.allSettled(
									deviceIds.map(async (deviceId) => {
										const device = await srvcDeviceReadById(deviceId);
										if (!device) {
											throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
										}
										const isValidDeviceSpace = await srvcSpaceReadFirst({ where: { DeviceIds: { has: deviceId } } });
										if (isValidDeviceSpace?.id && isValidDeviceSpace?.id !== space.id) {
											throw new ServerError(
												"Device already exists in Another Space, remove Device from another Space before adding it to this Space.",
												ErrorCodes.FAILED_TO_CREATE_DOCUMENT
											);
										}
									})
								);
								res.map((e) => {
									if (e.status === "rejected") {
										throw new ServerError(e.reason, ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
									}
								});
							}
							const modData = {
								name: _spaces.name,
								DeviceIds: deviceIds,
								spaceTypeId: _spaces.spaceTypeId,
								addressId: _spaces.addressId,
								numberOfFloors: _spaces.numberOfFloors,
								alexaDeviceId: _spaces.alexaDeviceId,
							};

							const updatedSpace = await srvcSpaceUpdate(
								{
									where: { id: space.id },
									data: modData,
								},
								transaction
							);
							documentStore.push({
								documentId: updatedSpace.id,
								newDocument: updatedSpace,
								oldDocument: space,
								requestedUpdate: params.data,
								documentName: "TRIGGER",
							});
							serverLogger.info("Space Successfully UPDATED: " + updatedSpace.id, {
								documentId: updatedSpace.id,
								documentName: updatedSpace.name,
								documentType: "TRIGGER",
								operation: "UPDATE",
								ref: {
									projectId: updatedSpace.projectId,
									DeviceIds: updatedSpace.DeviceIds,
									numberOfFloors: updatedSpace.numberOfFloors,
								},
							});
							return { updatedSpace };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		spaces.map((space) => {
			if (space.status === "rejected" && space.reason) {
				space.reason = { message: space.reason.message, stack: space.reason.stack };
			}
			return space;
		});
		return { spaces, documentStore };
	} catch (err) {
		throw err;
	}
}
