import { $Enums, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import {
	DeleteTopicRuleDestinationCommand,
	DetachThingPrincipalCommand,
	IoTClient,
	ListTopicRuleDestinationsCommand,
	RemoveThingFromThingGroupCommand,
} from "@aws-sdk/client-iot";
import {
	MongoPrismaTransaction,
	srvcAccessPolicyCache,
	srvcCertificateCache,
	srvcCertificateCreate,
	srvcCertificateRead,
	srvcCommunicationPolicyCache,
	srvcCommunicationPolicyReadById,
	srvcComponentCache,
	srvcComponentCreateMany,
	srvcComponentCreateManyType,
	srvcConnectionPolicyCache,
	srvcConnectionPolicyCreate,
	srvcDeviceCache,
	srvcDeviceCreate,
	srvcDeviceCreateType,
	srvcDeviceReadByIdType,
	srvcDeviceUpdate,
	srvcItemCache,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcLocationReadById,
	srvcMessagingPolicyCache,
	srvcProjectCache,
	srvcProjectReadById,
	srvcProjectReadByIdType,
	srvcTransactionCache,
	srvcVendorCache,
	srvcVendorReadById,
} from "../../data/services";
import { Organization, Vendor } from "../../data/prisma/generated/postgresClient";
import {
	addThingToThingGroup,
	attachThingPrincipal,
	createCertificate,
	createThing,
	deleteThing,
	listThingGroups,
	registerCertificate,
	updateThing,
} from "../mqtt/ctr-iot-thing";
import { createIoTRuleWithHttpAction, createRuleDestination, deleteIoTRule } from "../mqtt/ctr-iot-rule";

import { attachPolicyToDevice } from "../mqtt/ctr-iot-policy";
import { fillPayloadTemplateValues } from "./ctrl-action";
import { generateDeviceSyncLink } from "../event/ctr-connection";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcActionTemplateCache, srvcActionTemplateCreateMany } from "../../data/services/srvc-actionTemplate";

type handleDeviceCreate = {
	deviceName: string;
	projectId: string;
	itemId: string;
	serialNumber: string;
	metadata?: Record<string, any>;
	locationId: string;
};

