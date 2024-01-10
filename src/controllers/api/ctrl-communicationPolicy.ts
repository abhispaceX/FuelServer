import { $Enums, CommunicationPolicy, MessagingPolicy, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcCommunicationPolicyCache,
	srvcCommunicationPolicyCreate,
	srvcCommunicationPolicyUpdate,
	srvcConnectionPolicyCache,
	srvcItemCache,
	srvcItemTypeCache,
	srvcItemTypeReadById,
	srvcMessagingPolicyCache,
	srvcMessagingPolicyCreate,
	srvcMessagingPolicyUpdate,
	srvcParameterCache,
	srvcParameterReadById,
	srvcParameterReadFirst,
	srvcParameterUpdate,
	srvcTransactionCache,
} from "../../data/services";

import { MongoPrismaTransaction } from "../../data/services/index";
import { mongo } from "../../data/prisma";
import { srvcActionTemplateCache } from "../../data/services/srvc-actionTemplate";

type handleCommunicationPolicyData = {
	name: string;
	protocol: $Enums.ProtocolType;
	itemTypeId: string;
	isFirmwareControlled: boolean;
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
		data = {
			isFirmwareControlled: data.isFirmwareControlled,
			itemTypeId: data.itemTypeId,
			name: data.name,
			protocol: data.protocol,
		};
		const { communicationPolicy, baseMessagingPolicies }: {communicationPolicy: any, baseMessagingPolicies: any} = await mongo.$transaction(
			async (transaction) => {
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
				};
			},
			{
				timeout: 20000,
			}
		);

		srvcCommunicationPolicyCache([communicationPolicy]);
		srvcMessagingPolicyCache(communicationPolicy.Messages);
		srvcItemTypeCache([communicationPolicy.ItemType]);
		srvcItemCache(communicationPolicy.Items);
		srvcConnectionPolicyCache(communicationPolicy.ConnectionPolicies);
		Object(baseMessagingPolicies).Keys().map((messagingPolicy: string) => {
			srvcTransactionCache(baseMessagingPolicies[messagingPolicy]?.Transactions);
			srvcActionTemplateCache(baseMessagingPolicies[messagingPolicy]?.ActionTemplates);
			srvcParameterCache(baseMessagingPolicies[messagingPolicy]?.Parameters);
		})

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

export async function handleCommunicationPolicyCreateMany(data: handleCommunicationPolicyData[]) {
	try {
		let communicationPolicies: any[] = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: any) => {
						e = {
							isFirmwareControlled: e.isFirmwareControlled,
							itemTypeId: e.itemTypeId,
							name: e.name,
							protocol: e.protocol,
						};
						const _itemType = await srvcItemTypeReadById(e.itemTypeId);
						if (!_itemType) {
							throw new Error("Invalid Item Type Id, This Item Type does not exist.");
						}
						const communicationPolicy = await srvcCommunicationPolicyCreate({ data: { ...e, version: 1.0 } }, transaction);
						let baseMessagingPolicies;
						if (communicationPolicy.isFirmwareControlled) {
							baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
						}
						return {
							communicationPolicy,
							baseMessagingPolicies,
						};
					})
				);
				return resp.map((itemType) => {
					if (itemType.status === "rejected" && itemType.reason) {
						itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
					}
					return itemType;
				});
			},
			{ maxWait: 3000, timeout: 40000 }
		);

		communicationPolicies.map((communicationPolicy: any) => {
			if(communicationPolicy.status === "fulfilled") {
				srvcCommunicationPolicyCache([communicationPolicy.value.communicationPolicy]);
				srvcMessagingPolicyCache(communicationPolicy.value.communicationPolicy.Messages);
				srvcItemTypeCache([communicationPolicy.value.communicationPolicy.ItemType]);
				srvcItemCache(communicationPolicy.value.communicationPolicy.Items);
				srvcConnectionPolicyCache(communicationPolicy.value.communicationPolicy.ConnectionPolicies);
				if(communicationPolicy.value.baseMessagingPolicies){
					Object.keys(communicationPolicy.value.baseMessagingPolicies).map((messagingPolicy: string) => {
						if(communicationPolicy.value.baseMessagingPolicies[messagingPolicy]){
							srvcTransactionCache(communicationPolicy.value.baseMessagingPolicies[messagingPolicy].Transactions);
							srvcActionTemplateCache(communicationPolicy.value.baseMessagingPolicies[messagingPolicy].ActionTemplates);
							srvcParameterCache(communicationPolicy.value.baseMessagingPolicies[messagingPolicy].Parameters);
						}
					})
				}
			}
		})

		return communicationPolicies;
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
	data = {
		isFirmwareControlled: data.isFirmwareControlled,
		itemTypeId: data.itemTypeId,
		name: data.name,
		protocol: data.protocol,
	};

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
	data: handleMessagingPolicyData,
	transaction?: MongoPrismaTransaction
) {
	data = {
		topic: data.topic,
		parameterIds: data.parameterIds,
		communicationPolicyId: data.communicationPolicyId,
		payloadFormat: data.payloadFormat,
		confPayloadFormat: data.confPayloadFormat,
		QOS: data.QOS,
		retain: data.retain,
		messageExpiry: data.messageExpiry,
		correlationData: data.correlationData,
		frequency: data.frequency,
		isLoggedMessage: data.isLoggedMessage,
		messageType: data.messageType,
		commandType: data.commandType,
		policyType: data.policyType,
	};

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
		const modParameters =
			data.parameterIds?.map((e) => {
				return { id: e };
			}) || [];
		data.communicationPolicyId = communicationPolicy?.id;
		const messagingPolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: data.topic,
					communicationPolicyId: data.communicationPolicyId,
					payloadFormat: data.payloadFormat,
					confPayloadFormat: data.confPayloadFormat,
					QOS: data.QOS,
					retain: data.retain,
					messageExpiry: data.messageExpiry,
					correlationData: data.correlationData,
					frequency: data.frequency,
					isLoggedMessage: data.isLoggedMessage,
					messageType: data.messageType,
					commandType: data.commandType,
					policyType: data.policyType,
					Parameters: {
						connect: modParameters,
					},
				},
			},
			transaction
		);

		if(!transaction) {
			srvcMessagingPolicyCache([messagingPolicy]);
			srvcTransactionCache(messagingPolicy.Transactions);
			srvcActionTemplateCache(messagingPolicy.ActionTemplates);
			srvcCommunicationPolicyCache([messagingPolicy.CommunicationPolicy]);
			srvcParameterCache(messagingPolicy.Parameters);
		}

		return messagingPolicy;
	} catch (err) {
		throw err;
	}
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

