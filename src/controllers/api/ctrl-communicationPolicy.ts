import { $Enums } from "../../data/prisma/generated/mongoClient";
import { cacheUIDData } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";

export async function createCommunicationPolicy(name: string, protocol: $Enums.ProtocolType) {
	let { communicationPolicy, syncMessagePolicy } = await mongo.$transaction(async (transaction) => {
		let communicationPolicy = await transaction.communicationPolicy.create({ data: { name: name, protocol: protocol } });
		let statusParam = await transaction.parameter.findFirst({ where: { name: "SyncStatus", type: "BOOLEAN", vendorId: "WAVEFUEL" } });
		if (!statusParam) {
			transaction.parameter.create({
				data: {
					name: "SyncStatus",
					type: "BOOLEAN",
					value: {
						values: [true, false],
					},
					vendorId: "WAVEFUEL",
				},
				select: {
					id: true,
					name: true,
					type: true,
				},
			});
		}
		let syncMessagePolicy = await transaction.messagingPolicy.create({
			data: {
				topic: `${communicationPolicy.protocol}/device/@{deviceid}/sync`,
				policyType: "SYNC",
				commandType: "SUBSCRIBE",
				messageType: "AUTHENTICATE",
				communicationPolicyId: communicationPolicy.id,
				QOS: 3,
				retain: true,
				payloadFormats:
					"{topic: @{topic}, messagingPolicyId: @{id}, actionId: @{actionId}, deviceId: @{deviceId} componentIds: @{componentIds}}",
				confPayloadFormats: "{syncStatus: ${SyncStatus}}",
			},
		});
		let updatedCommunicationPolicy = await transaction.communicationPolicy.findFirstOrThrow({
			where: { id: communicationPolicy.id },
			select: {
				id: true,
				name: true,
				ConnectionPolicies: true,
				Messages: true,
				protocol: true,
				Items: true,
				version: true,
				createdAt: true,
				updatedAt: true,
			},
		});
		let commCache = cacheUIDData("Write", communicationPolicy.id, communicationPolicy);
		let messageCache = cacheUIDData("Write", syncMessagePolicy.id, syncMessagePolicy);
		return { communicationPolicy: updatedCommunicationPolicy, syncMessagePolicy };
	});
	return { communicationPolicy, syncMessagePolicy };
}

export async function createMessagingPolicy(communicationPolicy, data) {
	let modTopic;
	if (!data.topic.startsWith(`${communicationPolicy?.protocol}/device/@{deviceId}/`)) {
		modTopic = `${communicationPolicy?.protocol}/device/@{deviceId}/` + data.topic;
	} else {
		modTopic = data.topic;
	}
	let messagingPolicy = await mongo.messagingPolicy.create({
		data: { communicationPolicyId: communicationPolicy?.id, topic: modTopic, ...data },
	});
	let messageCache = cacheUIDData("Write", messagingPolicy.id, messagingPolicy);
	return messagingPolicy
}