export async function handleDeviceCreate(data: handleDeviceCreate) {
	try {
		data = {
			deviceName: data.deviceName,
			projectId: data.projectId,
			itemId: data.itemId,
			serialNumber: data.serialNumber,
			metadata: data.metadata,
			locationId: data.locationId,
		};

		const { device, item, project, vendor, components, actionTemplates, connectionPolicy, certificate } = await mongo.$transaction(
			async (transaction) => {
				let item: srvcItemReadByIdType = await srvcItemReadById(data.itemId);
				if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
					throw "Invalid Item Id, No Item Found. A Device Must be Associated with a Item.";
				if (data.locationId) {
					let location = await srvcLocationReadById(data.locationId);
					if (!location) {
						throw new Error("Invalid Location id, This Location Does not exist. Create one.");
					}
				}
				let vendor: (Vendor & { Organization: Organization }) | null = await srvcVendorReadById(item.ItemType?.vendorId);
				let project: srvcProjectReadByIdType = await srvcProjectReadById(data.projectId);
				if (!project) throw "Invalid Project Id, No Project Found. A Device Must be Associated with a Project";
				let device: srvcDeviceCreateType = await srvcDeviceCreate(
					{
						data: {
							deviceName: data.deviceName,
							projectId: data.projectId,
							serialNumber: data.serialNumber,
							metadata: data.metadata,
							deviceStatus: "INACTIVE",
							itemId: item.id,
							locationId: data.locationId,
							deviceState: {
								deviceName: data.deviceName,
								serialNumber: data.serialNumber,
								itemCode: item?.itemCode,
								version: item.itemVersion,
								itemName: item.name,
								vendor: vendor?.name,
							},
						},
					},
					transaction
				);
				let componentCreateData: {
					componentNumber: number;
					deviceId: string;
				}[] = [];
				let componentCount = item.ItemConfiguration?.componentCount ? item.ItemConfiguration?.componentCount : 1;
				for (let i = 1; i < componentCount; i++) {
					componentCreateData.push({
						componentNumber: i,
						deviceId: device.id,
					});
				}
				let components = await srvcComponentCreateMany({ data: componentCreateData }, transaction);
				let actionTemplates = await generateActionTemplates({ device, components, item, transaction });
				let awsCertificate = await createCertificate(true);
				let connectionString = `/${item.CommunicationPolicy.protocol.toLowerCase()}/device/${device.id}`;
				let connectionType = () => {
					if (item && item.CommunicationPolicy.protocol === "MQTT") return "MQTT";
					if (item && item.CommunicationPolicy.protocol === "WEBSOCKET") return "WEBSOCKET";
					if (item && (item.CommunicationPolicy.protocol === "HTTP" || item.CommunicationPolicy.protocol === "ZIGBEE")) return "API";
					if (item && item.CommunicationPolicy.protocol === "BLEMESH") return "BLUETOOTH";
				};
				let connectionPolicy = await srvcConnectionPolicyCreate(
					{
						data: {
							connectionString: connectionString,
							communicationPolicyId: item.communicationPolicyId,
							shadowName: device.id,
							communicationType: item.CommunicationPolicy.protocol,
							connectionType: connectionType(),
							deviceId: device.id,
						},
					},
					transaction
				);
				if (!connectionPolicy) throw new Error("Something went wrong when setting up the connection Policy.");
				let certificate = await srvcCertificateCreate(
					{
						data: {
							certificateARN: awsCertificate.certificateArn,
							certificateId: awsCertificate.certificateId,
							certificatePEM: awsCertificate.certificatePem,
							privateKey: awsCertificate.keyPair?.PrivateKey,
							publicKey: awsCertificate.keyPair?.PublicKey,
							connectionPolicyId: connectionPolicy.id,
						},
					},
					transaction
				);
				return { device, item, project, vendor, components, actionTemplates, connectionPolicy, certificate };
			}
		);
		if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
			throw new Error("Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.");
		if (!device && !components) {
			throw new Error("Problem Occured when creating a Device, Try again.");
		}

		srvcDeviceCache([device]);
		srvcComponentCache(components);
		srvcItemCache([device.Item]);
		srvcConnectionPolicyCache([connectionPolicy]);
		srvcAccessPolicyCache([device.AccessPolicy]);
		srvcActionTemplateCache(actionTemplates);
		srvcCommunicationPolicyCache([connectionPolicy.CommunicationPolicy]);
		srvcCertificateCache([connectionPolicy.Certificate]);
		srvcVendorCache([vendor]);
		srvcProjectCache([project]);
		if(components) {
			components.map((component: any) => {
				srvcTransactionCache(component.Transactions);
			})
		}
		if(actionTemplates) {
			actionTemplates.map((actionTemplate: any) => {
				srvcMessagingPolicyCache([actionTemplate.MessagingPolicy]);
			})
		}

		serverLogger.info("Device Successfully Generated: " + device.id);
		return { device, components, actionTemplates, connectionPolicy, certificate };
	} catch (err) {
		throw err;
	}
}

