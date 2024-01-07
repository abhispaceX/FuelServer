import { $Enums, CommunicationPolicy, ItemType, MessagingPolicy, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcCommunicationPolicyCreate,
	srvcCommunicationPolicyUpdate,
	srvcItemTypeReadById,
	srvcItemTypeReadFirstorThrow,
	srvcMessagingPolicyCreate,
	srvcMessagingPolicyUpdate,
	srvcParameterReadById,
	srvcParameterReadFirst,
} from "../../data/services";

import { MongoPrismaTransaction } from "../../data/services/index";
import { mongo } from "../../data/prisma";

type handleCommunicationPolicyData = {
	name: string;
	protocol: $Enums.ProtocolType;
	itemTypeId: string;
	isFirmareControlled: boolean;
};

type handleMessagingPolicyData = {
	topic: string;
	parameterIds: string[];
	communicationPolicyId: string;
	payloadFormat?: string;
	confPayloadFormat?: string;
	QOS?: number;
	retain?: boolean;
	messageExpiry?: number;
	correlationData?: string;
	frequency?: number;
	isLoggedMessage?: boolean;
	messageType?: $Enums.MessageType;
	commandType?: $Enums.CommandType;
	policyType?: $Enums.PolicyType;
};

/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreate
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */

export async function handleCommunicationPolicyCreate(data: handleCommunicationPolicyData) {
	try {
		const { communicationPolicy, baseMessagingPolicies } = await mongo.$transaction(async (transaction) => {
			const _itemType = await srvcItemTypeReadById(data.itemTypeId);
			if (!_itemType) {
				throw new Error("Invalid Item Type Id, This Item Type does not exist.");
			}
			const communicationPolicy = await srvcCommunicationPolicyCreate(
				{ data: {...data, version: 1.0} },
				transaction
			);
			let baseMessagingPolicies;
			if(communicationPolicy.isFirmwareControlled){
				baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
			}
			return {
				communicationPolicy,
				baseMessagingPolicies,
			};
		},
		{
			timeout: 20000,
		});
		return { communicationPolicy, baseMessagingPolicies };
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreate
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */

export async function handleCommunicationPolicyCreateMany(data: handleCommunicationPolicyData, transaction: any) {
	try {
		const _itemType = await srvcItemTypeReadById(data.itemTypeId);
		if (!_itemType) {
			throw new Error("Invalid Item Type Id, This Item Type does not exist.");
		}
		const communicationPolicy = await srvcCommunicationPolicyCreate({ data: { ...data, version: 1.0 } }, transaction);
		let baseMessagingPolicies;
		if (communicationPolicy.isFirmwareControlled) {
			baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
		}
		return {
			communicationPolicy,
			baseMessagingPolicies,
		};;
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the update of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyUpdate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleCommunicationPolicyData} data - The data to update the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policy.
 *
 * @throws {Error} If there is an error during the communication policy update.
 *
 */

export async function handleCommunicationPolicyUpdate(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicy[] },
	data: handleCommunicationPolicyData
) {
	if (data.itemTypeId) {
		const itemType = await srvcItemTypeReadById(data.itemTypeId);
		if (!itemType) {
			throw new Error("Invalid Item Type Id, This Item Type does not exist.");
		}
		//Retrieve parameters from messaging policies and validate if itemType supports these parameters.
		let communicationPolicyParameterIds: string[] = [];
		if (communicationPolicy?.Messages) {
			communicationPolicy?.Messages.forEach((e: any) => {
				if (e.parameterIds) communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
			});
		}
		communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
		const validateParameterSet = async (itemTypeParams: string[], commPolParams: string[]) => {
			let invalidParameters: Parameter[] = [];
			for (let i = 0; i < commPolParams.length; i++) {
				if (!itemTypeParams.includes(commPolParams[i])) {
					let parameter = await srvcParameterReadById(commPolParams[i]);
					if (parameter) invalidParameters.push(parameter);
				}
			}
			return invalidParameters;
		};
		let invalidParameters: Parameter[] = await validateParameterSet(itemType.parameterIds, communicationPolicyParameterIds);
		if (invalidParameters.length > 0) {
			let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
			throw new Error(`Item Type does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
		}
	}
	const updatedCommunicationPolicy = await srvcCommunicationPolicyUpdate({
		where: { id: communicationPolicy.id },
		data: { ...data },
	});
	return updatedCommunicationPolicy;
}

/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */

export async function handleMessagingPolicyCreate(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicy[] },
	data: handleMessagingPolicyData
) {
	let protocol = communicationPolicy?.protocol.toLowerCase();
	try {
		if (!data.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
			data.topic = `${protocol}/device/@{deviceId}/` + data.topic;
		}
		if (
			communicationPolicy.Messages &&
			communicationPolicy.Messages.filter((e: any) => {
				return e.topic === data.topic;
			}).length > 0
		)
			throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
		if (data.policyType === "SYNC") {
			throw new Error("Sync Messaging Type already exists in this communication Policy.");
		}
		if (data.parameterIds) {
			const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
			if (!itemType) throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
			const allIncluded = data.parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
			}
		}
		data.communicationPolicyId = communicationPolicy?.id;
		const messagingPolicy = await srvcMessagingPolicyCreate({
			data: { ...data },
		});
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the update of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyUpdate
 * @param {MessagingPolicy} messagingPolicy - The existing messaging policy object.
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for updating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy update.
 *
 */

export async function handleMessagingPolicyUpdate(
	messagingPolicy: MessagingPolicy | null,
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicy[] },
	data: handleMessagingPolicyData
) {
	try {
		let protocol = communicationPolicy?.protocol.toLowerCase();
		if (data.topic && !data.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
			data.topic = `${protocol}/device/@{deviceId}/` + data.topic;
		}
		if (
			communicationPolicy.Messages &&
			communicationPolicy.Messages.filter((e: any) => {
				return e.topic === data.topic;
			}).length > 0
		)
			throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
		if (data.policyType === "SYNC") {
			throw new Error("Sync Messaging Type already exists in this communication Policy.");
		}
		if (data.parameterIds) {
			const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
			if (!itemType) throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
			const allIncluded = data.parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
			}
		}
		const updatedMessagingPolicy = await srvcMessagingPolicyUpdate({
			where: { id: messagingPolicy?.id, communicationPolicyId: communicationPolicy?.id },
			data: { ...data },
		});
		return updatedMessagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Generates and creates base messaging policies for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseMessagingPolicies
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base messaging policies.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the generated base messaging policies.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */

export async function generateBaseMessagingPolicies(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction) {
	try {
		let baseParams = await generateBaseParameters(communicationPolicy, transaction);
		let protocol = communicationPolicy.protocol.toLowerCase();
		if (baseParams) {
			const syncMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/sync`,
						policyType: "SYNC",
						commandType: "SUBSCRIBE",
						messageType: "AUTHENTICATE",
						communicationPolicyId: communicationPolicy.id,
						Parameters: {
							connect: {
								id: baseParams.statusParam.id,
							},
						},
						QOS: 3,
						retain: true,
						payloadFormat: "{componentIds: @{componentIds}, deviceId: @{deviceId}, topics: @{topics}, publicKey: @{publicKey}}",
						confPayloadFormat: "{sync: ${status}}",
					},
				},
				transaction
			);
			const lockUnlockMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/lock`,
						policyType: "EXECUTE",
						commandType: "SUBSCRIBE",
						messageType: "LOCK_UNLOCK",
						communicationPolicyId: communicationPolicy.id,
						Parameters: {
							connect: {
								id: baseParams.statusParam.id,
							},
						},
						QOS: 3,
						retain: true,
						payloadFormat: "{lock: ${status}}",
						confPayloadFormat: "{lock: ${status}}",
					},
				},
				transaction
			);
			const otaRequestMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/ota/request`,
						policyType: "EXECUTE",
						commandType: "SUBSCRIBE",
						messageType: "UPDATE",
						communicationPolicyId: communicationPolicy.id,
						parameterIds: [],
						QOS: 3,
						retain: true,
						payloadFormat: "{actionId: @{actionId}}",
						confPayloadFormat: "",
					},
				},
				transaction
			);
			const otaValidateMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/ota/validate`,
						policyType: "EXECUTE",
						commandType: "PUBLISH",
						messageType: "UPDATE",
						communicationPolicyId: communicationPolicy.id,
						Parameters: {
							connect: {
								id: baseParams.otaRequestActionId.id,
							},
						},
						QOS: 3,
						retain: true,
						payloadFormat: "{otaRequestActionId: ${otaRequestActionId}, secret: ${secret}}",
						confPayloadFormat: "",
					},
				},
				transaction
			);
			const otaInitializeMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/ota/initialize`,
						policyType: "EXECUTE",
						commandType: "SUBSCRIBE",
						messageType: "UPDATE",
						communicationPolicyId: communicationPolicy.id,
						parameterIds: [],
						QOS: 3,
						retain: true,
						payloadFormat: "{url: @{url}}",
						confPayloadFormat: "",
					},
				},
				transaction
			);
			const publishMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/publish`,
						policyType: "EXECUTE",
						commandType: "PUBLISH",
						messageType: "NOTIFICATION",
						communicationPolicyId: communicationPolicy.id,
						Parameters: {
							connect: {
								id: baseParams.dataParam.id,
							},
						},
						QOS: 1,
						retain: true,
						payloadFormat: "{data: ${data}}",
						confPayloadFormat: "",
					},
				},
				transaction
			);
			const bootMessagePolicy = await srvcMessagingPolicyCreate(
				{
					data: {
						topic: `${protocol}/device/@{deviceId}/publish/${communicationPolicy.protocol !== "OCPP" ? "boot" : "BootNotification"}`,
						policyType: "BOOT",
						commandType: "PUBLISH",
						messageType: "CONNECTION",
						communicationPolicyId: communicationPolicy.id,
						Parameters: {
							connect: {
								id: baseParams.dataParam.id,
							},
						},
						QOS: 1,
						retain: true,
						payloadFormat: "{boot: ${status}, data: ${data}}",
						confPayloadFormat: "",
					},
				},
				transaction
			);
			return {
				syncMessagePolicy,
				lockUnlockMessagePolicy,
				publishMessagePolicy,
				otaRequestMessagePolicy,
				otaValidateMessagePolicy,
				otaInitializeMessagePolicy,
				bootMessagePolicy,
			};
		}
	} catch (err) {
		throw err;
	}
}

/**
 * Generates and retrieves base parameters for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseParameters
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base parameters.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<?Object>} - A promise that resolves to an object containing the generated base parameters, or `null` if any base parameter is not found.
 *
 * @throws {Error} If there is an error during the base parameter generation.
 *
 */

export async function generateBaseParameters(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction) {
	let statusParam = await srvcParameterReadFirst(
		{ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
		transaction
	);
	let dataParam = await srvcParameterReadFirst(
		{ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
		transaction
	);
	let otaRequestActionId = await srvcParameterReadFirst(
		{ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
		transaction
	);
	let secret = await srvcParameterReadFirst(
		{ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
		transaction
	);
	if (!statusParam || !dataParam || !otaRequestActionId || !secret) {
		return null;
	}
	return { statusParam, otaRequestActionId, dataParam, secret };
}