export async function handleMessagingPolicyCreateMany(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicy[] },
	data: handleMessagingPolicyData[]
) {
	let messagingPolicies = await mongo.$transaction(
		async (transaction) => {
			let resp = await Promise.allSettled(
				data.map(async (e: any) => {
					e = {
						topic: e.topic,
						parameterIds: e.parameterIds,
						communicationPolicyId: e.communicationPolicyId,
						payloadFormat: e.payloadFormat,
						confPayloadFormat: e.confPayloadFormat,
						QOS: e.QOS,
						retain: e.retain,
						messageExpiry: e.messageExpiry,
						correlationData: e.correlationData,
						frequency: e.frequency,
						isLoggedMessage: e.isLoggedMessage,
						messageType: e.messageType,
						commandType: e.commandType,
						policyType: e.policyType,
					};

					let protocol = communicationPolicy?.protocol.toLowerCase();
					try {
						if (!e.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
							e.topic = `${protocol}/device/@{deviceId}/` + e.topic;
						}
						if (
							communicationPolicy.Messages &&
							communicationPolicy.Messages.filter((message: any) => {
								return e.topic === message.topic;
							}).length > 0
						)
							throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
						if (e.policyType === "SYNC") {
							throw new Error("Sync Messaging Type already exists in this communication Policy.");
						}
						if (e.parameterIds) {
							const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
							if (!itemType) throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
							const allIncluded = e.parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
							if (!allIncluded) {
								throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
							}
						}
						const modParameters =
							e.parameterIds?.map((e: string) => {
								return { id: e };
							}) || [];
						e.communicationPolicyId = communicationPolicy?.id;
						const messagingPolicy = await srvcMessagingPolicyCreate(
							{
								data: {
									topic: e.topic,
									communicationPolicyId: e.communicationPolicyId,
									payloadFormat: e.payloadFormat,
									confPayloadFormat: e.confPayloadFormat,
									QOS: e.QOS,
									retain: e.retain,
									messageExpiry: e.messageExpiry,
									correlationData: e.correlationData,
									frequency: e.frequency,
									isLoggedMessage: e.isLoggedMessage,
									messageType: e.messageType,
									commandType: e.commandType,
									policyType: e.policyType,
									Parameters: {
										connect: modParameters,
									},
								},
							},
							transaction
						);
						return messagingPolicy;
					} catch (err) {
						throw err;
					}
				})
			);
			return resp.map((messagingPolicy) => {
				if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
					messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
				}
				return messagingPolicy;
			});
		},
		{ maxWait: 3000, timeout: 20000 }
	);

	messagingPolicies.map((messagingPolicy) => {
		if(messagingPolicy.status === "fulfilled") {
			srvcMessagingPolicyCache([messagingPolicy.value]);
			srvcTransactionCache(messagingPolicy.value.Transactions);
			srvcActionTemplateCache(messagingPolicy.value.ActionTemplates);
			srvcCommunicationPolicyCache([messagingPolicy.value.CommunicationPolicy]);
			srvcParameterCache(messagingPolicy.value.Parameters);
		}
	})

	return messagingPolicies;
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
	messagingPolicyId: string | undefined,
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicy[] },
	data: handleMessagingPolicyData
) {
	data = {
		topic: data.topic,
		parameterIds: data.parameterIds,
		communicationPolicyId: data.communicationPolicyId,
		payloadFormat: data.payloadFormat,
		confPayloadFormat: data.confPayloadFormat,
		QOS: data.QOS,
		retain: data.retain,
		messageExpiry: data.messageExpiry,
		correlationData: data.correlationData,
		frequency: data.frequency,
		isLoggedMessage: data.isLoggedMessage,
		messageType: data.messageType,
		commandType: data.commandType,
		policyType: data.policyType,
	};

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
			where: { id: messagingPolicyId, communicationPolicyId: communicationPolicy?.id },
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
			const promiseArray: Promise<any>[] = [];
			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{deviceId}/sync`,
							policyType: "SYNC",
							commandType: "SUBSCRIBE",
							messageType: "AUTHENTICATE",
							communicationPolicyId: communicationPolicy.id,
							QOS: 3,
							retain: true,
							payloadFormat: "{componentIds: @{componentIds}, deviceId: @{deviceId}, topics: @{topics}, publicKey: @{publicKey}}",
							confPayloadFormat: "{sync: ${status}}",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{deviceId}/lock`,
							policyType: "EXECUTE",
							commandType: "SUBSCRIBE",
							messageType: "LOCK_UNLOCK",
							communicationPolicyId: communicationPolicy.id,
							QOS: 3,
							retain: true,
							payloadFormat: "{lock: ${status}}",
							confPayloadFormat: "{lock: ${status}}",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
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
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{deviceId}/ota/validate`,
							policyType: "EXECUTE",
							commandType: "PUBLISH",
							messageType: "UPDATE",
							communicationPolicyId: communicationPolicy.id,
							QOS: 3,
							retain: true,
							payloadFormat: "{otaRequestActionId: ${otaRequestActionId}, secret: ${secret}}",
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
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
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{deviceId}/publish`,
							policyType: "EXECUTE",
							commandType: "PUBLISH",
							messageType: "NOTIFICATION",
							communicationPolicyId: communicationPolicy.id,
							QOS: 1,
							retain: true,
							payloadFormat: "{data: ${data}}",
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{deviceId}/publish/boot`,
							policyType: "BOOT",
							commandType: "PUBLISH",
							messageType: "CONNECTION",
							communicationPolicyId: communicationPolicy.id,
							QOS: 1,
							retain: true,
							payloadFormat: "{boot: ${status}, data: ${data}}",
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			const [
				syncMessagePolicy,
				lockUnlockMessagePolicy,
				otaRequestMessagePolicy,
				otaValidateMessagePolicy,
				otaInitializeMessagePolicy,
				publishMessagePolicy,
				bootMessagePolicy,
			] = await Promise.all(promiseArray);

			await Promise.all([
				srvcParameterUpdate(
					{
						where: { id: baseParams.statusParam.id },
						data: { messagingPolicyIds: { push: [syncMessagePolicy.id, lockUnlockMessagePolicy.id, bootMessagePolicy.id] } },
					},
					transaction
				),
				srvcParameterUpdate(
					{ where: { id: baseParams.secret.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } },
					transaction
				),
				srvcParameterUpdate(
					{ where: { id: baseParams.otaRequestActionId.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } },
					transaction
				),
				srvcParameterUpdate(
					{
						where: { id: baseParams.dataParam.id },
						data: { messagingPolicyIds: { push: [publishMessagePolicy.id, bootMessagePolicy.id] } },
					},
					transaction
				),
			]);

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
	const promiseArray: Promise<any>[] = [];
	promiseArray.push(
		srvcParameterReadFirst(
			{ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		)
	);
	let [statusParam, dataParam, otaRequestActionId, secret] = await Promise.all(promiseArray);
	if (!statusParam || !dataParam || !otaRequestActionId || !secret) {
		return null;
	}
	return { statusParam, otaRequestActionId, dataParam, secret };
}