export async function handleDeviceCreateMany(params: { data: handleDeviceCreate[] }) {
	try {
		let devices = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(async (e: any) => {
						e = {
							deviceName: e.deviceName,
							projectId: e.projectId,
							itemId: e.itemId,
							serialNumber: e.serialNumber,
							metadata: e.metadata,
							locationId: e.locationId,
						};

						let item: srvcItemReadByIdType = await srvcItemReadById(e.itemId);
						if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
							throw "Invalid Item Id, No Item Found. A Device Must be Associated with a Item.";
						if (e.locationId) {
							let location = await srvcLocationReadById(e.locationId);
							if (!location) {
								throw new Error("Invalid Location id, This Location Does not exist. Create one.");
							}
						}
						let vendor: (Vendor & { Organization: Organization }) | null = await srvcVendorReadById(item.ItemType?.vendorId);
						let project: srvcProjectReadByIdType = await srvcProjectReadById(e.projectId);
						if (!project) throw "Invalid Project Id, No Project Found. A Device Must be Associated with a Project";
						let device: srvcDeviceCreateType = await srvcDeviceCreate(
							{
								data: {
									deviceName: e.deviceName,
									projectId: e.projectId,
									serialNumber: e.serialNumber,
									metadata: e.metadata,
									deviceStatus: "INACTIVE",
									itemId: item.id,
									locationId: e.locationId,
									deviceState: {
										deviceName: e.deviceName,
										serialNumber: e.serialNumber,
										itemCode: item?.itemCode,
										version: item.itemVersion,
										itemName: item.name,
										vendor: vendor?.name,
									},
								},
							},
							transaction
						);
						let componentCreateData: {
							componentNumber: number;
							deviceId: string;
						}[] = [];
						let componentCount = item.ItemConfiguration?.componentCount ? item.ItemConfiguration?.componentCount : 1;
						for (let i = 1; i < componentCount; i++) {
							componentCreateData.push({
								componentNumber: i,
								deviceId: device.id,
							});
						}
						let components = await srvcComponentCreateMany({ data: componentCreateData }, transaction);
						let actionTemplates = await generateActionTemplates({ device, components, item, transaction: transaction });
						let awsCertificate = await createCertificate(true);
						let connectionString = `/${item.CommunicationPolicy.protocol.toLowerCase()}/device/${device.id}`;
						let connectionType = () => {
							if (item && item.CommunicationPolicy.protocol === "MQTT") return "MQTT";
							if (item && item.CommunicationPolicy.protocol === "WEBSOCKET") return "WEBSOCKET";
							if (item && (item.CommunicationPolicy.protocol === "HTTP" || item.CommunicationPolicy.protocol === "ZIGBEE"))
								return "API";
							if (item && item.CommunicationPolicy.protocol === "BLEMESH") return "BLUETOOTH";
						};
						let connectionPolicy = await srvcConnectionPolicyCreate(
							{
								data: {
									connectionString: connectionString,
									communicationPolicyId: item.communicationPolicyId,
									shadowName: device.id,
									communicationType: item.CommunicationPolicy.protocol,
									connectionType: connectionType(),
									deviceId: device.id,
								},
							},
							transaction
						);
						if (!connectionPolicy) throw new Error("Something went wrong when setting up the connection Policy.");
						let certificate = await srvcCertificateCreate(
							{
								data: {
									certificateARN: awsCertificate.certificateArn,
									certificateId: awsCertificate.certificateId,
									certificatePEM: awsCertificate.certificatePem,
									privateKey: awsCertificate.keyPair?.PrivateKey,
									publicKey: awsCertificate.keyPair?.PublicKey,
									connectionPolicyId: connectionPolicy.id,
								},
							},
							transaction
						);
						if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
							throw new Error(
								"Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item."
							);
						if (!device && !components) {
							throw new Error("Problem Occured when creating a Device, Try again.");
						}
						serverLogger.info("Device Successfully Generated: " + device.id);
						return { device, components, actionTemplates, connectionPolicy, certificate };
					})
				);
				return resp.map((device) => {
					if (device.status === "rejected" && device.reason) {
						device.reason = { message: device.reason.message, stack: device.reason.stack };
					}
					return device;
				});
			},
			{ maxWait: 3000, timeout: 20000 }
		);

		devices.map((device) => {
			if(device.status === "fulfilled") {
				srvcDeviceCache([device.value.device]);
				srvcComponentCache(device.value.components);
				srvcItemCache([device.value.device.Item]);
				srvcConnectionPolicyCache([device.value.connectionPolicy]);
				srvcAccessPolicyCache([device.value.device.AccessPolicy]);
				srvcActionTemplateCache(device.value.actionTemplates);
				srvcCommunicationPolicyCache([device.value.connectionPolicy.CommunicationPolicy]);
				srvcCertificateCache([device.value.connectionPolicy.Certificate]);
				if(device.value.components) {
					device.value.components.map((component: any) => {
						srvcTransactionCache(component.Transactions);
					})
				}
				if(device.value.actionTemplates) {
					device.value.actionTemplates.map((actionTemplate: any) => {
						srvcMessagingPolicyCache([actionTemplate.MessagingPolicy]);
					})
				}
			}
		})

		return devices;
	} catch (err) {
		throw err;
	}
}

