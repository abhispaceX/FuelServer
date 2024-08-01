import { $Enums } from "../../core/prisma/generated/mongoClient";
import {
	DeleteTopicRuleDestinationCommand,
	DetachThingPrincipalCommand,
	IoTClient,
	ListTopicRuleDestinationsCommand,
	RemoveThingFromThingGroupCommand,
} from "@aws-sdk/client-iot";
import { Vendor } from "../../core/prisma/generated/postgresClient";
import {
	addThingToThingGroup,
	attachThingPrincipal,
	createCertificate,
	createThing,
	deleteThing,
	listThingGroups,
	updateThing,
} from "../mqtt/ctrl-iot-thing";
import { createIoTRuleWithHttpAction, createRuleDestination, deleteIoTRule } from "../mqtt/ctrl-iot-rule";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { getDeviceLogger } from "../../core/utils/logger/deviceLogger";
import {
	MessagingPolicyRelation,
	ClusterRelation,
	srvcCertificateCreate,
	srvcCertificateRead,
	srvcCommunicationPolicyReadById,
	srvcComponentCreateMany,
	srvcComponentReadByIdType,
	srvcComponentUpdate,
	srvcConnectionPolicyCreate,
	srvcConnectionPolicyUpdate,
	srvcDeviceCache,
	srvcDeviceCreate,
	srvcDeviceCreateType,
	srvcDeviceReadByIdType,
	srvcDeviceReadFirst,
	srvcDeviceUpdate,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcLocationReadById,
	srvcProjectReadById,
	srvcProjectReadByIdType,
	srvcSegmentReadById,
	srvcSegmentUpdate,
	srvcTransactionCacheByObject,
	srvcVendorReadById,
} from "../../core/services";

import { WebSocketServer } from "ws";
import { attachPolicyToDevice } from "../mqtt/ctrl-iot-policy";
import jwt from "jsonwebtoken";
import { mongo } from "../../core/prisma";
import * as crypto from "crypto";
import { fillPayloadTemplateValues } from "./action";
import { uploadCertificatesToS3 } from "../mqtt/ctrl-iot-firmware";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { AwsCredentialIdentity } from "@aws-sdk/types";

type handleDeviceCreate = {
	deviceName: string;
	projectId: string;
	itemId: string;
	serialNumber: string;
	segmentId?: string;
	gatewayForeignId?: string;
	foreignId?: string;
	metadata?: Record<string, any>;
	locationId?: string;
	coordinates?: number[];
};

let credentials: AwsCredentialIdentity | undefined;

if (process.env.NODE_ENV === "production") {
	credentials = {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
	};
}

const iotClient = new IoTClient({
	region: process.env.AWS_DEFAULT_REGION,
	credentials: credentials,
});

export function sha256(data: string): string {
	const hash = crypto.createHash("sha256");
	hash.update(data);
	return hash.digest("hex");
}

