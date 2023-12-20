import {
	CreateOneAction,
	DeleteOneAction,
	ReadManyAction,
	ReadOneAction,
	UpdateManyAction,
	UpdateOneAction,
	createManyAction,
	createOneAction,
	deleteManyAction,
	deleteOneAction,
	readManyAction,
	readOneAction,
	updateManyAction,
	updateOneAction,
} from "../../../data/services/srvc-action";
import {
	CreateOneCommunicationPolicy,
	DeleteOneCommunicationPolicy,
	ReadManyCommunicationPolicy,
	ReadOneCommunicationPolicy,
	UpdateManyCommunicationPolicy,
	UpdateOneCommunicationPolicy,
	createManyCommunicationPolicy,
	createOneCommunicationPolicy,
	deleteManyCommunicationPolicy,
	deleteOneCommunicationPolicy,
	readManyCommunicationPolicy,
	readOneCommunicationPolicy,
	updateManyCommunicationPolicy,
	updateOneCommunicationPolicy,
} from "../../../data/services/srvc-communicationPolicy";
import {
	CreateOneDevice,
	DeleteOneDevice,
	ReadManyDevice,
	ReadOneDevice,
	UpdateManyDevice,
	UpdateOneDevice,
	createManyDevice,
	createOneDevice,
	deleteManyDevice,
	deleteOneDevice,
	readManyDevice,
	readOneDevice,
	updateManyDevice,
	updateOneDevice,
} from "../../../data/services/srvc-device";
import {
	CreateOneItem,
	DeleteOneItem,
	ReadManyItem,
	ReadOneItem,
	UpdateManyItem,
	UpdateOneItem,
	createManyItem,
	createOneItem,
	deleteManyItem,
	deleteOneItem,
	readManyItem,
	readOneItem,
	updateManyItem,
	updateOneItem,
} from "../../../data/services/srvc-item";
import {
	CreateOneItemType,
	DeleteOneItemType,
	ReadManyItemType,
	ReadOneItemType,
	UpdateManyItemType,
	UpdateOneItemType,
	createManyItemType,
	createOneItemType,
	deleteManyItemType,
	deleteOneItemType,
	readManyItemType,
	readOneItemType,
	updateManyItemType,
	updateOneItemType,
} from "../../../data/services/srvc-itemType";
import {
	CreateOneMessagingPolicy,
	DeleteOneMessagingPolicy,
	ReadManyMessagingPolicy,
	ReadOneMessagingPolicy,
	UpdateManyMessagingPolicy,
	UpdateOneMessagingPolicy,
	createManyMessagingPolicy,
	createOneMessagingPolicy,
	deleteManyMessagingPolicy,
	deleteOneMessagingPolicy,
	readManyMessagingPolicy,
	readOneMessagingPolicy,
	updateManyMessagingPolicy,
	updateOneMessagingPolicy,
} from "../../../data/services/srvc-messagingPolicy";
import {
	CreateOneTransaction,
	DeleteOneTransaction,
	ReadManyTransaction,
	ReadOneTransaction,
	UpdateManyTransaction,
	UpdateOneTransaction,
	createManyTransaction,
	createOneTransaction,
	deleteManyTransaction,
	deleteOneTransaction,
	readManyTransaction,
	readOneTransaction,
	updateManyTransaction,
	updateOneTransaction,
} from "../../../data/services/srvc-transaction";
import {
	addThingToThingGroup,
	attachThingPrincipal,
	createCertificate,
	createThing,
	createThingGroup,
	createThingType,
	listThingGroups,
	updateThing,
	updateThingGroup,
} from "../../mqtt/ctr-iot-thing";
import { createIoTRuleWithHttpAction, createRuleDestination } from "../../mqtt/ctr-iot-rule";
import { mongo, postgres } from "../../../data/prisma";

import { attachPolicyToDevice } from "../../mqtt/ctr-iot-policy";
import { createOneConnectionPolicy } from "../../../data/services/srvc-connectionPolicy";
import { readOneOrganization } from "../../../data/services/srvc-organization";
import { readOneVendor } from "../../../data/services/srvc-vendor";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { updateThingShadow } from "../../mqtt/ctr-iot-shadow";

/**
 * Creates an action using the provided data.
 *
 * @async
 * @function
 * @name handleCreateAction
 * @param {CreateOneAction} data - The data object containing information to create the action.
 * @returns {Promise<Object>} - A promise that resolves to the generated action object.
 * @throws {Error} Throws an error if there's an issue creating the action.
 *   Example: `Error: Unable to create action.`
 */