export async function generateActionTemplates(params: {
	device: srvcDeviceCreateType;
	components: srvcComponentCreateManyType;
	item: srvcItemReadByIdType;
	transaction: any;
}) {
	if (!params.item || !params.device || !params.components) {
		throw new Error("Invalid Device, could not create Action Templates for this Device.");
	}
	let communicationPolicy = await srvcCommunicationPolicyReadById(params.item.communicationPolicyId);
	if (!communicationPolicy?.Messages) {
		return;
	}
	let manyActionTemplateData: any[] = [];
	communicationPolicy?.Messages.forEach((e) => {
		if (!e.topic && !e.policyType)
			throw new Error(
				"Invalid Messaging Policy Topic, Check the Communication Policy Attached to this Device. A Messaging Policy has no Topic assigned to it."
			);
		let _payloadFormat, _confPayloadFormat;
		let _componentIds: Record<string, any> = {};
		params.components?.forEach((e) => (_componentIds[e.componentNumber] = e.id));
		let splitTopic = e.topic.split("/");
		splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
		const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
		const _topic = e.topic.replace(params.device.id, "@{deviceId}");
		const data = {
			// Data to be used for replacing values in the payload template
			device: { id: params.device.id, deviceName: params.device.deviceName, metadata: params.device.metadata },
			deviceId: params.device.id,
			componentIds: _componentIds,
			topic: _topic,
			state: params.device.deviceState,
		};
		if (topicType === "device") {
			if (e.commandType === "PUBLISH") {
				if (e.confPayloadFormat) {
					_confPayloadFormat = fillPayloadTemplateValues(e.confPayloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
				}
			} else {
				if (e.payloadFormat) {
					_payloadFormat = fillPayloadTemplateValues(e.payloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
				}
			}
			manyActionTemplateData.push({
				topic: _topic ? _topic : e.topic,
				payload: _payloadFormat ? _payloadFormat : e.payloadFormat,
				confPayload: _confPayloadFormat ? _confPayloadFormat : e.confPayloadFormat,
				isLoggedMessage: true,
				isAutomated: (e.parameterIds.length > 0 && e.commandType === "SUBSCRIBE") || e.commandType === "POST" ? false : true,
				isUserGenerated: (e.parameterIds.length > 0 && e.commandType === "SUBSCRIBE") || e.commandType === "POST" ? true : false,
				deviceId: params.device.id,
				messagingPolicyId: e.id,
			});
		}
	});
	let modManyActionTemplateData = manyActionTemplateData.filter((value: any) => value !== null);
	let actionTemplates: any;
	if (manyActionTemplateData?.length > 0) {
		actionTemplates = await srvcActionTemplateCreateMany({
			data: modManyActionTemplateData,
		});
	}
	return actionTemplates;
}

export async function provisionDevice(device: srvcDeviceReadByIdType) {
	try {
		if (!device) throw new Error("Invalid Device Id, Device Could not be found.");
		let item = await srvcItemReadById(device.itemId);
		if (!item) throw new Error("Invalid Device, Could not find associated Item for this Device.");
		let vendor = await srvcVendorReadById(item?.vendorId);
		if (!device.ConnectionPolicy) throw new Error("Invalid Device, Could not find associated Connection Policy for this Device.");
		let certificate = await srvcCertificateRead({ where: { connectionPolicyId: device.ConnectionPolicy.id } });
		await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "IN_PROGRESS" } });
		if (!vendor || !item || !item.ItemType) throw new Error("Invalid ItemType. Something went wrong when creating this Item.");
		let thing = await createThing({
			thingName: device.id,
			thingTypeName: `${vendor.organizationId}-${vendor.id}-${item.id}`,
			attributes: { projectId: device.projectId, organizationId: vendor.organizationId, itemId: item.id, vendorId: vendor.id },
		});
		if (!thing || !thing.thingName) throw new Error("Something went wrong when creating the Device.");
		if (!certificate || !certificate.certificatePEM || !certificate.certificateARN)
			throw new Error("Something went wrong when creating the Device, Invalid Certificate Generation.");
		await registerCertificate({
			certificatePem: certificate.certificatePEM,
			status: "ACTIVE",
			caCertificatePem: process.env.CA_CERT,
		});
		await attachThingPrincipal({
			thingName: thing.thingName,
			principal: certificate.certificateARN,
		});
		let thingGroups = await listThingGroups({});
		let isThingGroupExist = { project: false, item: false };
		if (thingGroups?.thingGroups) {
			for (let thingGroup of thingGroups?.thingGroups) {
				if (thingGroup?.groupName === `${device.projectId}`) {
					isThingGroupExist["project"] = true;
				}
				if (thingGroup?.groupName === `${item.id}`) {
					isThingGroupExist["item"] = true;
				}
			}
		}
		if (isThingGroupExist.item) {
			let {} = await addThingToThingGroup(thing.thingName, `${item.id}`);
		}
		if (isThingGroupExist.project) {
			await addThingToThingGroup(thing.thingName, `${device.projectId}`);
		}
		await attachPolicyToDevice("Test-Policy-ACS", certificate.certificateARN);
		let confUrl = process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id;
		await createRuleDestination(confUrl);
		let arn = await createIoTRuleWithHttpAction({
			ruleType: "url",
			ruleName: `https_shadow_update_${device.id}`,
			sql: `SELECT * FROM '$aws/things/${device.id}/shadow/update'`,
			url: process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id + "/reported",
			confirmationUrl: confUrl,
			roleArn: "",
		});

		// let confUrl = process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id;
		// await createRuleDestination(confUrl);
		// let arn = await createIoTRuleWithHttpAction({
		// 	ruleType: "url",
		// 	ruleName: `https_shadow_update_${device.id}`,
		// 	sql: `SELECT * FROM '$aws/things/${device.id}/shadow/update'`,
		// 	url: process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id + "/reported",
		// 	confirmationUrl: confUrl,
		// 	roleArn: "",
		// });

		if (device.ConnectionPolicy.connectionType === "WEBSOCKET") {
			generateDeviceSyncLink(device as Device & { ConnectionPolicy: ConnectionPolicy });
		}
		let updatedDevice = await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "COMPLETED" } });
		return { thing, updatedDevice };
	} catch (err) {
		if (device) await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "FAILED" } });
		throw err;
	}
}