export async function handleDeviceCreate(data: handleDeviceCreate, clusterId: string) {
	try {
		data = {
			deviceName: data.deviceName,
			projectId: data.projectId,
			segmentId: data.segmentId,
			itemId: data.itemId,
			foreignId: data.foreignId,
			gatewayForeignId: data.gatewayForeignId,
			serialNumber: data.serialNumber,
			metadata: data.metadata,
			locationId: data.locationId,
			coordinates: data.coordinates,
		};
		const { device, item, project, vendor, components, connectionPolicy } = await mongo.$transaction(
			async (transaction) => {
				let item: srvcItemReadByIdType = await srvcItemReadById(data.itemId);
				if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
					throw new ServerError(
						"Invalid Item Id, No Item Found. A Device Must be Associated with a Item.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				if (item.gatewayId && !data.gatewayForeignId) {
					throw new ServerError("Device's Item contains Gateway, provide its Gateway Serial Number", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (data.segmentId) {
					let segment = await srvcSegmentReadById(data.segmentId);
					if (!segment)
						throw new ServerError("Invalid Segment id, This Segment Does not exist. Create one.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					else {
						let duplicateDevice = await srvcDeviceReadFirst({
							where: {
								deviceName: data.deviceName,
								segmentId: data.segmentId,
							},
						});
						if (duplicateDevice)
							throw new ServerError("A Device already exist with same Name and Segment Id", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					}
				}
				if (data.locationId) {
					let location = await srvcLocationReadById(data.locationId);
					if (!location) {
						throw new ServerError("Invalid Location id, This Location Does not exist. Create one.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					}
				}
				if ((data.coordinates && data.coordinates.length > 2) || data.coordinates?.length == 1) {
					throw new ServerError(
						"Cordinates are not properly structure, Send it in the format [ lon, lat ].",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				}
				let vendor: (Vendor & { Cluster: ClusterRelation }) | null = await srvcVendorReadById(item.ItemType?.vendorId);
				let project: srvcProjectReadByIdType = await srvcProjectReadById(data.projectId);
				if (!project) {
					throw new ServerError(
						"Invalid Project Id, No Project Found. A Device Must be Associated with a Project",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				}
				let device: srvcDeviceCreateType = await srvcDeviceCreate(
					{
						data: {
							deviceName: data.deviceName,
							projectId: data.projectId,
							segmentId: data.segmentId,
							clusterId: clusterId,
							foreignId: data.foreignId,
							gatewayForeignId: data.gatewayForeignId,
							serialNumber: data.serialNumber,
							metadata: data.metadata,
							deviceStatus: "INACTIVE",
							itemId: item.id,
							locationId: data.locationId,
							coordinates: data.coordinates,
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
				for (let i = 0; i < componentCount; i++) {
					componentCreateData.push({
						componentNumber: i + 1,
						deviceId: device.id,
					});
				}
				let components = await srvcComponentCreateMany({ data: componentCreateData }, transaction);
				if (!components)
					throw new ServerError("No components Created, Check your component configuration", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
				if (!connectionPolicy)
					throw new ServerError("Something went wrong when setting up the connection Policy.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const accessToken = jwt.sign(
					{
						deviceId: device.id,
						connectionString: connectionString,
						certificateARN: awsCertificate.certificateArn,
						certificateId: awsCertificate.certificateId,
						certificatePEM: awsCertificate.certificatePem,
						privateKey: awsCertificate.keyPair?.PrivateKey,
						publicKey: awsCertificate.keyPair?.PublicKey,
						connectionPolicyId: connectionPolicy.id,
					},
					process.env.AUTH_SECRET!
				);
				let certificate = await srvcCertificateCreate(
					{
						data: {
							certificateARN: awsCertificate.certificateArn,
							certificateId: awsCertificate.certificateId,
							certificatePEM: awsCertificate.certificatePem,
							privateKey: awsCertificate.keyPair?.PrivateKey,
							publicKey: awsCertificate.keyPair?.PublicKey,
							connectionPolicyId: connectionPolicy.id,
							accessToken: accessToken,
						},
					},
					transaction
				);

				let passwordHash = sha256(device.id + process.env.AUTH_SECRET);
				connectionPolicy = await srvcConnectionPolicyUpdate(
					{
						where: {
							id: connectionPolicy.id,
						},
						data: {
							apiKey: accessToken,
							authorizerUrl: process.env.AWS_IOT_AUTH_URL,
							authorizerClientId: device.deviceName,
							authorizerPassword: passwordHash,
							authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot-authorizer",
						},
					},
					transaction
				);
				const certificates = [
					{
						fileName: "caCertificate.pem",
						code: process.env.CACERT,
					},
					{
						fileName: "clientCertificate.pem.crt",
						code: certificate.certificatePEM,
					},
					{
						fileName: "publicKey.pem.key",
						code: certificate.publicKey,
					},
					{
						fileName: "privateKey.pem.key",
						code: certificate.privateKey,
					},
				];
				await uploadCertificatesToS3(certificates, device.id, "file");
				if (!components) throw new ServerError('No Components Attached to Device, Invalid Device Creation.', ErrorCodes.FAILED_TO_CREATE_DOCUMENT)
				let createdComponents = components.map((component) => {
					return { ...component, Device: undefined };
				});
				let createdConnectionPolicy = { ...connectionPolicy, Device: undefined };
				if (data.segmentId) {
					await srvcSegmentUpdate({
						where: {
							id: data.segmentId,
						},
						data: {
							DeviceIds: {
								push: device.id,
							},
						},
					});
				}
				return { device, item, project, vendor, components: createdComponents, connectionPolicy: createdConnectionPolicy };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
			throw new ServerError(
				"Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.",
				ErrorCodes.FAILED_TO_CREATE_DOCUMENT
			);
		if (!device && !components) {
			throw new ServerError("Problem Occured when creating a Device, Try again.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}

		srvcDeviceCache({ device: device, components: components, vendor: vendor, project: project, connectionPolicy: connectionPolicy }, "CREATE");
		if (components) {
			components.map((component: any) => {
				srvcTransactionCacheByObject(component.Transactions);
			});
		}
		serverLogger.info("Device Successfully Generated: " + device.id, {
			documentId: device.id,
			documentName: device.deviceName,
			documentType: "DEVICE",
			operation: "CREATE",
			ref: {
				id: device.id,
				itemId: device.itemId,
				deviceStatus: device.deviceStatus,
				provisionState: device.provisionState,
				clusterId: device.clusterId,
				projectId: device.projectId,
			},
		});
		let updatedDevice = { ...device, ConnectionPolicy: connectionPolicy };
		getDeviceLogger(updatedDevice)?.trace("Device Successfully Generated: " + device.id, {
			documentId: device.id,
			documentName: device.deviceName,
			operation: "CREATE",
		});
		return { device, components, connectionPolicy };
	} catch (err) {
		throw err;
	}
}

export async function handleDeviceCreateMany(params: { data: handleDeviceCreate[] }, clusterId: string) {
	try {
		let devices = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(async (e: any) => {
						e = {
							deviceName: e.deviceName,
							projectId: e.projectId,
							segmentId: e.segmentId,
							itemId: e.itemId,
							gatewayForeignId: e.gatewayForeignId,
							foreignId: e.foreignId,
							serialNumber: e.serialNumber,
							metadata: e.metadata,
							locationId: e.locationId,
							coordinates: e.coordinates,
						};

						let item: srvcItemReadByIdType = await srvcItemReadById(e.itemId);
						if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
							throw new ServerError(
								"Invalid Item Id, No Item Found. A Device Must be Associated with a Item.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (item.gatewayId && e.gatewayForeignId) {
							throw new ServerError(
								"Device's Item contains Gateway, provide its Gateway Serial Number",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}
						if (e.segmentId) {
							let segment = await srvcSegmentReadById(e.segmentId);
							if (!segment)
								throw new ServerError(
									"Invalid Segment id, This Segment Does not exist. Create one.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							else {
								let duplicateDevice = await srvcDeviceReadFirst({
									where: {
										deviceName: e.deviceName,
										segmentId: e.segmentId,
									},
								});
								if (duplicateDevice)
									throw new ServerError(
										"A Device already exist with same Name and Segment Id",
										ErrorCodes.FAILED_TO_CREATE_DOCUMENT
									);
							}
						}
						if (e.locationId) {
							let location = await srvcLocationReadById(e.locationId);
							if (!location) {
								throw new ServerError(
									"Invalid Location id, This Location Does not exist. Create one.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							}
						}
						if ((e.coordinates && e.coordinates.length > 2) || e.coordinates?.length == 1) {
							throw new ServerError(
								"Cordinates are not properly structure, Send it in the format [ lon, lat ].",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}
						let vendor: (Vendor & { Cluster: ClusterRelation }) | null = await srvcVendorReadById(item.ItemType?.vendorId);
						let project: srvcProjectReadByIdType = await srvcProjectReadById(e.projectId);
						if (!project) {
							throw new ServerError(
								"Invalid Project Id, No Project Found. A Device Must be Associated with a Project",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}
						let device: srvcDeviceCreateType = await srvcDeviceCreate(
							{
								data: {
									deviceName: e.deviceName,
									projectId: e.projectId,
									segmentId: e.segmentId,
									foreignId: e.foreignId,
									gatewayForeignId: e.gatewayForeignId,
									serialNumber: e.serialNumber,
									metadata: e.metadata,
									clusterId: clusterId,
									deviceStatus: "INACTIVE",
									itemId: item.id,
									locationId: e.locationId,
									coordinates: e.coordinates,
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
						if (!connectionPolicy)
							throw new ServerError(
								"Something went wrong when setting up the connection Policy.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						const accessToken = jwt.sign(
							{
								deviceId: device.id,
								connectionString: connectionString,
								certificateARN: awsCertificate.certificateArn,
								certificateId: awsCertificate.certificateId,
								certificatePEM: awsCertificate.certificatePem,
								privateKey: awsCertificate.keyPair?.PrivateKey,
								publicKey: awsCertificate.keyPair?.PublicKey,
								connectionPolicyId: connectionPolicy.id,
							},
							process.env.AUTH_SECRET!
						);
						let certificate = await srvcCertificateCreate(
							{
								data: {
									certificateARN: awsCertificate.certificateArn,
									certificateId: awsCertificate.certificateId,
									certificatePEM: awsCertificate.certificatePem,
									privateKey: awsCertificate.keyPair?.PrivateKey,
									publicKey: awsCertificate.keyPair?.PublicKey,
									connectionPolicyId: connectionPolicy.id,
									accessToken: accessToken,
								},
							},
							transaction
						);
						let passwordHash = sha256(device.id + process.env.AUTH_SECRET);
						connectionPolicy = await srvcConnectionPolicyUpdate(
							{
								where: {
									id: connectionPolicy.id,
								},
								data: {
									apiKey: accessToken,
									authorizerUrl: process.env.AWS_IOT_AUTH_URL,
									authorizerClientId: device.deviceName,
									authorizerPassword: passwordHash,
									authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot-authorizer",
								},
							},
							transaction
						);
						const certificates = [
							{
								fileName: "caCertificate.pem",
								code: process.env.CACERT,
							},
							{
								fileName: "clientCertificate.pem.crt",
								code: certificate.certificatePEM,
							},
							{
								fileName: "publicKey.pem.key",
								code: certificate.publicKey,
							},
							{
								fileName: "privateKey.pem.key",
								code: certificate.privateKey,
							},
						];
						await uploadCertificatesToS3(certificates, device.id, "file");
						if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
							throw new ServerError(
								"Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (!device && !components) {
							throw new ServerError("Problem Occured when creating a Device, Try again.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}
						serverLogger.info("Device Successfully Generated: " + device.id, {
							documentId: device.id,
							documentName: device.deviceName,
							documentType: "DEVICE",
							operation: "CREATE",
							ref: {
								id: device.id,
								itemId: device.itemId,
								deviceStatus: device.deviceStatus,
								provisionState: device.provisionState,
								clusterId: device.clusterId,
								projectId: device.projectId,
							},
						});
						let updatedDevice = { ...device, ConnectionPolicy: connectionPolicy };
						getDeviceLogger(updatedDevice)?.trace("Device Successfully Generated: " + device.id, {
							documentId: device.id,
							documentName: device.deviceName,
							operation: "CREATE",
						});
						let createdConnectionPolicy = { ...connectionPolicy, Device: undefined };
						if (e.segmentId) {
							await srvcSegmentUpdate({
								where: {
									id: e.segmentId,
								},
								data: {
									DeviceIds: {
										push: device.id,
									},
								},
							});
						}
						return { device, components, connectionPolicy: createdConnectionPolicy };
					})
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);

		devices.map((device) => {
			if (device.status === "fulfilled") {
				srvcDeviceCache(
					{ device: device.value.device, components: device.value.components, connectionPolicy: device.value.connectionPolicy },
					"CREATE_MANY"
				);
			} else if (device.status === "rejected" && device.reason) {
				device.reason = { message: device.reason.message, stack: device.reason.stack };
			}
			return device;
		});
		return devices;
	} catch (err) {
		throw err;
	}
}

export async function provisionDevice(device: srvcDeviceReadByIdType) {
	try {
		if (!device) {
			throw new ServerError("Provisioning Failed. Invalid Device Id, Device Could not be found.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		if (!device.ConnectionPolicy) {
			throw new ServerError(
				"Provisioning Failed. Invalid Device, Could not find associated Connection Policy for this Device.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		let item = await srvcItemReadById(device.itemId);
		if (!item) {
			throw new ServerError(
				"Provisioning Failed. Invalid Device, Could not find associated Item for this Device.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		let vendor = await srvcVendorReadById(item?.vendorId);
		if (!vendor) {
			throw new ServerError(
				"Provisioning Failed. Invalid Vendor Id, could not create a Device Sync Link",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		let certificate = await srvcCertificateRead({ where: { connectionPolicyId: device.ConnectionPolicy.id } });
		if (!certificate || !certificate.certificatePEM || !certificate.certificateARN) {
			throw new ServerError(
				"Something went wrong when creating the Device, Invalid Certificate Generation.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "IN_PROGRESS" } });
		if (!item || !item.ItemType) {
			throw new ServerError("Invalid ItemType. Something went wrong when creating this Item.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		if (device.ConnectionPolicy.connectionType === "MQTT") {
			let thing = await createThing({
				thingName: device.id,
				thingTypeName: `${item.itemTypeId}`,
				attributes: { projectId: device.projectId, clusterId: vendor.clusterId, itemId: item.id, vendorId: vendor.id },
			});
			if (!thing || !thing.thingName) {
				throw new ServerError("Something went wrong when creating the Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			}
			// await registerCertificate({
			// 	certificatePem: certificate.certificatePEM,
			// 	status: "ACTIVE",
			// 	caCertificatePem: process.env.CACERT,
			// });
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
				await addThingToThingGroup(thing.thingName, `${item.id}`);
			}
			if (isThingGroupExist.project) {
				await addThingToThingGroup(thing.thingName, `${device.projectId}`);
			}
			await attachPolicyToDevice("Test-Policy-ACS", certificate.certificateARN);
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
			let communicationPolicy = await srvcCommunicationPolicyReadById(item.communicationPolicyId);
			const data: Record<string, any> = {
				// Data to be used for replacing values in the payload template
				device: device,
				deviceId: device.id,
				operation: {
					removeQuotes: (string: any) => {
						return string;
					},
				},
			};
			if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
				await Promise.all(
					communicationPolicy?.Messages.map(async (e: MessagingPolicyRelation) => {
						if (e.commandType === "PUBLISH" && e.topic && e.isTopicUnique && !e.payloadCentricTopic) {
							let modifiedTopic = fillPayloadTemplateValues(e.topic, data).result;
							modifiedTopic = modifiedTopic.replace("mqtt/device/", "$aws/things/");
							let arn = await createIoTRuleWithHttpAction({
								ruleType: "url",
								ruleName: `https_publish_${device.id}_${e.id}`,
								sql: `SELECT * FROM '${modifiedTopic}'`,
								url: process.env.FUELSERVERURL + `/hooks/aws/rule/publish/${device.id}/${e.id}`,
								confirmationUrl: process.env.FUELSERVERURL + `/hooks/aws/rule/publish/${device.id}`,
								roleArn: "",
							});
						}
					})
				);
			}
			if (communicationPolicy?.payloadCentricTopics && communicationPolicy?.payloadCentricTopics.length > 0) {
				await Promise.all(
					communicationPolicy?.payloadCentricTopics.map(async (payloadCentricTopic) => {
						let modifiedTopic = fillPayloadTemplateValues(payloadCentricTopic, data).result;
						if (communicationPolicy?.id) {
							let arn = await createIoTRuleWithHttpAction({
								ruleType: "url",
								ruleName: `https_publish_${device.id}_${communicationPolicy.id
									}_Topic${communicationPolicy.payloadCentricTopics.indexOf(payloadCentricTopic)}`,
								sql: `SELECT * FROM '${modifiedTopic}'`,
								url: process.env.FUELSERVERURL + `/hooks/aws/rule/payloadCentric/publish/${device.id}/${communicationPolicy.id}`,
								confirmationUrl: process.env.FUELSERVERURL + `/hooks/aws/rule/payloadCentric/publish/${device.id}`,
								roleArn: "",
							});
						}
					})
				);
			}
		}
		let updatedDevice = await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "COMPLETED" } });
		serverLogger.info("Device Provisioned Successfully" + device.id, {
			documentId: updatedDevice.id,
			documentName: updatedDevice.deviceName,
			documentType: "DEVICE",
			operation: "PROVISION",
			ref: {
				id: updatedDevice.id,
				itemId: updatedDevice.itemId,
				deviceStatus: updatedDevice.deviceStatus,
				provisionState: updatedDevice.provisionState,
				clusterId: updatedDevice.clusterId,
				projectId: updatedDevice.projectId,
			},
		});
		getDeviceLogger(updatedDevice)?.trace("Device Provisioned Successfully" + updatedDevice.id, {
			documentId: updatedDevice.id,
			documentName: updatedDevice.deviceName,
			operation: "PROVISION",
		});
		return updatedDevice;
	} catch (err) {
		if (device) {
			let updatedDevice = await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "FAILED" } });
			getDeviceLogger(updatedDevice)?.error("Device Provision Failed", {
				documentId: updatedDevice?.id,
				documentName: updatedDevice?.deviceName,
				operation: "PROVISION_FAILED",
			});
		}
		throw err;
	}
}

export async function deProvisionDevice(device: srvcDeviceReadByIdType) {
	try {
		if (!device || !device.ConnectionPolicy) throw new ServerError("Invalid Device.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
			let name: string = device.ConnectionPolicy?.connectionString;
			if (global.wssDict[name]) {
				let wss: WebSocketServer = global.wssDict[name];
				wss.close(() => {
					serverLogger.info("WebSocket Server for ${name} successfully De-Provisioned." + device.id, {
						documentId: device.id,
						documentName: device.deviceName,
						operation: "DEPROVISION",
						ref: {
							wss: { name },
							device: { wss: { name }, device: { id: device.id, connectionPolicyId: device?.ConnectionPolicy?.id } },
						},
					});
					getDeviceLogger(device)?.trace(`WebSocket Server successfully De-Provisioned.`, {
						documentId: device?.id,
						documentName: device?.deviceName,
						operation: "DEPROVISION",
					});
				});
				global.wssDict[name] = undefined;
			}
		}
		if (device.ConnectionPolicy.connectionType === "MQTT") {
			await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.itemId }));
			await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.projectId }));
			await deleteIoTRule(`https_shadow_update_${device.id}`);
			let communicationPolicy = await srvcCommunicationPolicyReadById(device.Item.communicationPolicyId);
			if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
				await Promise.all(
					communicationPolicy?.Messages.map(async (e: MessagingPolicyRelation) => {
						if (e.commandType === "PUBLISH" && e.topic) {
							await deleteIoTRule(`https_publish_${device.id}_${e.id}`);
						}
					})
				);
			}
			let nextToken: any = undefined;
			do {
				const listRulesCommand = new ListTopicRuleDestinationsCommand({ nextToken: nextToken });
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
				nextToken = listRulesResponse.nextToken;
			} while (nextToken);
			let certificate = await srvcCertificateRead({
				where: { connectionPolicyId: device.ConnectionPolicy?.id },
				select: { certificateARN: true },
			});
			if (certificate && certificate.certificateARN) {
				const detachThingPrincipalCommand = new DetachThingPrincipalCommand({
					thingName: device.id,
					principal: certificate.certificateARN,
				});
				const response = await iotClient.send(detachThingPrincipalCommand);
			}
			await deleteThing({ thingName: device.id });
		}
		let updatedDevice = await srvcDeviceUpdate({ where: { id: device.id }, data: { provisionState: "PENDING" } });
		serverLogger.info("Device De-Provisioned Successfully" + updatedDevice.id, {
			documentId: updatedDevice.id,
			documentName: updatedDevice.deviceName,
			documentType: "DEVICE",
			operation: "DEPROVISION",
			ref: {
				device: { updatedDevice: { id: updatedDevice.id, connectionPolicyId: updatedDevice?.ConnectionPolicy?.id } },
			},
		});
		getDeviceLogger(updatedDevice)?.trace(`Device De-Provisioned Successfully`, {
			documentId: updatedDevice?.id,
			documentName: updatedDevice?.deviceName,
			operation: "DEPROVISION",
		});
		return updatedDevice;
	} catch (err) {
		getDeviceLogger(device)?.error("Device De-Provisioning Unsuccessful, something went wrong.");
		throw err;
	}
}

export async function handleDeviceUpdate(params: {
	device: srvcDeviceReadByIdType;
	data: {
		deviceName: string;
		locationId: string;
		coordinates: number[];
		metadata: Record<string, any>;
		projectId: string;
		segmentId?: string;
		provisionState: $Enums.ProvisionState;
		deviceStatus: $Enums.DeviceState;
		serialNumber: string;
		foreignId: string;
		gatewayForeignId: string;
	};
}) {
	params.data = {
		deviceName: params.data.deviceName,
		projectId: params.data.projectId,
		segmentId: params.data.segmentId,
		provisionState: params.data.provisionState,
		deviceStatus: params.data.deviceStatus,
		metadata: params.data.metadata,
		locationId: params.data.locationId,
		coordinates: params.data.coordinates,
		serialNumber: params.data.serialNumber,
		foreignId: params.data.foreignId,
		gatewayForeignId: params.data.gatewayForeignId,
	};

	try {
		if (!params.device) throw new ServerError("No Device Found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (params.data.locationId && params.device.locationId !== params.data.locationId) {
			let location = await srvcLocationReadById(params.data.locationId);
			if (!location) {
				throw new ServerError("Invalid Location id, This Location Does not exist. Create one.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			}
		}
		let project: srvcProjectReadByIdType = null;
		if (params.data.projectId && params.device.projectId !== params.data.projectId) {
			project = await srvcProjectReadById(params.data.projectId);
			if (!project) {
				throw new ServerError("Invalid Project id, This Project Does not exist. Create one.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			}
		}
		if (params.data.segmentId && params.data.segmentId !== params.device.segmentId) {
			let segment = await srvcSegmentReadById(params.data.segmentId);
			if (!segment) throw new ServerError("Invalid Segment id, This Segment Does not exist. Create one.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			else {
				let duplicateDevice = await srvcDeviceReadFirst({
					where: {
						deviceName: params.data.deviceName,
						segmentId: params.data.segmentId,
					},
				});
				if (duplicateDevice)
					throw new ServerError("A Device already exist with same Name and Segment Id", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			}
		}
		if ((params.data.coordinates && params.data.coordinates.length > 2) || params.data.coordinates?.length == 1) {
			throw new ServerError("Cordinates are not properly structure, Send it in the format [ lon, lat ].", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		if (project) {
			await iotClient.send(new RemoveThingFromThingGroupCommand({ thingName: params.device.id, thingGroupName: params.device.projectId }));
			await addThingToThingGroup(params.device.id, `${params.device.projectId}`);
			let vendor = await srvcVendorReadById(params.device.Item.vendorId);
			if (!vendor) {
				throw new ServerError("Invalid Item, No Vendor Id. Error When linking New Project.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			}
			if (params.device.Item.gatewayId && !params.device.gatewayForeignId && !params.data.gatewayForeignId) {
				throw new ServerError("Device's Item contains Gateway, provide its Gateway Serial Number", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			}
			await updateThing({
				thingName: params.device.id,
				attributes: {
					projectId: params.device.projectId,
					itemId: params.device.itemId,
					clusterId: vendor?.clusterId,
					vendorId: vendor.id,
				},
			});

			if (params.data.provisionState) {
				if (params.data.provisionState !== "COMPLETED") {
					await deProvisionDevice(params.device);
				} else {
					await provisionDevice(params.device);
				}
			}
		}
		if (params?.device?.metadata && params?.data?.metadata?.action === "APPEND") {
			params.data.metadata = { ...(params.device.metadata as Record<string, any>), ...params.data.metadata.data };
		} else {
			params.data.metadata = params?.data?.metadata?.data;
		}
		let updatedDevice = await srvcDeviceUpdate({ where: { id: params.device.id }, data: { ...params.data } });
		if (params.data.segmentId && params.data.segmentId !== params.device.segmentId) {
			await srvcSegmentUpdate({
				where: {
					id: params.data.segmentId,
				},
				data: {
					DeviceIds: {
						push: params.device.id,
					},
				},
			});
		}
		serverLogger.info("Device Updated Successfully" + updatedDevice.id, {
			documentId: updatedDevice.id,
			documentName: updatedDevice.deviceName,
			documentType: "DEVICE",
			operation: "UPDATE",
			ref: {
				device: { updatedDevice: { id: updatedDevice.id, connectionPolicyId: updatedDevice?.ConnectionPolicy?.id } },
			},
		});
		getDeviceLogger(updatedDevice)?.trace(`Device Updated Successfully`, {
			documentId: updatedDevice?.id,
			documentName: updatedDevice?.deviceName,
			operation: "UPDATE",
		});
		return updatedDevice;
	} catch (err) {
		throw err;
	}
}

export async function handleComponentUpdate(
	component: srvcComponentReadByIdType,
	data: { associationType?: $Enums.AssociationType; foreignId?: string }
) {
	try {
		data = {
			associationType: data.associationType,
			foreignId: data.foreignId,
		};
		let updatedComponent = await srvcComponentUpdate({
			where: {
				id: component?.id,
			},
			data: data,
		});
		return updatedComponent;
	} catch (err) {
		throw err;
	}
}

export async function handleDeviceCreateDuplicates(
	data: {
		deviceName: string;
		projectId: string;
		itemId: string;
		serialNumber: string;
		initialNumber: number;
		count: number;
		segmentId?: string;
		gatewayForeignId?: string;
		foreignId?: string;
		metadata?: Record<string, any>;
		locationId?: string;
		coordinates?: number[];
	},
	clusterId: string
) {
	try {
		let devicesData: handleDeviceCreate[] = [];
		for (let suffix = data.initialNumber; suffix < data.initialNumber + data.count; suffix++) {
			devicesData.push({
				deviceName: data.deviceName,
				projectId: data.projectId,
				segmentId: data.segmentId,
				itemId: data.itemId,
				foreignId: data.foreignId,
				gatewayForeignId: data.gatewayForeignId,
				serialNumber: data.serialNumber + "_" + suffix,
				metadata: data.metadata,
				locationId: data.locationId,
				coordinates: data.coordinates,
			});
		}
		const devices = await handleDeviceCreateMany({ data: devicesData }, clusterId);
		return devices;
	} catch (err) {
		throw err;
	}
}