export async function handleCreateAction(data: CreateOneAction): Promise<Object> {
	try {
		let action = await createOneAction(data);
		serverLogger.info("Action Successfully Generated: " + action.id);
		return action;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple actions.
 *
 * @async
 * @function
 * @name handleCreateManyAction
 * @param {CreateOneAction[]} data - An array of objects containing data for creating actions.
 * @returns {Promise<Action[]>} - A promise that resolves to an array of created actions.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleCreateManyAction(data: CreateOneAction[]) {
	try {
		let actions = await createManyAction(data);
		serverLogger.info(actions.length + " Actions Successfully Generated");
		return actions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read a single action.
 *
 * @async
 * @function
 * @name handleReadAction
 * @param {ReadOneAction} data - An object containing criteria for reading an action.
 * @returns {Promise<Action | null>} - A promise that resolves to the retrieved action or null if not found.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadAction(data: ReadOneAction) {
	try {
		let action = await readOneAction(data);
		serverLogger.info("Action Retrieved Successfully: " + action?.id);
		return action;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read multiple actions based on specified criteria.
 *
 * @async
 * @function
 * @name handleReadManyAction
 * @param {ReadManyAction} data - An object containing criteria for reading multiple actions.
 * @returns {Promise<Action[]>} - A promise that resolves to an array of retrieved actions.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadManyAction(data: ReadManyAction) {
	try {
		let actions = await readManyAction(data);
		serverLogger.info(actions.length + " Actions Successfully Retrieved");
		return actions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a single action based on specified criteria.
 *
 * @async
 * @function
 * @name handleDeleteAction
 * @param {DeleteOneAction} data - An object containing criteria for deleting a single action.
 * @returns {Promise<Action | null>} - A promise that resolves to the deleted action or null if not found.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleDeleteAction(data: DeleteOneAction) {
	try {
		let action: any = await deleteOneAction(data);
		serverLogger.info("Action Deleted Successfully: " + action.id);
		return action;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple actions based on specified criteria.
 *
 * @async
 * @function
 * @name handleDeleteManyAction
 * @param {DeleteOneAction[]} data - An array of objects containing criteria for deleting multiple actions.
 * @returns {Promise<DeleteManyResponse>} - A promise that resolves to the result of deleting multiple actions.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleDeleteManyAction(data: DeleteOneAction[]) {
	try {
		let actions: any = await deleteManyAction(data);
		serverLogger.info(actions.count + " Actions Deleted Successfully: ");
		return actions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a specific action based on provided data.
 *
 * @async
 * @function
 * @name handleUpdateAction
 * @param {UpdateOneAction} data - An object containing the criteria and data for updating a specific action.
 * @returns {Promise<UpdateOneResponse>} - A promise that resolves to the result of updating the action.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleUpdateAction(data: UpdateOneAction) {
	try {
		let action: any = await updateOneAction(data);
		serverLogger.info("Action Updated Successfully: " + action.id);
		return action;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple actions based on provided data.
 *
 * @async
 * @function
 * @name handleUpdateManyAction
 * @param {UpdateManyAction} data - An object containing the criteria and data for updating multiple actions.
 * @returns {Promise<UpdateManyResponse>} - A promise that resolves to the result of updating multiple actions.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleUpdateManyAction(data: UpdateManyAction) {
	try {
		let actions = await updateManyAction(data);
		serverLogger.info(actions.count + " Actions Updated Successfully: ");
		return actions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a communication policy based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateCommunicationPolicy
 * @param {CreateOneCommunicationPolicy} data - An object containing the data for creating a communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the created communication policy.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleCreateCommunicationPolicy(data: CreateOneCommunicationPolicy): Promise<Object> {
	try {
		let communicationPolicy = await createOneCommunicationPolicy(data);
		serverLogger.info("CommunicationPolicy Successfully Generated: " + communicationPolicy.id);
		return communicationPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple communication policies based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateManyCommunicationPolicy
 * @param {CreateOneCommunicationPolicy[]} data - An array of objects containing the data for creating communication policies.
 * @returns {Promise<Array>} - A promise that resolves to an array of created communication policies.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleCreateManyCommunicationPolicy(data: CreateOneCommunicationPolicy[]) {
	try {
		let communicationPolicies = await createManyCommunicationPolicy(data);
		serverLogger.info(communicationPolicies.length + " CommunicationPolicies Successfully Generated");
		return communicationPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read a communication policy based on the provided data.
 *
 * @async
 * @function
 * @name handleReadCommunicationPolicy
 * @param {ReadOneCommunicationPolicy} data - An object containing the data for reading a communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the retrieved communication policy.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadCommunicationPolicy(data: ReadOneCommunicationPolicy) {
	try {
		let communicationPolicy = await readOneCommunicationPolicy(data);
		serverLogger.info("CommunicationPolicy Retrieved Successfully: " + communicationPolicy?.id);
		return communicationPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read multiple communication policies based on the provided data.
 *
 * @async
 * @function
 * @name handleReadManyCommunicationPolicy
 * @param {ReadManyCommunicationPolicy} data - An object containing the data for reading multiple communication policies.
 * @returns {Promise<Array>} - A promise that resolves to an array of retrieved communication policies.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadManyCommunicationPolicy(data: ReadManyCommunicationPolicy) {
	try {
		let communicationPolicies = await readManyCommunicationPolicy(data);
		serverLogger.info(communicationPolicies.length + " CommunicationPolicies Successfully Retrieved");
		return communicationPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a communication policy based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteCommunicationPolicy
 * @param {DeleteOneCommunicationPolicy} data - An object containing the data for deleting a communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the deleted communication policy.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleDeleteCommunicationPolicy(data: DeleteOneCommunicationPolicy) {
	try {
		let communicationPolicy: any = await deleteOneCommunicationPolicy(data);
		serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
		return communicationPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple communication policies based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteManyCommunicationPolicy
 * @param {DeleteOneCommunicationPolicy[]} data - An array of objects containing the data for deleting communication policies.
 * @returns {Promise<Object>} - A promise that resolves to the result of the bulk delete operation.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleDeleteManyCommunicationPolicy(data: DeleteOneCommunicationPolicy[]) {
	try {
		let communicationPolicies: any = await deleteManyCommunicationPolicy(data);
		serverLogger.info(communicationPolicies.count + " CommunicationPolicies Deleted Successfully: ");
		return communicationPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a communication policy based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateCommunicationPolicy
 * @param {UpdateOneCommunicationPolicy} data - An object containing the data for updating the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policy.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleUpdateCommunicationPolicy(data: UpdateOneCommunicationPolicy) {
	try {
		let communicationPolicy: any = await updateOneCommunicationPolicy(data);
		serverLogger.info("CommunicationPolicy Updated Successfully: " + communicationPolicy.id);
		return communicationPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple communication policies based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateManyCommunicationPolicy
 * @param {UpdateManyCommunicationPolicy} data - An object containing the data for updating multiple communication policies.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policies.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleUpdateManyCommunicationPolicy(data: UpdateManyCommunicationPolicy) {
	try {
		let communicationPolicies = await updateManyCommunicationPolicy(data);
		serverLogger.info(communicationPolicies.count + " CommunicationPolicies Updated Successfully: ");
		return communicationPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a device and associated resources based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateDevice
 * @param {CreateOneDevice} data - An object containing the data for creating a device.
 * @returns {Promise<Object>} - A promise that resolves to the created device.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleCreateDevice(data: CreateOneDevice): Promise<Object> {
	try {
		let device = await createOneDevice(data);
let project = await postgres.project.findUnique({
				where: { id: device.projectId },
				include: { Organization: {
					select: {name: true}
				} },
		});
		let organization: any = null;
		if (project?.Organization) {
			organization = project.Organization
		}
		let item = await mongo.item.findUnique({
			where: { id: device.itemId },
			include: { ItemType: true, CommunicationPolicy: true },
		});
		let vendor = await readOneVendor({
				vendor: {
								where: { id: item?.ItemType?.vendorId },
								select: { name: true },
							}, 
						});
		let certificate = await createCertificate(true);
		if(item?.CommunicationPolicy.protocol === 'MQTT') {
			let thing = await createThing({
				thingName: device.id,
				thingTypeName: `${organization?.name}-${vendor?.name}-${item?.ItemType?.name}`,
			});
			if (thing.thingName && item && item.ItemType) {
				let payload = {
					state: {
						desired: {
							welcome: "aws-iot",
						},
					},
				};
				let shadow = await updateThingShadow(thing.thingName, payload);
				if (certificate && certificate.certificatePem) {
					//let registerCert = await registerCertificate({ certificatePem: certificate.certificatePem, status: "ACTIVE", caCertificatePem: process.env.CA_CERT });
					if (certificate && certificate.certificateArn) {
						let attachCert = await attachThingPrincipal({
							thingName: thing.thingName,
							principal: certificate.certificateArn,
						});
						let connectionString = `/mqtt/device/${device.id}`
						await createOneConnectionPolicy({
							connectionPolicy: {
								data: {
									connectionString: connectionString,
									CommunicationPolicy: {
										connect: {
											id: device.communicationPolicyId,
										},
									},
									shadowName: thing.thingName,
									Certificate: {
										create: {
											certificateARN: certificate.certificateArn,
											certificateId: certificate.certificateId,
											certificatePEM: certificate.certificatePem,
											privateKey: certificate.keyPair?.PrivateKey,
											publicKey: certificate.keyPair?.PublicKey,
										},
									},
									Device: { connect: { id: device.id } },
									communicationType: 'MQTT',
									connectionType: 'MQTT',
								},
							},
						});
						await addThingToThingGroup(thing.thingName, `Item-${organization?.name}-${vendor?.name}-${item.name}`);
						await addThingToThingGroup(thing.thingName, `ItemType-${organization?.name}-${vendor?.name}-${item.ItemType.name}`);
						let thingGroups = await listThingGroups({});
						let isThingGroupExist = false;
						if (thingGroups?.thingGroups) {
							for (let thingGroup of thingGroups?.thingGroups) {
								if (thingGroup?.groupName === `Project-${organization?.name}-${device?.projectId}`) {
									isThingGroupExist = true;
									break;
								}
							}
						}
						if (!isThingGroupExist) {
							await ({
								thingGroupName: `Project-${organization?.name}-${device?.projectId}`,
							});
						}
						await addThingToThingGroup(thing.thingName, `Project-${organization?.name}-${device?.projectId}`);
						await attachPolicyToDevice("Test-Policy-ACS", certificate.certificateArn);
						let confUrl = process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id;
						await createRuleDestination(confUrl);
						await createIoTRuleWithHttpAction({
							ruleType: "url",
							ruleName: `https_shadow_update_${device.id}`,
							sql: `SELECT * FROM '$aws/things/${device.id}/shadow/update'`,
							url: process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id + "/reported",
							confirmationUrl: confUrl,
							roleArn: "",
						});
					}
				}
			}
		}
		else if(item?.CommunicationPolicy.protocol === 'OCPP') {
			let connectionString = `/ocpp/device/${device.id}`
			await createOneConnectionPolicy({
				connectionPolicy: {
					data: {
						connectionString: connectionString,
						CommunicationPolicy: {
							connect: {
								id: device.communicationPolicyId,
							},
						},
						Certificate: {
							create: {
								certificateARN: certificate.certificateArn,
								certificateId: certificate.certificateId,
								certificatePEM: certificate.certificatePem,
								privateKey: certificate.keyPair?.PrivateKey,
								publicKey: certificate.keyPair?.PublicKey,
							},
						},
						Device: { connect: { id: device.id } },
						communicationType: 'OCPP',
						connectionType: 'WEBSOCKET',
					},
				},
			});
		}
		else if(item?.CommunicationPolicy.protocol === 'WEBSOCKET') { 
			let connectionString = `/ws/device/${device.id}`
			await createOneConnectionPolicy({
				connectionPolicy: {
					data: {
						connectionString: connectionString,
						CommunicationPolicy: {
							connect: {
								id: device.communicationPolicyId,
							},
						},
						Certificate: {
							create: {
								certificateARN: certificate.certificateArn,
								certificateId: certificate.certificateId,
								certificatePEM: certificate.certificatePem,
								privateKey: certificate.keyPair?.PrivateKey,
								publicKey: certificate.keyPair?.PublicKey,
							},
						},
						Device: { connect: { id: device.id } },
						communicationType: 'OCPP',
						connectionType: 'WEBSOCKET',
					},
				},
			});
		}
		else if(item?.CommunicationPolicy.protocol === 'HTTP') { 
			let connectionString = `http/device/${device.id}`
			await createOneConnectionPolicy({
				connectionPolicy: {
					data: {
						connectionString: connectionString,
						CommunicationPolicy: {
							connect: {
								id: device.communicationPolicyId,
							},
						},
						Certificate: {
							create: {
								certificateARN: certificate.certificateArn,
								certificateId: certificate.certificateId,
								certificatePEM: certificate.certificatePem,
								privateKey: certificate.keyPair?.PrivateKey,
								publicKey: certificate.keyPair?.PublicKey,
							},
						},
						Device: { connect: { id: device.id } },
						communicationType: 'HTTP',
						connectionType: 'API',
					},
				},
			});
		}
		else if(item?.CommunicationPolicy.protocol === 'BLEMESH') { 
			let connectionString = `/http/${device.id}`
			await createOneConnectionPolicy({
				connectionPolicy: {
					data: {
						connectionString: connectionString,
						CommunicationPolicy: {
							connect: {
								id: device.communicationPolicyId,
							},
						},
						Certificate: {
							create: {
								certificateARN: certificate.certificateArn,
								certificateId: certificate.certificateId,
								certificatePEM: certificate.certificatePem,
								privateKey: certificate.keyPair?.PrivateKey,
								publicKey: certificate.keyPair?.PublicKey,
							},
						},
						Device: { connect: { id: device.id } },
						communicationType: 'HTTP',
						connectionType: 'API',
					},
				},
			});
		}
		else if(item?.CommunicationPolicy.protocol === 'ZIGBEE') { 
			let connectionString = `/http/${device.id}`
			await createOneConnectionPolicy({
				connectionPolicy: {
					data: {
						connectionString: connectionString,
						CommunicationPolicy: {
							connect: {
								id: device.communicationPolicyId,
							},
						},
						Certificate: {
							create: {
								certificateARN: certificate.certificateArn,
								certificateId: certificate.certificateId,
								certificatePEM: certificate.certificatePem,
								privateKey: certificate.keyPair?.PrivateKey,
								publicKey: certificate.keyPair?.PublicKey,
							},
						},
						Device: { connect: { id: device.id } },
						communicationType: 'HTTP',
						connectionType: 'API',
					},
				},
			});
		}
		serverLogger.info("Device Successfully Generated: " + device.id);
				return device;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple devices and associated resources based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateManyDevice
 * @param {CreateOneDevice[]} data - An array of objects containing the data for creating devices.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of the created devices.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleCreateManyDevice(data: CreateOneDevice[]) {
	try {
		let devices = await createManyDevice(data);
		serverLogger.info(devices.length + " Devices Successfully Generated");
		return devices;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to retrieve information about a device based on the provided criteria.
 *
 * @async
 * @function
 * @name handleReadDevice
 * @param {ReadOneDevice} data - An object containing criteria for retrieving device information.
 * @returns {Promise<Object | null>} - A promise that resolves to the retrieved device information, or null if not found.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadDevice(data: ReadOneDevice) {
	try {
		let device = await readOneDevice(data);
		serverLogger.info("Device Retrieved Successfully: " + device?.id);
		return device;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to retrieve multiple devices based on the provided criteria.
 *
 * @async
 * @function
 * @name handleReadManyDevice
 * @param {ReadManyDevice} data - An object containing criteria for retrieving multiple devices.
 * @returns {Promise<Array<Object>>} - A promise that resolves to an array of retrieved devices.
 * @throws {Error} If an error occurs during the process.
 */
export async function handleReadManyDevice(data: ReadManyDevice) {
	try {
		let devices = await readManyDevice(data);
		serverLogger.info(devices.length + " Devices Successfully Retrieved");
		return devices;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a single device based on the provided criteria.
 *
 * @async
 * @function
 * @name handleDeleteDevice
 * @param {DeleteOneDevice} data - An object containing criteria for deleting a device.
 * @returns {Promise<Object>} - A promise that resolves to the deleted device.
 * @throws {Error} If an error occurs during the deletion process.
 */
export async function handleDeleteDevice(data: DeleteOneDevice) {
	try {
		let device: any = await deleteOneDevice(data);
		serverLogger.info("Device Deleted Successfully: " + device.id);
		return device;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple devices based on the provided criteria.
 *
 * @async
 * @function
 * @name handleDeleteManyDevice
 * @param {DeleteOneDevice[]} data - An array of objects, each containing criteria for deleting a device.
 * @returns {Promise<Object>} - A promise that resolves to information about the deletion, including the count of deleted devices.
 * @throws {Error} If an error occurs during the deletion process.
 */
export async function handleDeleteManyDevice(data: DeleteOneDevice[]) {
	try {
		let devices: any = await deleteManyDevice(data);
		serverLogger.info(devices.count + " Devices Deleted Successfully: ");
		return devices;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a device with the provided data.
 *
 * @async
 * @function
 * @name handleUpdateDevice
 * @param {UpdateOneDevice} data - An object containing the criteria and updated data for the device.
 * @returns {Promise<Object>} - A promise that resolves to the updated device information.
 * @throws {Error} If an error occurs during the update process.
 */
export async function handleUpdateDevice(data: UpdateOneDevice) {
	try {
		if ((data.connectionPolicy || data.pricingPolicy) && (!data.connectionPolicy?.where || !data.pricingPolicy?.where)) {
			let initialDevice = await mongo.device.findUnique({
				where: {
					id: data.device.where.id,
				},
				select: {
					ConnectionPolicy: true,
					PricingPolicy: true,
				},
			});
			if (data.connectionPolicy && !data.connectionPolicy.where && initialDevice?.ConnectionPolicy?.id !== undefined) {
				throw "ConnectionPolicy already exist in Device " + data.device.where.id;
			}
			if (data.pricingPolicy && !data.pricingPolicy.where && initialDevice?.PricingPolicy?.id !== undefined) {
				throw "PricingPolicy already exist in Device " + data.device.where.id;
			}
		}
		let device = await updateOneDevice(data);
		let item = await mongo.item.findUnique({
			where: { id: device.itemId },
			include: { ItemType: true },
		});
		if (device?.id) {
			if (item?.ItemType?.name && item?.ItemType?.vendorId) {
				let vendor = await readOneVendor({
					vendor: {
						where: { id: item.vendorId },
						select: { name: true, organizationId: true },
					},
				});
				let organization;
				if (vendor?.organizationId) {
					organization = await readOneOrganization({
						where: { id: vendor.organizationId },
						select: { name: true },
					});
				}
				await updateThing({
					thingName: device?.id,
					thingTypeName: `${organization?.name}-${vendor?.name}-${item?.ItemType?.name}`,
				});
			} else {
				await updateThing({ thingName: device?.id });
			}
		}
		serverLogger.info("Device Updated Successfully: " + device.id);
		return device;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple devices with the provided data.
 *
 * @async
 * @function
 * @name handleUpdateManyDevice
 * @param {UpdateManyDevice} data - An object containing the criteria and updated data for multiple devices.
 * @returns {Promise<Object>} - A promise that resolves to the information about the updated devices.
 * @throws {Error} If an error occurs during the update process.
 */
export async function handleUpdateManyDevice(data: UpdateManyDevice) {
	try {
		let devices = await updateManyDevice(data);
		serverLogger.info(devices.count + " Devices Updated Successfully: ");
		return devices;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a new item with the provided data.
 *
 * @async
 * @function
 * @name handleCreateItem
 * @param {CreateOneItem} data - An object containing the data to create a new item.
 * @returns {Promise<Object>} - A promise that resolves to the information about the created item and its associated Thing Group.
 * @throws {Error} If an error occurs during the item creation process.
 */
export async function handleCreateItem(data: CreateOneItem): Promise<Object> {
	try {
		let attributes: Record<string, string> = {};
		let item = await createOneItem(data);
		let configuration = await mongo.itemConfiguration.findFirst({
			where: { id: item.itemConfigurationId },
			include: { ItemConfigParameters: {
				include: {
					Parameter: true,
				}
			} },
		});
		let vendor = await readOneVendor({
			vendor: {
				where: { id: item.vendorId },
				select: { name: true, organizationId: true },
			},
		});
		let organization;
		if (vendor?.organizationId) {
			organization = await readOneOrganization({
				where: { id: vendor.organizationId },
				select: { name: true },
			});
		}
		configuration?.ItemConfigParameters.map((e: Record<string, any>) => {
			if (e.Parameter.type) {
				if (e.Parameter.type !== "STRING") {
					if (e.Parameter.type === "JSON" || e.Parameter.type === "STRING_ARRAY") {
						attributes[e.Parameter.name] = JSON.stringify(e.Parameter.value ? [e.Parameter.type] : Object);
						return;
					} else {
						attributes[e.Parameter.name] = String(e.Parameter.value);
						return;
					}
				}
				attributes[e.Parameter.name] = e.Parameter.value[e.Parameter.type];
				return;
			} else return;
		});
		let tags = item.tags.map((e, i) => {
			return { Key: `${i}`, Value: `${e}` };
		});
		let itemThingGroup = await createThingGroup({
			thingGroupName: `Item-${organization?.name}-${vendor?.name}-${item.name}`,
			description: item.description || "",
			tags: tags,
			attributes: attributes,
		});
		serverLogger.info("Item Successfully Generated: " + item.id);
		return { item, itemThingGroup };
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple items with the provided data.
 *
 * @async
 * @function
 * @name handleCreateManyItem
 * @param {CreateOneItem[]} data - An array of objects containing the data to create multiple items.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the created items.
 * @throws {Error} If an error occurs during the item creation process.
 */
export async function handleCreateManyItem(data: CreateOneItem[]) {
	try {
		let items = await createManyItem(data);
		serverLogger.info(items.length + " Items Successfully Generated");
		return items;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read information about a specific item.
 *
 * @async
 * @function
 * @name handleReadItem
 * @param {ReadOneItem} data - An object containing criteria to read information about a specific item.
 * @returns {Promise<Object>} - A promise that resolves to information about the read item.
 * @throws {Error} If an error occurs during the item reading process.
 */
export async function handleReadItem(data: ReadOneItem) {
	try {
		let item = await readOneItem(data);
		serverLogger.info("Item Retrieved Successfully: " + item?.id);
		return item;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read information about multiple items based on the provided criteria.
 *
 * @async
 * @function
 * @name handleReadManyItem
 * @param {ReadManyItem} data - An object containing criteria to read information about multiple items.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the read items.
 * @throws {Error} If an error occurs during the item reading process.
 */
export async function handleReadManyItem(data: ReadManyItem) {
	try {
		let items = await readManyItem(data);
		serverLogger.info(items.length + " Items Successfully Retrieved");
		return items;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a specific item.
 *
 * @async
 * @function
 * @name handleDeleteItem
 * @param {DeleteOneItem} data - An object containing criteria to delete a specific item.
 * @returns {Promise<Object>} - A promise that resolves to information about the deleted item.
 * @throws {Error} If an error occurs during the item deletion process.
 */
export async function handleDeleteItem(data: DeleteOneItem) {
	try {
		let item: any = await deleteOneItem(data);
		serverLogger.info("Item Deleted Successfully: " + item.id);
		return item;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple items based on the provided criteria.
 *
 * @async
 * @function
 * @name handleDeleteManyItem
 * @param {DeleteOneItem[]} data - An array of objects containing criteria to delete multiple items.
 * @returns {Promise<Object>} - A promise that resolves to information about the deleted items.
 * @throws {Error} If an error occurs during the item deletion process.
 */
export async function handleDeleteManyItem(data: DeleteOneItem[]) {
	try {
		let items: any = await deleteManyItem(data);
		serverLogger.info(items.count + " Items Deleted Successfully: ");
		return items;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a specific item.
 *
 * @async
 * @function
 * @name handleUpdateItem
 * @param {UpdateOneItem} data - An object containing information to update a specific item.
 * @returns {Promise<Object>} - A promise that resolves to information about the updated item.
 * @throws {Error} If an error occurs during the item update process.
 */
export async function handleUpdateItem(data: UpdateOneItem) {
	try {
		if (data.image && !data.image?.where) {
			let initialItem = await mongo.item.findUnique({
				where: {
					id: data.item.where.id,
				},
				select: {
					image: true,
				},
			});
			if (initialItem?.image !== null) {
				throw "Image already exist in Item " + data.item.where.id;
			}
		}
		let item = await updateOneItem(data);
		if (item.name && item.vendorId) {
			let vendor = await readOneVendor({
				vendor: {
					where: { id: item.vendorId },
					select: { name: true, organizationId: true },
				},
			});
			let organization;
			if (vendor?.organizationId) {
				organization = await readOneOrganization({
					where: { id: vendor.organizationId },
					select: { name: true },
				});
			}
			if (!item.description) {
				item.description = "";
			}
			await updateThingGroup({
				thingGroupName: `Item-${organization?.name}-${vendor?.name}-${item.name}`,
				thingGroupProperties: {
					thingGroupDescription: item.description,
				},
			});
		}
		serverLogger.info("Item Updated Successfully: " + item.id);
		return item;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple items.
 *
 * @async
 * @function
 * @name handleUpdateManyItem
 * @param {UpdateManyItem} data - An object containing information to update multiple items.
 * @returns {Promise<Object>} - A promise that resolves to information about the updated items.
 * @throws {Error} If an error occurs during the items update process.
 */
export async function handleUpdateManyItem(data: UpdateManyItem) {
	try {
		let items = await updateManyItem(data);
		serverLogger.info(items.count + " Items Updated Successfully: ");
		return items;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a single item type.
 *
 * @async
 * @function
 * @name handleCreateItemType
 * @param {CreateOneItemType} data - An object containing information to create a single item type.
 * @returns {Promise<Object>} - A promise that resolves to information about the created item type.
 * @throws {Error} If an error occurs during the item type creation process.
 */
export async function handleCreateItemType(data: CreateOneItemType): Promise<Object> {
	try {
		let itemType = await mongo.itemType.create({
			data: {
				...data.itemType.data,
			},
			include: {
				Parameters: true
			}
		});
		let vendor = await readOneVendor({
			vendor: {
				where: { id: itemType.vendorId },
				select: { name: true, organizationId: true },
			},
		});
		let organization;
		if (vendor?.organizationId) {
			organization = await readOneOrganization({
				where: { id: vendor.organizationId },
				select: { name: true },
			});
		}
		let attributes: Record<string, string> = {};
		itemType.Parameters.map((e: Record<string, any>) => {
			if (e.type) {
				if (e.type !== "STRING") {
					if (e.type === "JSON" || e.type === "STRING_ARRAY") {
						attributes[e.name] = JSON.stringify(e.value ? [e.type] : Object);
						return;
					} else {
						attributes[e.name] = String(e.value ? [e.type] : Object);
						return;
					}
				}
				attributes[e.name] = e.value[e.type];
				return;
			} else return;
		});
		const keys: any = Object.keys(attributes);
		const first3Keys = keys.slice(0, 3);
		const reducedAttr: any = {};
		for (const key of first3Keys) {
			reducedAttr[key] = attributes[key];
		}
		let thingType = await createThingType({
			thingTypeName: `${organization?.name}-${vendor?.name}-${itemType.name}`,
			description: itemType.description || "",
			tags: [{ Key: "vendor", Value: itemType.vendorId }],
			attributes: reducedAttr,
		});
		let thingGroup = await createThingGroup({
			thingGroupName: `ItemType-${organization?.name}-${vendor?.name}-${itemType.name}`,
			description: itemType.description || "",
			tags: [{ Key: "vendor", Value: itemType.vendorId }],
			attributes: reducedAttr,
		});
		serverLogger.info("ItemType Successfully Generated: " + itemType.id);
		return { itemType, thingGroup, thingType };
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple item types.
 *
 * @async
 * @function
 * @name handleCreateManyItemType
 * @param {CreateOneItemType[]} data - An array of objects containing information to create multiple item types.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the created item types.
 * @throws {Error} If an error occurs during the item types creation process.
 */
export async function handleCreateManyItemType(data: CreateOneItemType[]) {
	try {
		let itemTypes = await createManyItemType(data);
		serverLogger.info(itemTypes.length + " ItemTypes Successfully Generated");
		return itemTypes;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read information about a specific item type.
 *
 * @async
 * @function
 * @name handleReadItemType
 * @param {ReadOneItemType} data - An object containing information to identify the item type to be read.
 * @returns {Promise<Object>} - A promise that resolves to information about the retrieved item type.
 * @throws {Error} If an error occurs during the item type retrieval process.
 */
export async function handleReadItemType(data: ReadOneItemType) {
	try {
		let itemType = await readOneItemType(data);
		serverLogger.info("ItemType Retrieved Successfully: " + itemType?.id);
		return itemType;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read information about multiple item types.
 *
 * @async
 * @function
 * @name handleReadManyItemType
 * @param {ReadManyItemType} data - An object containing information to filter and retrieve multiple item types.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the retrieved item types.
 * @throws {Error} If an error occurs during the item types retrieval process.
 */
export async function handleReadManyItemType(data: ReadManyItemType) {
	try {
		let itemTypes = await readManyItemType(data);
		serverLogger.info(itemTypes.length + " ItemTypes Successfully Retrieved");
		return itemTypes;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a specific item type.
 *
 * @async
 * @function
 * @name handleDeleteItemType
 * @param {DeleteOneItemType} data - An object containing information to identify the item type to be deleted.
 * @returns {Promise<Object>} - A promise that resolves to information about the deleted item type.
 * @throws {Error} If an error occurs during the item type deletion process.
 */
export async function handleDeleteItemType(data: DeleteOneItemType) {
	try {
		let itemType: any = await deleteOneItemType(data);
		serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
		return itemType;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple item types.
 *
 * @async
 * @function
 * @name handleDeleteManyItemType
 * @param {DeleteOneItemType[]} data - An array of objects containing information to identify and delete multiple item types.
 * @returns {Promise<Object>} - A promise that resolves to information about the deleted item types.
 * @throws {Error} If an error occurs during the item types deletion process.
 */
export async function handleDeleteManyItemType(data: DeleteOneItemType[]) {
	try {
		let itemTypes: any = await deleteManyItemType(data);
		serverLogger.info(itemTypes.count + " ItemTypes Deleted Successfully: ");
		return itemTypes;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update information about a specific item type.
 *
 * @async
 * @function
 * @name handleUpdateItemType
 * @param {UpdateOneItemType} data - An object containing information to identify and update the item type.
 * @returns {Promise<Object>} - A promise that resolves to information about the updated item type.
 * @throws {Error} If an error occurs during the item type update process.
 */
export async function handleUpdateItemType(data: UpdateOneItemType) {
	try {
		let itemType: any = await updateOneItemType(data);
		serverLogger.info("ItemType Updated Successfully: " + itemType.id);
		return itemType;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update information about multiple item types.
 *
 * @async
 * @function
 * @name handleUpdateManyItemType
 * @param {UpdateManyItemType} data - An object containing information to filter and update multiple item types.
 * @returns {Promise<Object>} - A promise that resolves to information about the updated item types.
 * @throws {Error} If an error occurs during the item types update process.
 */
export async function handleUpdateManyItemType(data: UpdateManyItemType) {
	try {
		let itemTypes = await updateManyItemType(data);
		serverLogger.info(itemTypes.count + " ItemTypes Updated Successfully: ");
		return itemTypes;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a messaging policy based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateMessagingPolicy
 * @param {CreateOneMessagingPolicy} data - An object containing information to create a messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to information about the generated messaging policy.
 * @throws {Error} If an error occurs during the messaging policy creation process.
 */
export async function handleCreateMessagingPolicy(data: CreateOneMessagingPolicy): Promise<Object> {
	try {
//need to verify parameter id must be in item type
		let messagingPolicy = await createOneMessagingPolicy(data);
		serverLogger.info("MessagingPolicy Successfully Generated: " + messagingPolicy.id);
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple messaging policies based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateManyMessagingPolicy
 * @param {CreateOneMessagingPolicy[]} data - An array of objects containing information to create messaging policies.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the generated messaging policies.
 * @throws {Error} If an error occurs during the messaging policy creation process.
 */
export async function handleCreateManyMessagingPolicy(data: CreateOneMessagingPolicy[]) {
	try {
		let messagingPolicies = await createManyMessagingPolicy(data);
		serverLogger.info(messagingPolicies.length + " MessagingPolicies Successfully Generated");
		return messagingPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read a single messaging policy based on the provided data.
 *
 * @async
 * @function
 * @name handleReadMessagingPolicy
 * @param {ReadOneMessagingPolicy} data - Object containing information to read a messaging policy.
 * @returns {Promise<Object|null>} - A promise that resolves to information about the retrieved messaging policy or null if not found.
 * @throws {Error} If an error occurs during the messaging policy retrieval process.
 */
export async function handleReadMessagingPolicy(data: ReadOneMessagingPolicy) {
	try {
		let messagingPolicy = await readOneMessagingPolicy(data);
		serverLogger.info("MessagingPolicy Retrieved Successfully: " + messagingPolicy?.id);
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to read multiple messaging policies based on the provided data.
 *
 * @async
 * @function
 * @name handleReadManyMessagingPolicy
 * @param {ReadManyMessagingPolicy} data - Object containing information to read multiple messaging policies.
 * @returns {Promise<Object[]>} - A promise that resolves to an array of information about the retrieved messaging policies.
 * @throws {Error} If an error occurs during the messaging policies retrieval process.
 */
export async function handleReadManyMessagingPolicy(data: ReadManyMessagingPolicy) {
	try {
		let messagingPolicies = await readManyMessagingPolicy(data);
		serverLogger.info(messagingPolicies.length + " MessagingPolicies Successfully Retrieved");
		return messagingPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a single messaging policy based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteMessagingPolicy
 * @param {DeleteOneMessagingPolicy} data - Object containing information to delete a messaging policy.
 * @returns {Promise<Object|null>} - A promise that resolves to information about the deleted messaging policy or null if not found.
 * @throws {Error} If an error occurs during the messaging policy deletion process.
 */
export async function handleDeleteMessagingPolicy(data: DeleteOneMessagingPolicy) {
	try {
		let messagingPolicy: any = await deleteOneMessagingPolicy(data);
		serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple messaging policies based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteManyMessagingPolicy
 * @param {DeleteOneMessagingPolicy[]} data - An array of objects containing information to delete messaging policies.
 * @returns {Promise<Object>} - A promise that resolves to information about the deleted messaging policies.
 * @throws {Error} If an error occurs during the messaging policies deletion process.
 */
export async function handleDeleteManyMessagingPolicy(data: DeleteOneMessagingPolicy[]) {
	try {
		let messagingPolicies: any = await deleteManyMessagingPolicy(data);
		serverLogger.info(messagingPolicies.count + " MessagingPolicies Deleted Successfully: ");
		return messagingPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a single messaging policy based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateMessagingPolicy
 * @param {UpdateOneMessagingPolicy} data - Object containing information to update a messaging policy.
 * @returns {Promise<Object|null>} - A promise that resolves to information about the updated messaging policy or null if not found.
 * @throws {Error} If an error occurs during the messaging policy update process.
 */
export async function handleUpdateMessagingPolicy(data: UpdateOneMessagingPolicy) {
	try {
		let messagingPolicy: any = await updateOneMessagingPolicy(data);
		serverLogger.info("MessagingPolicy Updated Successfully: " + messagingPolicy.id);
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple messaging policies based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateManyMessagingPolicy
 * @param {UpdateManyMessagingPolicy} data - An array of objects containing information to update messaging policies.
 * @returns {Promise<Object>} - A promise that resolves to information about the updated messaging policies.
 * @throws {Error} If an error occurs during the messaging policies update process.
 */
export async function handleUpdateManyMessagingPolicy(data: UpdateManyMessagingPolicy) {
	try {
		let messagingPolicies = await updateManyMessagingPolicy(data);
		serverLogger.info(messagingPolicies.count + " MessagingPolicies Updated Successfully: ");
		return messagingPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create a single transaction based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateTransaction
 * @param {CreateOneTransaction} data - Object containing information to create a transaction.
 * @returns {Promise<Object>} A promise that resolves to the created transaction.
 * @throws {Error} If an error occurs during the transaction creation process.
 */
export async function handleCreateTransaction(data: CreateOneTransaction): Promise<Object> {
	try {
		let transaction = await createOneTransaction(data);
		serverLogger.info("Transaction Successfully Generated: " + transaction.id);
		return transaction;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to create multiple transactions based on the provided data.
 *
 * @async
 * @function
 * @name handleCreateManyTransaction
 * @param {CreateOneTransaction[]} data - An array of objects containing information to create transactions.
 * @returns {Promise<Object[]>} A promise that resolves to an array of created transactions.
 * @throws {Error} If an error occurs during the transactions creation process.
 */
export async function handleCreateManyTransaction(data: CreateOneTransaction[]) {
	try {
			let transactions = await createManyTransaction(data);
			serverLogger.info(transactions.length + " Transactions Successfully Generated");
			return transactions;
			} catch (err) {
		throw err;
	}
}

/**
 * Controller function to retrieve a single transaction based on the provided data.
 *
 * @async
 * @function
 * @name handleReadTransaction
 * @param {ReadOneTransaction} data - Object containing information to retrieve a transaction.
 * @returns {Promise<Object>} A promise that resolves to the retrieved transaction.
 * @throws {Error} If an error occurs during the transaction retrieval process.
 */
export async function handleReadTransaction(data: ReadOneTransaction) {
	try {
		let transaction = await readOneTransaction(data);
		serverLogger.info("Transaction Retrieved Successfully: " + transaction?.id);
		return transaction;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to retrieve multiple transactions based on the provided data.
 *
 * @async
 * @function
 * @name handleReadManyTransaction
 * @param {ReadManyTransaction} data - Object containing information to retrieve transactions.
 * @returns {Promise<Object[]>} A promise that resolves to an array of retrieved transactions.
 * @throws {Error} If an error occurs during the transactions retrieval process.
 */
export async function handleReadManyTransaction(data: ReadManyTransaction) {
	try {
		let transactions = await readManyTransaction(data);
		serverLogger.info(transactions.length + " Transactions Successfully Retrieved");
		return transactions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete a single transaction based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteTransaction
 * @param {DeleteOneTransaction} data - Object containing information to delete a transaction.
 * @returns {Promise<Object>} A promise that resolves to the deleted transaction.
 * @throws {Error} If an error occurs during the transaction deletion process.
 */
export async function handleDeleteTransaction(data: DeleteOneTransaction) {
	try {
		let transaction: any = await deleteOneTransaction(data);
		serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
		return transaction;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to delete multiple transactions based on the provided data.
 *
 * @async
 * @function
 * @name handleDeleteManyTransaction
 * @param {DeleteOneTransaction[]} data - An array of objects containing information to delete transactions.
 * @returns {Promise<Object>} A promise that resolves to information about the deleted transactions.
 * @throws {Error} If an error occurs during the transactions deletion process.
 */
export async function handleDeleteManyTransaction(data: DeleteOneTransaction[]) {
	try {
		let transactions: any = await deleteManyTransaction(data);
		serverLogger.info(transactions.count + " Transactions Deleted Successfully: ");
		return transactions;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update a single transaction based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateTransaction
 * @param {UpdateOneTransaction} data - Object containing information to update a transaction.
 * @returns {Promise<Object>} A promise that resolves to information about the updated transaction.
 * @throws {Error} If an error occurs during the transaction update process.
 */
export async function handleUpdateTransaction(data: UpdateOneTransaction) {
	try {
		let transaction: any = await updateOneTransaction(data);
		serverLogger.info("Transaction Updated Successfully: " + transaction.id);
		return transaction;
	} catch (err) {
		throw err;
	}
}

/**
 * Controller function to update multiple transactions based on the provided data.
 *
 * @async
 * @function
 * @name handleUpdateManyTransaction
 * @param {UpdateManyTransaction} data - An array of objects containing information to update transactions.
 * @returns {Promise<Object>} A promise that resolves to information about the updated transactions.
 * @throws {Error} If an error occurs during the transactions update process.
 */
export async function handleUpdateManyTransaction(data: UpdateManyTransaction) {
	try {
		let transactions = await updateManyTransaction(data);
		serverLogger.info(transactions.count + " Transactions Updated Successfully: ");
		return transactions;
	} catch (err) {
		throw err;
	}
}