export async function deProvisionDevice(device: srvcDeviceReadByIdType) {
	try {
		if (!device) throw new Error("Invalid Device.");
		const iotClient = new IoTClient({ region: "ap-south-1" });
		await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.itemId }));
		await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.projectId }));
		await deleteIoTRule(`https_shadow_update_${device.id}`);
		const listRulesCommand = new ListTopicRuleDestinationsCommand({});
		const listRulesResponse = await iotClient.send(listRulesCommand);
		if (listRulesResponse.destinationSummaries) {
			const rule = listRulesResponse.destinationSummaries.find(
				(r) => r.httpUrlSummary?.confirmationUrl === process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id
			);
			if (rule && rule.arn) {
				// If the rule is found, get its ARN using the DescribeRuleCommand
				await iotClient.send(new DeleteTopicRuleDestinationCommand({ arn: rule.arn }));
			}
		}
		let certificate = await srvcCertificateRead({ where: { connectionPolicyId: device.ConnectionPolicy?.id }, select: { certificateARN: true } });
		if (certificate && certificate.certificateARN) {
			const detachThingPrincipalCommand = new DetachThingPrincipalCommand({
				thingName: device.id,
				principal: certificate.certificateARN,
			});
			const response = await iotClient.send(detachThingPrincipalCommand);
		}
		await deleteThing({ thingName: device.id });
		await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "PENDING" } });
		return true;
	} catch (err) {
		throw err;
	}
}

export async function handleDeviceUpdate(params: {
	device: srvcDeviceReadByIdType;
	data: {
		deviceName: string;
		locationId: string;
		metadata: Record<string, any>;
		projectId: string;
		provisionState: $Enums.ProvisionState;
		deviceStatus: $Enums.DeviceState;
		serialNumber: string;
	};
}) {
	params.data = {
		deviceName: params.data.deviceName,
		projectId: params.data.projectId,
		provisionState: params.data.provisionState,
		deviceStatus: params.data.deviceStatus,
		metadata: params.data.metadata,
		locationId: params.data.locationId,
		serialNumber: params.data.serialNumber,
	};

	try {
		if (!params.device) throw new Error("");
		if (params.data.locationId && params.device.locationId !== params.data.locationId) {
			let location = await srvcLocationReadById(params.data.locationId);
			if (!location) throw new Error("Invalid Location id, This Location Does not exist. Create one.");
		}
		if (params.data.projectId && params.device.projectId !== params.data.projectId) {
			let project = await srvcProjectReadById(params.data.projectId);
			if (!project) throw new Error("Invalid Project id, This Project Does not exist. Create one.");
			const iotClient = new IoTClient({ region: "ap-south-1" });
			await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: params.device.id, thingGroupName: params.device.projectId }));
			await addThingToThingGroup(params.device.id, `${params.device.projectId}`);
			let vendor = await srvcVendorReadById(params.device.Item.vendorId);
			if (!vendor) throw new Error("Invalid Item, No Vendor Id. Error When linking New Project.");
			await updateThing({
				thingName: params.device.id,
				attributes: {
					projectId: params.device.projectId,
					itemId: params.device.itemId,
					organizationId: vendor?.organizationId,
					vendorId: vendor.id,
				},
			});
		}
		if (params.data.provisionState) {
			await deProvisionDevice(params.device);
		}
		let updatedDevice = await srvcDeviceUpdate({ where: { id: params.device.id }, data: { ...params.data } });
		return updatedDevice;
	} catch (err) {
		throw err;
	}
}
