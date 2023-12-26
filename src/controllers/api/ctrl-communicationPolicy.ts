import { $Enums, CommunicationPolicy, Prisma } from "../../data/prisma/generated/mongoClient";
import {
	srvcCommunicationPolicyCreate,
	srvcCommunicationPolicyUpdate,
	srvcItemTypeReadById,
	srvcItemTypeReadFirst,
	srvcItemTypeReadFirstorThrow,
	srvcMessagingPolicyCreate,
	srvcParameterCreate,
	srvcParameterReadFirst,
	srvcParameterReadManyById,
} from "../../data/services";

import { createIoTRuleWithHttpAction } from "../mqtt/ctr-iot-rule";
import { mongo } from "../../data/prisma";

export async function handleCreateCommunicationPolicy(name: string, protocol: $Enums.ProtocolType, itemTypeId: string) {
	try {
		let { communicationPolicy, syncMessagePolicy, lockUnlockMessagePolicy } = await mongo.$transaction(async (transaction) => {
			let _itemType = await srvcItemTypeReadById(itemTypeId);
			if (!_itemType) {
				throw new Error("Invalid Item Type Id, This Item Type does not exist.");
			}
			let communicationPolicy = await srvcCommunicationPolicyCreate(
				{ data: { name: name, protocol: protocol, itemTypeId: itemTypeId } },
				transaction
			);
			let { syncMessagePolicy, lockUnlockMessagePolicy, publishMessagePolicy, otaRequestMessagePolicy } = await generateBaseMessagingPolicies(
				communicationPolicy,
				transaction
			);
			return {
				communicationPolicy: communicationPolicy,
				syncMessagePolicy,
				lockUnlockMessagePolicy,
				publishMessagePolicy,
				otaRequestMessagePolicy,
			};
		});
		return { communicationPolicy, syncMessagePolicy, lockUnlockMessagePolicy };
	} catch (err) {
		throw err;
	}
}

export async function handleUpdateCommunicationPolicy(id, data) {
	if (data.itemType) {
		let _itemType = await srvcItemTypeReadById(data.itemTypeId);
		if (!_itemType) {
			throw new Error("Invalid Item Type Id, This Item Type does not exist.");
		}
	}
	let communicationPolicy = await srvcCommunicationPolicyUpdate({
		where: { id: id },
		data: { ...data },
	});
	return communicationPolicy;
}

export async function handleCreateMessagingPolicy(communicationPolicy, data) {
	try {
		let modTopic;
		if (!data.topic.startsWith(`${communicationPolicy?.protocol}/device/@{deviceId}/`)) {
			modTopic = `${communicationPolicy?.protocol}/device/@{deviceId}/` + data.topic;
		} else {
			modTopic = data.topic;
		}
		if (
			communicationPolicy.Messages.filter((e: any) => {
				e.topic === data.topic;
			}).length > 0
		)
			throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
		if (data.policyType === "SYNC") {
			throw new Error("Sync Messaging Type already exists in this communication Policy.");
		}
		if (data.parameterIds) {
			let itemType = await srvcItemTypeReadFirstorThrow({ where: { id: communicationPolicy.itemTypeId }, select: { parameterIds: true } });
			const allIncluded = data.parameterIds.every((val) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
			}
		}
		let messagingPolicy = await srvcMessagingPolicyCreate({
			data: { communicationPolicyId: communicationPolicy?.id, topic: modTopic, ...data },
		});
		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

export async function generateBaseMessagingPolicies(communicationPolicy: CommunicationPolicy, transaction) {
	try {
		let statusParam = await srvcParameterReadFirst(
			{ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		);
		let publishDataParam = await srvcParameterReadFirst(
			{ where: { name: "publishData", type: "JSON", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		);
		let otaUrlParam = await srvcParameterReadFirst(
			{ where: { name: "otaUrl", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		);
		if (!statusParam) {
			statusParam = await srvcParameterCreate(
				{
					data: {
						name: "status",
						type: "BOOLEAN",
						vendorId: "WAVEFUEL",
						ItemTypes: {
							connect: { id: communicationPolicy.itemTypeId },
						},
					},
				},
				transaction
			);
		}
		if (!publishDataParam) {
			publishDataParam = await srvcParameterCreate(
				{
					data: {
						name: "publishData",
						type: "JSON",
						vendorId: "WAVEFUEL",
						ItemTypes: {
							connect: { id: communicationPolicy.itemTypeId },
						},
					},
				},
				transaction
			);
		}
		if (!otaUrlParam) {
			otaUrlParam = await srvcParameterCreate(
				{
					data: {
						name: "otaUrl",
						type: "STRING",
						vendorId: "WAVEFUEL",
						ItemTypes: {
							connect: { id: communicationPolicy.itemTypeId },
						},
					},
				},
				transaction
			);
		}
		let syncMessagePolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: `${communicationPolicy.protocol}/device/@{deviceid}/sync`,
					policyType: "SYNC",
					commandType: "SUBSCRIBE",
					messageType: "AUTHENTICATE",
					communicationPolicyId: communicationPolicy.id,
					parameterIds: [statusParam.id],
					QOS: 3,
					retain: true,
					payloadFormats: "{componentIds: @{componentIds}, deviceId: @{deviceid}, topics: @{topics}, publicKey: @{publicKey}}",
					confPayloadFormats: "{sync: ${status}}",
				},
			},
			transaction
		);
		let lockUnlockMessagePolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: `${communicationPolicy.protocol}/device/@{deviceid}/lock`,
					policyType: "EXECUTE",
					commandType: "SUBSCRIBE",
					messageType: "LOCK_UNLOCK",
					communicationPolicyId: communicationPolicy.id,
					parameterIds: [statusParam.id],
					QOS: 3,
					retain: true,
					payloadFormats: "{lock: ${status}}",
					confPayloadFormats: "{lock: ${status}}",
				},
			},
			transaction
		);
		let otaRequestMessagePolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: `${communicationPolicy.protocol}/device/@{deviceid}/ota`,
					policyType: "EXECUTE",
					commandType: "SUBSCRIBE",
					messageType: "UPDATE",
					communicationPolicyId: communicationPolicy.id,
					parameterIds: [],
					QOS: 3,
					retain: true,
					payloadFormats: "{actionId: @{actionId}, secret: @{secret}, url: ${url}}",
					confPayloadFormats: "",
				},
			},
			transaction
		);
		let publishMessagePolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: `${communicationPolicy.protocol}/device/@{deviceid}/publish`,
					policyType: "EXECUTE",
					commandType: "PUBLISH",
					messageType: "NOTIFICATION",
					communicationPolicyId: communicationPolicy.id,
					parameterIds: [publishDataParam.id],
					QOS: 1,
					retain: true,
					payloadFormats: "{data: ${publishData}}",
					confPayloadFormats: "{publishStatus: ${status}}",
				},
			},
			transaction
		);
		return { syncMessagePolicy, lockUnlockMessagePolicy, publishMessagePolicy, otaRequestMessagePolicy };
	} catch (err) {
		throw err;
	}
}
