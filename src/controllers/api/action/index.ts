import {
	$Enums,
	AccessPolicy,
	Action,
	CommunicationPolicy,
	Component,
	ConnectionPolicy,
	Device,
	InteractionLog,
	Item,
	ItemConfigParameter,
	MessagingPolicy,
	Parameter,
	Prisma,
	Session,
	SessionConfig,
	Transaction,
} from "../../../data/prisma/generated/mongoClient";
import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../../data/prisma/generated/postgresClient";
import { getDeviceLogger, serverLogger } from "../../../middleware/logger/serverLogger";
import { logger, array as wfArray, math as wfMath, string as wfString } from "wavefuel-utils";
import {
	srvcActionCreate,
	srvcActionReadById,
	srvcActionUpdate,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcComponentRead,
	srvcComponentReadById,
	srvcComponentReadByIdType,
	srvcComponentReadManyById,
	srvcConnectionPolicyReadById,
	srvcConnectionPolicyReadByIdType,
	srvcDeviceReadManyById,
	srvcDeviceReadManyByIdType,
	srvcDeviceUpdate,
	srvcItemConfigurationReadById,
	srvcItemReadById,
	srvcMessagingPolicyReadById,
	srvcMessagingPolicyReadFirst,
	srvcMessagingPolicyReadFirstType,
	srvcTransactionCreate,
	srvcTransactionCreateType,
	srvcTransactionReadById,
	srvcTransactionUpdate,
} from "../../../data/services";
import {
	srvcSessionCreate,
	srvcSessionReadFirst,
	srvcSessionReadMany,
	srvcSessionUpdate,
	srvcSessionUpdateMany,
} from "../../../data/services/srvc-mgSession";

import crypto from "crypto";
import { getFirmwareAuthToken } from "../../mqtt/ctrl-iot-firmware";
import { handleHTTPAction } from "./ctrl-http";
import { handleMQTTAction } from "./ctrl-mqtt";
import { handleWEBSOCKETAction } from "./ctrl-websocket";
import { isActionAllowedByAccount } from "../../../middleware/authentication/mw-auth";
import { isMongoId } from "../../../middleware/route-validations";
import { listThingsInThingGroup } from "../../mqtt/ctrl-iot-thing";
import { mongo } from "../../../data/prisma";
import path from "path";
import { srvcSessionConfigReadFirst } from "../../../data/services/srvc-sessionConfig";

export type CreateActionRequest = {
	action: {
		topic: string;
		payload: Record<string, any>;
		options?: {
			qos?: number;
			retain?: boolean;
			isForwardPayload?: boolean;
			userProperties?: string;
			contentType?: string;
			responseTopic?: string;
			correlationData?: string;
			messageExpiry?: number;
		};
	}[];
	isUserGenerated: Boolean;
	isAutomated: Boolean;
	accountId?: string;
	actionType?: $Enums.MessageType;
	metadata?: Record<string, any>;
};

export type ActionSpec = {
	id: number;
	topic: string;
	topicTemplate: string;
	protocol: string;
	topicType: string;
	topicId: string;
	topicName: string;
	payload: Record<string, any>;
	deviceIds: string[];
	action?: string;
	actionType?: $Enums.MessageType;
	options?: {
		qos?: number;
		retain?: boolean;
		isForwardPayload?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	};
};

export type PayloadValidation = {
	messagingPolicy: MessagingPolicy & { Parameters?: Parameter[] };
	payload: Record<string, any>;
	parameters: Parameter[];
	status: boolean;
};

export const paramRegex = /\$\{([^}]+)\}/g;
export const deviceRegex = /\@\{([^}]+)\}/g;
export const paramWithQuotesRegex = /"\$\{([^{}]+)\}"/g;
export const deviceWithQuotesRegex = /"\@\{([^}]+)\}"/g;

/**
 * Creates action and handles routing and processing according to its communication policy.
 *
 * @async
 * @function
 * @name handleActionRouting
 * @param {CreateActionRequest} data - The data object containing information about the action.
 * @throws {Error} Throws an error with a descriptive message in case of failures during action routing or processing.
 *   Example: `Error: Request Body Invalid Structure, please add Component or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: ThingGroupName is Invalid.`
 *   Example: `Error: Ocpp Action sent is invalid`
 *   Example: `Error: Device sent is invalid!`
 */
export async function handleActionRouting(
	data: CreateActionRequest,
	auth?: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Organization: Organization; Role: Role; Projects: Project[] };
	}
) {
	try {
		if (data.action && data.action.length > 0 && (data.isUserGenerated || data.isAutomated)) {
			const { connectionPolicies, devices, actionContext, deviceIds } = await retrieveActionContextData(data);
			if (auth) {
				let isAllowed = await isActionAllowedByAccount(devices, auth);
				if (!isAllowed) {
					serverLogger.error(
						"Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices."
					);
					throw new Error(
						"Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices."
					);
				}
			}
			if (devices && devices.length > 0 && connectionPolicies && connectionPolicies.length > 0) {
				const action = await srvcActionCreate({
					data: {
						deviceIds: deviceIds,
						status: true,
						actionType: data.actionType || "CONTROL",
						isAutomated: (data.isAutomated as boolean) || false,
						isUserGenerated: (data.isUserGenerated as boolean) || false,
						accountId: data.accountId || null,
						isValid: false,
						metadata: {
							devices: devices,
							actionContext: actionContext,
							connectionPolicies: connectionPolicies as Prisma.JsonValue,
							...data.metadata,
						},
					},
				});
				const publishResponses = devices.map(async (device) => {
					if (device) {
						const communicationType = device.ConnectionPolicy?.communicationType;
						const actionSpecs: ActionSpec[] | undefined = actionContext.filter((e) => e.deviceIds.includes(device.id));
						if (actionSpecs.length > 0) {
							const protocolHandler = actionSpecs.map(async (e, i) => {
								let publishResponse;
								if (communicationType === "MQTT" && e) {
									publishResponse = await handleMQTTAction(device, e, action);
								}
								if (communicationType === "WEBSOCKET" && e) {
									publishResponse = await handleWEBSOCKETAction(device, e, action);
								}
								if (communicationType === "HTTP" && e) {
									publishResponse = await handleHTTPAction(device, e, action);
								}
								const updatedAction = await srvcActionUpdate({ where: { id: action.id }, data: { isValid: true } });
								if (device.ConnectionPolicy?.connectionString)
									getDeviceLogger(device.ConnectionPolicy?.connectionString).info(
										"Message Sent to " +
											device.id +
											" with the following Payload: " +
											(publishResponse?.publishResponse?.payload
												? JSON.stringify(publishResponse?.publishResponse?.payload)
												: publishResponse?.publishResponse?.payload)
									);
								return publishResponse;
							});
							return (await Promise.allSettled(protocolHandler)).map((protocolHandler) => {
								if (protocolHandler.status === "rejected" && protocolHandler.reason) {
									protocolHandler.reason = { message: protocolHandler.reason.message, stack: protocolHandler.reason.stack };
								}
								return protocolHandler;
							});
						}
					}
				});
				return (await Promise.allSettled(publishResponses)).map((publishResponse) => {
					if (publishResponse.status === "rejected" && publishResponse.reason) {
						publishResponse.reason = { message: publishResponse.reason.message, stack: publishResponse.reason.stack };
					}
					return publishResponse;
				});
			}
		}
	} catch (err) {
		serverLogger.error(`An error when Routing Action to Each Device, check your request.  Error: ${err}`);
		throw err;
	}
}

export async function handleMultipleActionRouting(
	actions: CreateActionRequest[],
	auth: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Organization: Organization; Role: Role; Projects: Project[] };
	}
) {
	const resp = await Promise.allSettled(
		actions.map(async (e: any) => {
			const action = await handleActionRouting(e, auth);
			return action;
		})
	);
	return resp.map((action) => {
		if (action.status === "rejected" && action.reason) {
			action.reason = { message: action.reason.message, stack: action.reason.stack };
		}
		return action;
	});
}

/**
 * Checks whether the payload format matches the messaging policy parameters of the respective Device.
 *
 * @function
 * @name isValidMessage
 *
 *
 * @param {Device} device - The device object.
 * @param {Object} message - The message to be validated.
 * @param {string} message.topicName - The name of the topic.
 * @param {Record<string, any>} message.payload - Payload associated with the message.
 *
 * @returns {Promise<PayloadValidation>} - A promise that resolves to an object containing messaging policy, payload, and parameters if the message is valid.
 *
 * @throws {Error} Throws an error with a descriptive message in case of validation failure.
 *   The error message indicates the invalid parameter, expected rules, and received value.
 *   Example: `Error: Invalid Parameter Value sent! Parameter Name: paramName. Expected parameter rules: Parameter Type: STRING. Parameter Value: "receivedValue".`
 */

export async function isValidMessage(
	device: Device & { Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; Item: Item },
	message: { topic: string; payload: Record<string, any> }
): Promise<PayloadValidation> {
	try {
		const messagingPolicy: srvcMessagingPolicyReadFirstType = await srvcMessagingPolicyReadFirst({
			where: {
				communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
				topic: message.topic,
			},
			include: {
				Parameters: true,
			},
		});
		if (messagingPolicy && messagingPolicy?.Parameters) {
			const parameters = messagingPolicy?.Parameters;
			if (device.Item.isSecure) {
				const parameterNames: string[] = Object.keys(message.payload);
				for (const parameter of parameters || []) {
					if (
						parameterNames.includes(parameter.name) &&
						!(
							(parameter.type === "STRING" && typeof message.payload[parameter.name] === "string") ||
							(parameter.type === "BOOLEAN" && typeof message.payload[parameter.name] === "boolean") ||
							(parameter.type === "FLOAT" && typeof message.payload[parameter.name] === "number") ||
							(parameter.type === "INTEGER" &&
								typeof message.payload[parameter.name] === "number" &&
								message.payload[parameter.name] % 1 === 0) ||
							(parameter.type === "JSON" && typeof message.payload[parameter.name] === "object") ||
							(parameter.type === "ENUM" &&
								(parameter.value as Record<string, any[]>)[parameter.type]?.includes(message.payload[parameter.name])) ||
							(parameter.type === "FLOAT_RANGE" &&
								typeof message.payload[parameter.name] === "number" &&
								(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= message.payload[parameter.name] &&
								(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= message.payload[parameter.name]) ||
							(parameter.type === "INTEGER_RANGE" &&
								typeof message.payload[parameter.name] === "number" &&
								message.payload[parameter.name] % 1 === 0 &&
								(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= message.payload[parameter.name] &&
								(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= message.payload[parameter.name]) ||
							(parameter.type === "ARRAY" && Array.isArray(message.payload[parameter.name]))
						)
					) {
						serverLogger.error(
							`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${
								parameter.type
							}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`
						);
						if (device.ConnectionPolicy?.connectionString)
							getDeviceLogger(device.ConnectionPolicy?.connectionString).error(
								`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${
									parameter.type
								}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`
							);
						throw new Error(
							`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${
								parameter.type
							}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`
						);
					}
				}
			}
			return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters, status: true };
		} else {
			serverLogger.error(
				`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
			);
			if (device.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy?.connectionString).error(
					`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
				);
			throw new Error(
				`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
			);
		}
	} catch (err) {
		serverLogger.error(`Error occured When Validating Payload, check your Request. Error: ${err}`);
		if (device?.ConnectionPolicy?.connectionString)
			getDeviceLogger(device.ConnectionPolicy?.connectionString).error(
				`Error occured When Validating Payload, check your Request. Error: ${err}`
			);
		throw err;
	}
}

/**
 * Asynchronously checks if a given value adheres to the rules specified by a database parameter.
 *
 * @async
 * @function
 * @name isParamValid
 *
 * @param {Object} parameter - The database Parameter object with the following properties:
 * @param {string} parameter.id - Unique identifier for the parameter.
 * @param {string} parameter.name - Name of the parameter.
 * @param {string | number | boolean | JsonObject | JsonArray | null} parameter.value - Value to be validated.
 * @param {'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN' | 'ARRAY' | 'INTEGER_RANGE' | 'FLOAT_RANGE' | 'ENUM' | 'JSON'} parameter.type - Type of the parameter.
 * @param {number | null} parameter.pinCount - Count of pins associated with the parameter (null if not applicable).
 * @param {"DIGITAL" | "ANALOG" | null} parameter.pinType - Type of pins associated with the parameter (null if not applicable).
 * @param {string} parameter.vendorId - Unique identifier for the vendor of the parameter.
 * @param {string[]} parameter.itemTypeIds - Array of unique identifiers for item types associated with the parameter.
 * @param {string[]} parameter.messagingPolicyIds - Array of unique identifiers for messaging policies associated with the parameter.
 * @param {Date} parameter.createdAt - Date when the parameter was created.
 * @param {Date} parameter.updatedAt - Date when the parameter was last updated.
 *
 * @param {any} value - The value to be validated against the specified parameter.
 *
 * @returns {boolean} - Returns true if the value adheres to the specified parameter; otherwise, it returns false.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */

export const isValidParam = (parameter: Parameter, value: any) => {
	if (
		(parameter.type === "STRING" && typeof value === "string") ||
		(parameter.type === "BOOLEAN" && typeof value === "boolean") ||
		(parameter.type === "FLOAT" && typeof value === "number") ||
		(parameter.type === "INTEGER" && typeof value === "number" && value % 1 === 0) ||
		(parameter.type === "JSON" && typeof value === "object") ||
		(parameter.type === "ENUM" && (parameter.value as Record<string, any[]>)[parameter.type]?.includes(value)) ||
		(parameter.type === "FLOAT_RANGE" &&
			typeof value === "number" &&
			(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= value &&
			(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= value) ||
		(parameter.type === "INTEGER_RANGE" &&
			typeof value === "number" &&
			value % 1 === 0 &&
			(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= value &&
			(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= value) ||
		(parameter.type === "ARRAY" && Array.isArray(value))
	) {
		return true;
	} else {
		return false;
	}
};

/**
 * Retrieves context data for performing an action based on the provided request.
 *
 * @async
 * @function
 * @name retrieveActionContextData
 * @param {CreateActionRequest} data - The data object containing information about Action creation.
 * @returns {Promise<{ components: (Component & { Device?: Device })[]; connectionPolicies: ConnectionPolicy[]; devices: (Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null })[] }>} - A promise that resolves to an object containing components, connection policies, and devices relevant to the action.
 * @throws {Error} Throws an error with a descriptive message in case of invalid request structures or unavailable data.
 *   Example: `Error: Request Body Invalid Structure, please add Component or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: Thing Group Name is Invalid.`
 */
export async function retrieveActionContextData(data: CreateActionRequest) {
	try {
		function removeDuplicatesFromStringArray(arr: string[]): string[] {
			return [...new Set(arr)];
		}
		function removeDuplicatesFromObjectArray(arr: Array<any>, key: string) {
			const seen = new Set();
			return arr.filter((obj: Record<string, any>) => {
				const value = obj[key];
				if (!seen.has(value)) {
					seen.add(value);
					return true;
				}
				return false;
			});
		}
		let devices: srvcDeviceReadManyByIdType = [],
			connectionPolicies: (ConnectionPolicy | null | undefined)[] = [];
		const actionContext = data.action.map((e, i) => {
			const id = i;
			const payload = e.payload;
			if (!e.options) e.options = {};
			const options = e.options;
			if (e.options.isForwardPayload !== true && e.options.isForwardPayload !== false) e.options!.isForwardPayload = true;
			const actionType = data.actionType;
			const deviceIds: string[] = [];
			let splitTopic = e.topic.split("/");
			splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
			const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
			const topicTemplate = topicType === "device"?e.topic.replace(topicId, "@{operation.removeQuotes(@{deviceId})}"):e.topic.replace(topicId, "@{operation.removeQuotes(@{groupId})}");
			return {
				id,
				topicTemplate,
				topic: e.topic,
				protocol,
				topicType,
				topicId,
				topicName,
				payload,
				actionType,
				options,
				deviceIds,
			};
		});
		const retrieveDeviceIds = await Promise.all(
			actionContext.map(async (e, i) => {
				if (e.topicType === "device") {
					actionContext[i].deviceIds = [e.topicId];
					return e.topicId;
				} else if (e.topicType === "group") {
					const topic = [e.protocol, e.topicType, e.topicId, e.topicName].join("/");
					const { things } = await listThingsInThingGroup(e.topicId);
					if (things) {
						actionContext[i].deviceIds = things;
						return things;
					}
					return "";
				}
				return "";
			})
		);
		const deviceIds: string[] = removeDuplicatesFromStringArray(
			retrieveDeviceIds.flat().filter((element) => element !== undefined || element !== "")
		);
		devices = await srvcDeviceReadManyById(deviceIds);
		devices = devices.filter((e) => e);
		devices.forEach((device) => {
			if (device!.ConnectionPolicy) {
				connectionPolicies.push(device!.ConnectionPolicy);
			}
		});
		const modConnectionPolicies = removeDuplicatesFromObjectArray(connectionPolicies, "id");
		return { connectionPolicies: modConnectionPolicies, devices, actionContext, deviceIds };
	} catch (err) {
		serverLogger.error(`An error when Retrieving Action Context, check your request. Error: ${err}`);
		throw err;
	}
}

export const createTransaction = async (
	actionId: string | undefined,
	topic: string,
	payload: Record<string, any>,
	messagingPolicyId: string | undefined,
	componentIds: string[],
	deviceId: string,
	qos?: number | undefined,
	globalSession?: Session | null,
	session?: Session | null,
	isConfirmation?: boolean
): Promise<any> => {
	try {
		let sessionIds: Prisma.SessionWhereUniqueInput[] = [];
		if (session) {
			sessionIds.push({
				id: session.id,
			});
		}
		if (globalSession) {
			sessionIds.push({
				id: globalSession.id,
			});
		}
		const transaction = await srvcTransactionCreate({
			data: {
				deviceId: deviceId,
				topic: topic,
				payload: payload,
				QOS: qos,
				messagingPolicyId: messagingPolicyId,
				actionId: actionId,
				Components: {
					connect: componentIds.map((e) => {
						return {
							id: e,
						};
					}),
				},
				Sessions: {
					connect: sessionIds,
				},
				isConfirmation: isConfirmation || false,
			},
		});
		return transaction;
	} catch (err) {
		serverLogger.error(`Error in creating Transaction for ${deviceId}: ${err}`);
		throw err;
	}
};

function sha256(...args: (string | number | object)[]): string {
	const sha256_K: number[] = [
		0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be,
		0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa,
		0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85,
		0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3,
		0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f,
		0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
	];
	const utf8Encode = function (str: string): string {
		str = str.replace(/\r\n/g, "\n");
		let utfText = "";

		for (let n = 0; n < str.length; n++) {
			const char = str.charCodeAt(n);
			if (char < 128) {
				utfText += String.fromCharCode(char);
			} else if (char > 127 && char < 2048) {
				utfText += String.fromCharCode((char >> 6) | 192);
				utfText += String.fromCharCode((char & 63) | 128);
			} else {
				utfText += String.fromCharCode((char >> 12) | 224);
				utfText += String.fromCharCode(((char >> 6) & 63) | 128);
				utfText += String.fromCharCode((char & 63) | 128);
			}
		}
		return utfText;
	};

	const rotateRight = function (n: number, x: number): number {
		return (x >>> n) | (x << (32 - n));
	};

	const initialHashValues: number[] = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

	const bytesToHex = function (bytes: number[]): string {
		const hex: string[] = [];
		for (let i = 0; i < bytes.length; i++) {
			hex.push((bytes[i] >>> 4).toString(16));
			hex.push((bytes[i] & 0xf).toString(16));
		}
		return hex.join("");
	};

	// Convert all arguments to a single string
	const message = args
		.map((arg) => {
			if (typeof arg === "number") {
				return arg.toString();
			} else if (typeof arg === "string") {
				return arg;
			} else {
				return JSON.stringify(arg);
			}
		})
		.join("");

	const bytes = utf8Encode(message);
	let binaryMessage = bytes.split("").map((ch) => ch.charCodeAt(0));

	// Append '1' bit to the message
	binaryMessage.push(0x80);

	let messageLength = bytes.length * 8;

	// Append the message length in bits as 64-bit big-endian integer
	binaryMessage.push(0x00);
	binaryMessage.push(0x00);
	binaryMessage.push(0x00);
	binaryMessage.push(0x00);
	binaryMessage.push((messageLength >>> 24) & 0xff);
	binaryMessage.push((messageLength >>> 16) & 0xff);
	binaryMessage.push((messageLength >>> 8) & 0xff);
	binaryMessage.push(messageLength & 0xff);

	let a: any, b: any, c: any, d: any, e: any, f: any, g: any, h: any;

	// Process each chunk
	for (let chunkStart = 0; chunkStart < binaryMessage.length; chunkStart += 64) {
		const words: number[] = [];

		// Break chunk into 512-bit (64-byte) blocks of 32-bit words
		for (let i = 0; i < 16; i++) {
			words[i] =
				(binaryMessage[chunkStart + i * 4] << 24) |
				(binaryMessage[chunkStart + i * 4 + 1] << 16) |
				(binaryMessage[chunkStart + i * 4 + 2] << 8) |
				binaryMessage[chunkStart + i * 4 + 3];
		}

		// Extend the first 16 words into the remaining 48 words w[16..63] of the message schedule array
		for (let i = 16; i < 64; i++) {
			const s0 = rotateRight(7, words[i - 15]) ^ rotateRight(18, words[i - 15]) ^ (words[i - 15] >>> 3);
			const s1 = rotateRight(17, words[i - 2]) ^ rotateRight(19, words[i - 2]) ^ (words[i - 2] >>> 10);
			words[i] = words[i - 16] + s0 + words[i - 7] + s1;
		}

		// Initialize hash value for this chunk
		[a, b, c, d, e, f, g, h] = initialHashValues;

		// Main loop
		for (let i = 0; i < 64; i++) {
			const S1 = rotateRight(6, a) ^ rotateRight(11, a) ^ rotateRight(25, a);
			const ch = (e & f) ^ (~e & g);
			const temp1 = h + S1 + ch + sha256_K[i] + words[i];
			const S0 = rotateRight(2, a) ^ rotateRight(13, a) ^ rotateRight(22, a);
			const maj = (a & b) ^ (a & c) ^ (b & c);
			const temp2 = S0 + maj;

			h = g;
			g = f;
			f = e;
			e = d + temp1;
			d = c;
			c = b;
			b = a;
			a = temp1 + temp2;
		}

		// Add this chunk's hash to the result so far
		a += initialHashValues[0];
		b += initialHashValues[1];
		c += initialHashValues[2];
		d += initialHashValues[3];
		e += initialHashValues[4];
		f += initialHashValues[5];
		g += initialHashValues[6];
		h += initialHashValues[7];
	}

	// Concatenate hash values
	const hashBytes: number[] = ([] as any[]).concat(
		(a >> 24) & 0xff,
		(a >> 16) & 0xff,
		(a >> 8) & 0xff,
		a & 0xff,
		(b >> 24) & 0xff,
		(b >> 16) & 0xff,
		(b >> 8) & 0xff,
		b & 0xff,
		(c >> 24) & 0xff,
		(c >> 16) & 0xff,
		(c >> 8) & 0xff,
		c & 0xff,
		(d >> 24) & 0xff,
		(d >> 16) & 0xff,
		(d >> 8) & 0xff,
		d & 0xff,
		(e >> 24) & 0xff,
		(e >> 16) & 0xff,
		(e >> 8) & 0xff,
		e & 0xff,
		(f >> 24) & 0xff,
		(f >> 16) & 0xff,
		(f >> 8) & 0xff,
		f & 0xff,
		(g >> 24) & 0xff,
		(g >> 16) & 0xff,
		(g >> 8) & 0xff,
		g & 0xff,
		(h >> 24) & 0xff,
		(h >> 16) & 0xff,
		(h >> 8) & 0xff,
		h & 0xff
	);

	// Convert hash bytes to hex
	return bytesToHex(hashBytes);
}

function rsaEncrypt(publicKeyPEM: string, plaintext: string) {
	// Load RSA public key
	let temp = publicKeyPEM.split("");
	const publicKey = crypto.createPublicKey(publicKeyPEM);

	// Encrypt the plaintext
	const encryptedBuffer = crypto.publicEncrypt(
		{
			key: publicKey,
			padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
		},
		Buffer.from(plaintext, "utf8")
	);

	// Return the encrypted ciphertext as a base64-encoded string
	return encryptedBuffer.toString("base64");
}

function rsaDecrypt(key: any, encryptedData: any) {
	const padding = crypto.constants.RSA_PKCS1_PADDING;

	// If key is a string, assume it's in PEM format and convert to buffer
	if (typeof key === "string") {
		key = Buffer.from(key, "utf-8");
	}

	// Decrypt with private key
	const decryptedData = crypto.privateDecrypt(
		{
			key: key,
			padding: padding,
		},
		Buffer.from(encryptedData, "base64")
	);

	return decryptedData.toString("utf-8");
}

export const processSubscribeData = async (
	device: Device & {
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
		Item: Item;
	},
	action: Action,
	actionSpec: ActionSpec,
	messagingPolicy: srvcMessagingPolicyReadFirstType
) => {
	if (!messagingPolicy) {
		serverLogger.error("Invalid Messaging Policy, Could not process Payload appropriately.");
		if (device.ConnectionPolicy?.connectionString)
			getDeviceLogger(device.ConnectionPolicy?.connectionString).error("Invalid Messaging Policy, Could not process Payload appropriately.");
		throw new Error("Invalid Messaging Policy, Could not process Payload appropriately.");
	}
	let otaUrl: string = `${process.env.FUELSERVERURL}/api/${device.organizationId}/firmware/download/recent/bin/${device.id}`;
	const modMessagingPolicy = messagingPolicy;
	let confMessagingStructure = modMessagingPolicy.confPayloadFormat || "";
	let item = await srvcItemReadById(device.itemId);
	let itemConfig;
	let searchedComponents: any[] = [];
	if (item && item.ItemConfiguration) {
		itemConfig = await srvcItemConfigurationReadById(item.ItemConfiguration.id);
	}
	let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
		device!.ConnectionPolicy!.communicationPolicyId
	))!;
	let connectionPolicy: srvcConnectionPolicyReadByIdType = await srvcConnectionPolicyReadById(device.ConnectionPolicy?.id!);
	const data: Record<string, any> = {
		// Data to be used for replacing values in the payload template
		device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
		action: { id: action.id, actionType: action.actionType, status: action.status },
		actionSpec: { topic: actionSpec.topic },
		item: item,
		itemConfig: itemConfig,
		itemConfigParameters: itemConfig?.ItemConfigParameters || [],
		itemId: device.itemId,
		actionId: action.id,
		actionType: action.actionType,
		deviceId: device.id,
		connectionString: connectionPolicy?.connectionString,
		apiKey: connectionPolicy?.apiKey,
		accessToken: connectionPolicy?.Certificate?.accessToken,
		connectionType: connectionPolicy?.connectionType,
		connectionPolicy: connectionPolicy,
		publicKey: connectionPolicy?.Certificate?.publicKey?.replace(/\n/g, "\\n"),
		componentIds: device.Components?.map((e) => e.id),
		components: device.Components,
		component: {},
		modifiedComponents: [],
		topics: communicationPolicy?.Messages.map((e) => e.topic),
		state: device.deviceState,
		sessionId: actionSpec.payload.sessionId || {
			ISOtimestamp: new Date().toISOString(),
			timestamp: Date.now(),
		},
		generator: {
			ISOtimestamp: new Date().toISOString(),
			timestamp: Date.now(),
			sha256: sha256,
			md5: (string: string) => {
				return crypto.createHash("md5").update(string).digest("hex").toString();
			},
			rsaEncrypt: rsaEncrypt,
			rsaDecrypt: rsaDecrypt,
		},
		operation: {
			...wfMath,
			...wfString.string,
			...wfArray,
			return1: (...args: any[]) => {
				return 1;
			},
			concat: (...args: any[]) => {
				return args
					.map((arg) => {
						if (typeof arg === "number") {
							return arg.toString();
						} else if (typeof arg === "string") {
							return arg;
						} else {
							return JSON.stringify(arg);
						}
					})
					.join("");
			},
			removeQuotes: (string: any) => {
				return string;
			},
		},
		url: otaUrl,
		topic: actionSpec.topicName,
	};
	let message = "";
	let globalSession: any, session: any;
	let transaction: srvcTransactionCreateType | undefined;
	let modifiedPayloadValues: Record<string, any> = {};
	let payloadParameters: Record<string, any> = {};
	if (modMessagingPolicy.payloadFormat) {
		// let messagingPolicyPayloadTemplate = JSON.parse(
		// 	modMessagingPolicy.payloadFormat!.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
		// );
		// let communicationPolicyTemplate = communicationPolicy.messageStructure
		// 	.replace(paramRegex, (match) => `"${match}"`)
		// 	.replace(deviceRegex, (match) => `"${match}"`);
		// let extractedPayload: any = undefined;
		// if (communicationPolicyTemplate.includes('..."@{payload}"')) {
		// 	extractedPayload = processSpreadOfPayload(
		// 		communicationPolicyTemplate,
		// 		messagingPolicyPayloadTemplate,
		// 		communicationPolicy.messageFormat || "JSON"
		// 	);
		// } else {
		// 	extractedPayload = extractDataFromObjectTemplate(
		// 		JSON.parse(communicationPolicyTemplate),
		// 		messagingPolicyPayloadTemplate,
		// 		deviceRegex,
		// 		extractData
		// 	);
		// }

		// modMessagingPolicy.payloadFormat =
		// 	communicationPolicy.messageStructure === "@{payload}"
		// 		? modMessagingPolicy.payloadFormat!
		// 		: JSON.stringify(extractedPayload["payload"][1])
		// 				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
		// 				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
		if (messagingPolicy.retain) {
			transaction = await createTransaction(
				action.id,
				fillPayloadTemplateValues(actionSpec.topic, data).result,
				data.payload,
				modMessagingPolicy.id,
				searchedComponents.map((e) => e.id),
				device.id,
				actionSpec.options?.qos || 1,
				session,
				globalSession
			);
		}

		data.transactionId = transaction?.id || Date.now();
		if (device?.ConnectionPolicy?.connectionString)
			getDeviceLogger(device.ConnectionPolicy.connectionString).info(
				"Message Format sending to Device " + device.id + ": " + modMessagingPolicy.payloadFormat
			);
		let { result, modifiedValues, parameters } = fillPayloadTemplateValues(modMessagingPolicy.payloadFormat, data, actionSpec.payload, {
			isSecureMessage: device.Item.isSecure,
		}); // Filling the payload data.
		searchedComponents = [...new Set(data.modifiedComponents)];
		let uniqueKey = modifiedValues.sessionId || null;
		// Processes the message being sent. Add the messageId to the message being sent change.
		if (uniqueKey || uniqueKey === 0) {
			data["sessionId"] = uniqueKey;
		}
		({ globalSession: globalSession, session } = await findActiveSessionsAndActions(
			modMessagingPolicy,
			device,
			uniqueKey,
			searchedComponents,
			action
		));
		data.topic = actionSpec.topicName;

		if (communicationPolicy.messageFormat === "JSON") {
			data.payload = JSON.parse(result);
		} else if (communicationPolicy.messageFormat === "ARRAY") {
			data.payload = JSON.parse(result);
		} else {
			serverLogger.error("Invalid Message Structure! Change message structure of this device's communication policy.");
			if (device.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy.connectionString).error(
					"Invalid Message Structure! Change message structure of this device's communication policy."
				);
			throw new Error("Invalid Message Structure! Change message structure of this device's communication policy.");
		}
		message = result;
		modifiedPayloadValues = modifiedValues;
		payloadParameters = {
			...parameters,
		};
		if (messagingPolicy.retain && transaction?.id) {
			let sessionIds: Prisma.SessionWhereUniqueInput[] = [];
			if (session) {
				sessionIds.push({
					id: session.id,
				});
			}
			if (globalSession) {
				sessionIds.push({
					id: globalSession.id,
				});
			}
			srvcTransactionUpdate({
				data: {
					payload: data.payload,
					Sessions: {
						connect: sessionIds,
					},
				},
				where: {
					id: transaction.id,
				},
			}).catch((err) => {
				serverLogger.error(err);
				if (device.ConnectionPolicy?.connectionString) getDeviceLogger(device.ConnectionPolicy?.connectionString).error(err);
			});
		}
		// if (communicationPolicy.messageStructure === "@{payload}") {
		// 	message = JSON.stringify(data.payload);
		// } else {
		// 	messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = data.payload;
		// 	let payloadTemplate = fillPayloadTemplateValues(
		// 		JSON.stringify(messagingPolicyPayloadTemplate)
		// 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
		// 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1)),
		// 		data,
		// 		actionSpec.payload,
		// 		{ isSecureMessage: device.Item.isSecure }
		// 	);
		// 	message = payloadTemplate.result;
		// 	modifiedValues = {
		// 		...modifiedValues,
		// 		...payloadTemplate.modifiedValues,
		// 	};
		// 	modifiedPayloadValues = modifiedValues;
		// 	payloadParameters = {
		// 		...parameters,
		// 		...payloadTemplate.parameters,
		// 	};
		// }
	}

	if (modMessagingPolicy.confPayloadFormat && communicationPolicy.confMessageStructure !== "@{payload}") {
		// let messagingPolicyConfPayloadTemplate = JSON.parse(
		// 	modMessagingPolicy.confPayloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
		// );
		// let communicationPolicyTemplate = communicationPolicy.confMessageStructure
		// 	.replace(paramRegex, (match) => `"${match}"`)
		// 	.replace(deviceRegex, (match) => `"${match}"`);
		// let extractedConfPayload: any = undefined;
		// if (communicationPolicyTemplate.includes('..."@{payload}"')) {
		// 	extractedConfPayload = processSpreadOfPayload(
		// 		communicationPolicyTemplate,
		// 		messagingPolicyConfPayloadTemplate,
		// 		communicationPolicy.messageFormat || "JSON"
		// 	);
		// } else {
		// 	extractedConfPayload = extractDataFromObjectTemplate(
		// 		JSON.parse(communicationPolicyTemplate),
		// 		messagingPolicyConfPayloadTemplate,
		// 		deviceRegex,
		// 		extractData
		// 	);
		// }

		// modMessagingPolicy.confPayloadFormat =
		// 	communicationPolicy.confMessageStructure === "@{payload}"
		// 		? modMessagingPolicy.confPayloadFormat
		// 		: JSON.stringify(extractedConfPayload["payload"][1])
		// 				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
		// 				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));

		let { result, modifiedValues } = fillPayloadTemplateValues(modMessagingPolicy.confPayloadFormat, data, actionSpec.payload, {
			isSecureMessage: false,
		}); // Filling the payload data.
		confMessagingStructure = result;
		let searchedConfComponents: any = [...new Set(data.modifiedComponents)];
		if (!globalSession && !session) {
			let uniqueKey = modifiedValues.sessionId || null;
			// Processes the message being sent. Add the messageId to the message being sent change.
			if (uniqueKey || uniqueKey === 0) {
				data["sessionId"] = uniqueKey;
			}
			({ globalSession: globalSession, session } = await findActiveSessionsAndActions(
				modMessagingPolicy,
				device,
				uniqueKey,
				searchedConfComponents,
				action
			));
		}

		// if (communicationPolicy.messageFormat === "JSON") {
		// 	data.payload = JSON.parse(result);
		// } else if (communicationPolicy.messageFormat === "ARRAY") {
		// 	data.payload = JSON.parse(result);
		// } else {
		// 	throw new Error("Invalid Message Structure! Change message structure of this device's communication policy.");
		// }
		// if (communicationPolicy.confMessageStructure === "@{payload}") {
		// 	confMessagingStructure = JSON.stringify(data.payload);
		// } else {
		// 	messagingPolicyConfPayloadTemplate[extractedConfPayload["payload"][0]] = data.payload;
		// 	let payloadTemplate = fillPayloadTemplateValues(
		// 		JSON.stringify(messagingPolicyConfPayloadTemplate)
		// 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
		// 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1)),
		// 		data,
		// 		actionSpec.payload,
		// 		{ isSecureMessage: device.Item.isSecure }
		// 	);
		// 	confMessagingStructure = payloadTemplate.result;
		// }
	}

	return {
		message,
		session,
		globalSession,
		components: searchedComponents,
		communicationPolicy,
		transaction,
		confMessage: confMessagingStructure,
		modifiedValues: modifiedPayloadValues,
		parameters: payloadParameters,
	};
};

export async function processPublishData(
	msg: string | Record<string, any>,
	device: Device & {
		Components: Component[];
		ConnectionPolicy: ConnectionPolicy | null;
		InteractionLogs: InteractionLog[];
		Item: Item;
		AccessPolicy: AccessPolicy | null;
	},
	messagingPolicy?: MessagingPolicy & { CommunicationPolicy: CommunicationPolicy; Parameters: Parameter[]; Transactions: Transaction[] }
) {
	try {
		if (device?.ConnectionPolicy?.connectionString)
			getDeviceLogger(device.ConnectionPolicy.connectionString).info("Message Received to Server by " + device.id + ": " + msg);
		let message: Record<string, any>,
			topic: string = "",
			payload: Record<string, any> = {};
		let modMessagingPolicy:
			| (MessagingPolicy & { CommunicationPolicy: CommunicationPolicy; Parameters: Parameter[]; Transactions: Transaction[] })
			| null
			| undefined;
		let action;
		let dataToStoreInDevice: Record<string, any> = {};
		let extractedCommunicationPolicyData: Record<string, [any, any]> = {};
		let commPolTransaction: Transaction | null;
		let components: (Component | null | undefined)[] = [];
		let transaction: Transaction | undefined;
		let confTransaction: Transaction | undefined;
		let session: Session | undefined | null = undefined;
		let uniqueKey;

		if (!device.ConnectionPolicy) {
			serverLogger.error("Connection Policy is not available for device: " + device.id);
			throw new Error("Connection Policy is not available for device: " + device.id);
		}
		let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
			device!.ConnectionPolicy!.communicationPolicyId
		))!;
		if (!communicationPolicy) {
			if (device?.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy.connectionString).error("Communication Policy not found!");
			throw new Error("Communication Policy not found!");
		}

		if (typeof msg === "string") {
			if (!communicationPolicy.messageFormat) {
				if (device?.ConnectionPolicy?.connectionString)
					getDeviceLogger(device.ConnectionPolicy.connectionString).error("No communication policy message format found!");
				throw new Error("No communication policy message format found!");
			}
			message = convertMessage(msg, communicationPolicy.messageFormat);
		} else {
			message = msg;
		}
		let communicationPolicyTemplate = communicationPolicy.messageStructure
			.replace(paramRegex, (match) => `"${match}"`)
			.replace(deviceRegex, (match) => `"${match}"`);

		if (communicationPolicyTemplate.includes('..."@{payload}"')) {
			extractedCommunicationPolicyData = processSpreadOfPayload(
				communicationPolicyTemplate,
				message,
				communicationPolicy.messageFormat || "JSON"
			);
		} else {
			extractedCommunicationPolicyData = extractDataFromObjectTemplate(
				JSON.parse(communicationPolicyTemplate),
				message,
				deviceRegex,
				extractData
			);
		}
		let globalSession: Session | undefined | null = await srvcSessionReadFirst({
			where: {
				deviceId: device.id,
				isActive: true,
				uniqueKey: {
					equals: {
						value: null,
					},
				},
			},
		});
		if (extractedCommunicationPolicyData["transactionId"][1] && isMongoId(extractedCommunicationPolicyData["transactionId"][1])) {
			commPolTransaction = await srvcTransactionReadById(extractedCommunicationPolicyData["transactionId"][1]);
			if (commPolTransaction?.actionId) {
				action = await srvcActionReadById(commPolTransaction.actionId);
				if (action) {
					session = await srvcSessionReadFirst({
						where: {
							activeActionId: action.id,
							deviceId: device.id,
							isActive: true,
						},
					});
				}
			}
			if (commPolTransaction?.componentIds) {
				components = await srvcComponentReadManyById(commPolTransaction?.componentIds);
			}
		}

		if (!messagingPolicy && typeof extractedCommunicationPolicyData["topic"][1] === "string") {
			topic =
				device.ConnectionPolicy!.connectionType.toLowerCase() +
				"/device/@{operation.removeQuotes(@{deviceId})}/" +
				extractedCommunicationPolicyData["topic"][1];
			payload = extractedCommunicationPolicyData["payload"][1];
			let retrievedMessagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
			modMessagingPolicy = retrievedMessagingPolicy ? await srvcMessagingPolicyReadById(retrievedMessagingPolicy.id) : null;
		} else if (messagingPolicy) {
			modMessagingPolicy = messagingPolicy!;
			topic = messagingPolicy.topic;
			payload = message;
		}
		if (modMessagingPolicy?.payloadFormat) {
			let messagingPolicyPayloadTemplate = JSON.parse(
				modMessagingPolicy.payloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
			);
			let extractedPayload: any = undefined;
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(
					communicationPolicyTemplate,
					messagingPolicyPayloadTemplate,
					communicationPolicy.messageFormat || "JSON"
				);
			} else {
				extractedPayload = extractDataFromObjectTemplate(
					JSON.parse(communicationPolicyTemplate),
					messagingPolicyPayloadTemplate,
					deviceRegex,
					extractData
				);
			}
			modMessagingPolicy.payloadFormat = JSON.stringify(extractedPayload["payload"][1] ? extractedPayload["payload"][1] : {})
				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
		}

		//Sets the messaging policy, topic and payload.
		if (topic && payload && modMessagingPolicy) {
			let payloadTemplateObject = JSON.parse(
				modMessagingPolicy.payloadFormat!.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
			);
			// Extract data from the payload object sent in messaging policy
			let extractedParameterData: Record<string, [any, any]> = extractDataFromObjectTemplate(
				payloadTemplateObject,
				payload,
				paramRegex,
				extractData
			);
			modMessagingPolicy.Parameters.filter((e) => e || e === false).forEach((parameter: Parameter) => {
				if (extractedParameterData[parameter.name] && isValidParam(parameter, extractedParameterData[parameter.name][1])) {
					dataToStoreInDevice[extractedParameterData[parameter.name][0]] = extractedParameterData[parameter.name][1];
				}
			});
			let item = await srvcItemReadById(device.itemId); //!
			let itemConfig: any;
			if (item && item.ItemConfiguration) {
				itemConfig = await srvcItemConfigurationReadById(item.ItemConfiguration.id);
			}
			const data: Record<string, any> = {
				// Data to be used for replacing values in the payload template
				device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
				item: item,
				itemConfig: itemConfig,
				itemConfigParameters: itemConfig?.ItemConfigParameters || [],
				itemId: device.itemId,
				deviceId: device.id,
				componentIds: device.Components?.map((e) => e.id),
				components: device.Components,
				topic:
					extractedCommunicationPolicyData["topic"] && extractedCommunicationPolicyData["topic"][1]
						? extractedCommunicationPolicyData["topic"][1]
						: topic,
				component: {},
				modifiedComponents: [],
				topics: communicationPolicy?.Messages.map((e) => e.topic),
				state: device.deviceState,
				sessionId: {
					ISOtimestamp: new Date().toISOString(),
					timestamp: Date.now(),
				},
				generator: {
					ISOtimestamp: new Date().toISOString(),
					timestamp: Date.now(),
					sha256: sha256,
					md5: (string: string) => {
						return crypto.createHash("md5").update(string).digest("hex").toString();
					},
					rsaEncrypt: rsaEncrypt,
					rsaDecrypt: rsaDecrypt,
				},
				operation: {
					...wfMath,
					...wfString.string,
					...wfArray,
					return1: (...args: any[]) => {
						return 1;
					},
					concat: (...args: any[]) => {
						return args
							.map((arg) => {
								if (typeof arg === "number") {
									return arg.toString();
								} else if (typeof arg === "string") {
									return arg;
								} else {
									return JSON.stringify(arg);
								}
							})
							.join("");
					},
					removeQuotes: (string: any) => {
						return string;
					},
				},
			};
			let extractedSearchableData: Record<string, [any, any]> = extractDataFromObjectTemplate(
				payloadTemplateObject,
				payload,
				deviceRegex,
				extractData
			);
			let processedData = await processSearchableData(extractedSearchableData, device);
			uniqueKey = processedData.uniqueKey;
			if (processedData.component && components.every((e) => e?.id !== processedData.component?.id)) {
				components.push(processedData.component);
			}
			// Processes the message being sent. Add the messageId to the message being sent change.
			if (!uniqueKey && modMessagingPolicy.confPayloadFormat) {
				let { searchedData, format } = fetchFromTemplate(modMessagingPolicy.confPayloadFormat, data, /\@{sessionId(?:\.\w+)*}/g);
				uniqueKey = searchedData;
				modMessagingPolicy.confPayloadFormat = format;
			}
			if (!session && !action) {
				let resp = await findActiveSessionsAndActions(modMessagingPolicy, device, uniqueKey, [], action); //!
				action = resp.modAction;
				session = resp.session;
			}

			if (!action) {
				action = await srvcActionCreate({
					data: {
						componentIds: components.filter((e) => e).map((e) => e!.id),
						deviceIds: [device.id],
						isValid: false,
						isAutomated: true,
						status: false,
						isUserGenerated: false,
						metadata: {
							components: components.filter((e) => e) as Array<Component>,
							devices: [device],
						},
					},
				});
			}
			data.actionId = action.id;
			data.action = { id: action.id, actionType: action.actionType, status: action.status };
			if (modMessagingPolicy.retain) {
				transaction = await createTransaction(
					action.id,
					fillPayloadTemplateValues(modMessagingPolicy.topic, data).result,
					message,
					modMessagingPolicy.id,
					components.filter((e) => e).map((e) => e!.id),
					device.id,
					modMessagingPolicy.QOS || 1,
					session,
					globalSession
				);
			}
			if (device?.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy.connectionString).info(
					"Enriched payload of Message Received to Server by " + device.id + ": " + message
				);
			if (!extractedCommunicationPolicyData["transactionId"]) {
				extractedCommunicationPolicyData["transactionId"] = ["transactionId", transaction?.id || Date.now()];
			}
			confTransaction = await processPublishConfirmation(
				modMessagingPolicy,
				communicationPolicy,
				data,
				extractedCommunicationPolicyData,
				action,
				device,
				components,
				session,
				globalSession
			);
			if (Object.keys(dataToStoreInDevice).length > 0) {
				let deviceState: Record<string, any> = {
					...(device.deviceState as Record<string, any>),
					...dataToStoreInDevice,
				};
				device.deviceState = deviceState;
				components
					.filter((e) => e)
					.forEach((e) => {
						deviceState[e!.id] = {
							...deviceState[e!.id],
							...dataToStoreInDevice,
						};
					});
				srvcDeviceUpdate({
					where: {
						id: device.id,
					},
					data: {
						deviceState: deviceState,
					},
				});
			}
		} else {
			const data: Record<string, any> = {
				// Data to be used for replacing values in the payload template
				device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
				deviceId: device.id,
				operation: {
					removeQuotes: (string: any) => {
						return string;
					},
				},
			};
			transaction = await createTransaction(
				action?.id,
				fillPayloadTemplateValues(topic, data).result,
				message,
				modMessagingPolicy?.id,
				components.filter((e) => e).map((e) => e!.id),
				device.id,
				modMessagingPolicy?.QOS || 1,
				session,
				globalSession
			);
			if (device?.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy.connectionString).info(
					"Enriched payload of Message Received to Server by " + device.id + ": " + message
				);
		}
		return { action, device, transaction, confTransaction, session, globalSession };
	} catch (err) {
		serverLogger.error(err);
		if (device?.ConnectionPolicy?.connectionString) getDeviceLogger(device.ConnectionPolicy.connectionString).error(err);
		throw err;
	}
}

async function handleStartSession(
	action: Action | null | undefined,
	components: Component[] | srvcComponentReadByIdType[] | undefined | null,
	device: Device,
	sessionConfig: SessionConfig,
	uniqueKey: any,
	messagingPolicy: MessagingPolicy
) {
	let session: Session | null | undefined = null;
	if (!action) {
		action = await srvcActionCreate({
			data: {
				componentIds: components ? components.map((e) => e!.id) : undefined,
				deviceIds: [device.id],
				isValid: false,
				isAutomated: true,
				status: false,
				isUserGenerated: false,
				metadata: {
					components: components ? components : undefined,
					devices: [device],
				},
			},
		});
	}

	await srvcSessionUpdateMany({
		data: {
			isActive: false,
		},
		where: {
			isActive: true,
			sessionConfigId: sessionConfig.id,
			deviceId: device.id,
			uniqueKey: {
				equals: {
					value: !uniqueKey && uniqueKey !== 0 ? null : uniqueKey,
				},
			},
		},
	});

	session = await mongo.session.create({
		data: {
			sessionConfigId: sessionConfig.id,
			deviceId: device.id,
			activeActionId: action.id,
			isActive: true,
			uniqueKey: {
				value: uniqueKey,
			},
			sessionType: messagingPolicy.policyType,
		},
	});

	return { action, session };
}

async function handleStopSession(action: Action | null | undefined, device: Device, sessionConfig: SessionConfig, uniqueKey: any) {
	let session: Session | null | undefined = null;
	session = await srvcSessionReadFirst({
		where: {
			deviceId: device.id,
			sessionConfigId: sessionConfig.id,
			uniqueKey: {
				equals: {
					value: !uniqueKey && uniqueKey !== 0 ? null : uniqueKey,
				},
			},
			isActive: true,
		},
	});
	if (session) {
		if (!action) {
			action = await srvcActionReadById(session.activeActionId);
		}
		if (action) {
			await srvcSessionUpdate({
				//! After implementation, check if you can directly update insead of finding and updating seperately
				data: {
					isActive: false,
				},
				where: {
					id: session.id,
				},
			});
			let sessions = await srvcSessionReadMany({
				where: {
					isActive: true,
					activeActionId: action.id,
				},
			});
			if (sessions.length === 0) {
				await srvcActionUpdate({
					where: {
						id: action.id,
					},
					data: {
						status: false,
						isValid: false,
					},
				});
			}
		}
	}

	return { action, session };
}

async function handleUpdateSession(action: Action | null | undefined, device: Device, sessionConfig: SessionConfig, uniqueKey: any) {
	let session: Session | null | undefined = null;
	session = await srvcSessionReadFirst({
		where: {
			deviceId: device.id,
			sessionConfigId: sessionConfig.id,
			uniqueKey: {
				equals: {
					value: uniqueKey,
				},
			},
			isActive: true,
		},
	});
	if (session) {
		action = (await srvcActionReadById(session.activeActionId))!;
	}

	return { action, session };
}

export const findActiveSessionsAndActions = async (
	messagingPolicy: MessagingPolicy,
	device: Device,
	uniqueKey: any = null,
	components?: Component[] | srvcComponentReadByIdType[] | null,
	action?: Action | null
) => {
	let session: Session | null | undefined;
	let globalSession: (Session & { SessionConfig?: SessionConfig }) | null | undefined;
	let sessionConfig: SessionConfig | null | undefined;
	if (messagingPolicy.sessionConfigId) {
		//! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
		// Create a session, create an action, get the unique sessionId from the data and store it in the session.
		sessionConfig = await srvcSessionConfigReadFirst({
			where: {
				id: messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
			},
		});

		globalSession = await srvcSessionReadFirst({
			where: {
				deviceId: device.id,
				isActive: true,
				uniqueKey: {
					equals: {
						value: null,
					},
				},
			},
			include: {
				SessionConfig: true,
			},
		});
		if (globalSession && Date.now() - (globalSession.updatedAt.valueOf() || 0) > (globalSession.SessionConfig?.timeout || 0) * 1000) {
			srvcSessionUpdate({
				data: {
					isActive: false,
				},
				where: {
					id: globalSession.id,
				},
			});
		}

		if (!sessionConfig) {
			return { session, globalSession, sessionConfig, modAction: action };
		}

		if (messagingPolicy.id === sessionConfig.start) {
			({ action: action, session: session } = await handleStartSession(action, components, device, sessionConfig, uniqueKey, messagingPolicy));
		} else if (messagingPolicy.id === sessionConfig.stop) {
			({ action: action, session: session } = await handleStopSession(action, device, sessionConfig, uniqueKey));
		} else if (sessionConfig.update.includes(messagingPolicy.id) && (uniqueKey || uniqueKey === 0)) {
			({ action: action, session: session } = await handleUpdateSession(action, device, sessionConfig, uniqueKey));
		}
		if (session && sessionConfig && Date.now() - (session.updatedAt.valueOf() || 0) > (sessionConfig.timeout || 0) * 1000) {
			srvcSessionUpdate({
				data: {
					isActive: false,
				},
				where: {
					id: session.id,
				},
			});
		}
	}

	return { session, globalSession, sessionConfig, modAction: action };
};

function parseQueryString(fullString: string): { query?: Record<string, any>; fullString?: string[] } {
	let _fullString: string[] = fullString ? fullString.split("?") : [];
	const queryString: string = _fullString[1]; // Extracts the query string part
	if (!queryString) return {};

	const pattern = /([^&=]+)=([^&]*)/g;
	const query: Record<string, any> = {};
	queryString.replace(pattern, (match: string, key: string, value: string) => {
		query[key] = decodeURIComponent(value || "");
		return match;
	});
	return { query, fullString: _fullString };
}

export const handleQueryValue = (p1: string, source: Record<string, any>) => {
	if (p1.includes("?")) {
		let { query, fullString }: { query?: Record<string, any>; fullString?: string[] } = parseQueryString(p1);
		if (fullString && fullString[0].startsWith("component")) {
			let component = source.components.find((e: Record<string, any>) => {
				for (let i in query) {
					if (i === "pin") {
						let itemConfigParameter = source.itemConfig.ItemConfigParameters.find((itemConfigParameter: ItemConfigParameter) =>
							itemConfigParameter.pins.includes(query!["pin"])
						);
						if (e.componentNumber !== itemConfigParameter?.componentNumber) {
							return false;
						}
					} else if (query[i] != e[i]) {
						return false;
					}
				}
				return true;
			});
			if (component) {
				//! If you want to track query used by component, just Make source.modifiedComponentIds an object with componentId as key and query as value.
				source.component = component;
				p1 = fullString[0];
			} else {
				throw new Error("There is no Component found with the query parameters you sent, Check the query parameters being sent!");
			}
		}
	}
	return p1;
};

export function extractNestedStrings(str: string) {
	let bracketStack: string[] = [];
	let stringStack: string[] = [];
	let matches: string[] = [];

	str = str.trim();
	for (let i = 0; i < str.length; i++) {
		let char = str[i];
		if ((char === "@" || char === "$") && str[i + 1] === "{") {
			bracketStack.push(char + str[i + 1]);
			stringStack.push("");
			for (let j = 0; j < stringStack.length; j++) {
				stringStack[j] += char + str[i + 1];
			}
			i += 1;
		} else if (char === "{") {
			for (let j = 0; j < stringStack.length; j++) {
				stringStack[j] += char;
			}
			bracketStack.push(char);
		} else if (char === "}") {
			for (let j = 0; j < stringStack.length; j++) {
				stringStack[j] += char;
			}
			if (bracketStack[bracketStack.length - 1] === "{") {
				bracketStack.pop();
			} else if (bracketStack[bracketStack.length - 1] === "@{" || bracketStack[bracketStack.length - 1] === "${") {
				bracketStack.pop();
				let topString = stringStack.pop();
				if (topString) matches.push(topString);
			}
		} else {
			for (let j = 0; j < stringStack.length; j++) {
				stringStack[j] += char;
			}
		}
	}

	while (stringStack.length > 0) {
		let topString = stringStack.pop();
		if (topString) matches.push(topString);
	}

	matches.push(str.trim());

	return matches.filter(Boolean);
}

function customSplit(inputStr: string) {
	const result: any[] = [];
	let current: string = "";
	let parenthesesLevel: number = 0;

	for (let i = 0; i < inputStr.length; i++) {
		const char = inputStr[i];

		if (char === "." && parenthesesLevel === 0) {
			result.push(current);
			current = "";
		} else {
			current += char;
			if (char === "(") {
				parenthesesLevel++;
			} else if (char === ")") {
				parenthesesLevel--;
			}
		}
	}

	if (current) {
		result.push(current);
	}

	return result;
}

function parseStringifiedFunction(str: string) {
	// Regular expression to match function name and parameters
	const regex = /([a-zA-Z_$][0-9a-zA-Z_$]*)\s*\(([\s\S]*?)\)/;

	// Match the function name and parameters
	const matches = str.match(regex);

	if (matches) {
		const functionName = matches[1];
		const parametersStr = matches[2];

		// Split parameters string by commas considering the possibility of quoted strings
		const parameters: any[] = [];
		let parameter: string = "";
		let inQuotes: boolean = false;
		let inSingleQuotes: boolean = false;
		let inJson: number = 0;
		let inArray: number = 0;

		for (let i = 0; i < parametersStr.length; i++) {
			const char = parametersStr[i];

			if (char === "," && !inQuotes && !inSingleQuotes && inJson === 0 && inArray === 0) {
				parameters.push(parameter.trim());
				parameter = "";
			} else {
				parameter += char;

				if (char === '"' && !inSingleQuotes) {
					inQuotes = !inQuotes;
				} else if (char === "'" && !inQuotes) {
					inSingleQuotes = !inSingleQuotes;
				} else if (char === "{" && !inQuotes && !inSingleQuotes) {
					if (inArray === 0) {
						inJson++;
					}
				} else if (char === "}" && !inQuotes && !inSingleQuotes) {
					if (inArray === 0) {
						inJson--;
					}
				} else if (char === "[" && !inQuotes && !inSingleQuotes) {
					if (inJson === 0) {
						inArray++;
					}
				} else if (char === "]" && !inQuotes && !inSingleQuotes) {
					if (inJson === 0) {
						inArray--;
					}
				}
			}
		}

		if (parameter !== "") {
			parameters.push(parameter.trim());
		}

		// Trim each parameter and convert to appropriate datatype
		const parsedParameters = parameters.map((param) => {
			param = param.trim();
			// Check if parameter is a number
			if (!isNaN(param)) {
				return parseFloat(param);
			}
			// Check if parameter is null
			else if (param.toLowerCase() === "null") {
				return null;
			}
			// Check if parameter is a string (enclosed in quotes)
			else if ((param.startsWith('"') && param.endsWith('"')) || (param.startsWith("'") && param.endsWith("'"))) {
				return param.slice(1, -1); // Remove quotes
			}
			// Check if parameter is a JSON array
			else {
				try {
					// Try to parse as JSON array
					return JSON.parse(param);
				} catch (e) {
					// If parsing as JSON fails, treat as variable name
					return param;
				}
			}
		});

		return {
			functionName: functionName,
			parameters: parsedParameters,
		};
	} else {
		return {
			functionName: null,
			parameters: null,
		}; // No match found
	}
}

/**
 * This function replaces values in a given input string with data obtained from a source object.
 *
 * @function
 * @name fillPayloadTemplateValues
 * @param {string} inputString - The string in which values are to be replaced.
 * @param {Record<string, any>} source - The source object providing data for replacement in the template.
 * @param {RegExp} regex - A regular expression used to identify variables for replacement.
 * @returns {string} - The string after its values are replaced.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */ //component.id?
export const fillPayloadTemplateValues = (
	inputString: string,
	deviceSource: Record<string, any> = {},
	paramSource: Record<string, any> = {},
	options: {
		isOnlyPayload?: boolean | undefined;
		isSecureMessage?: boolean | null;
	} = {}
): { result: string; modifiedValues: Record<string, any>; parameters: Record<string, any> } => {
	let modifiedValues: Record<string, any> = {};
	let parameters: Record<string, any> = {};

	function replacer(match: string, p1: string): string {
		let requestedValue: any = "";
		let source = match.startsWith("$") ? paramSource : deviceSource;
		p1 = handleQueryValue(p1, source);
		let values: string[] = customSplit(p1);
		let arrayValues: string[] = [];
		for (let i = 0; i < values.length; ++i) {
			arrayValues = [];
			values[i] = values[i].replace(/\[(.*?)\]/g, (match: string, p1: string) => {
				arrayValues.push(p1);
				return "";
			});
			if (i === 0) {
				if (values[i].match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
					const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
					if (functionName && typeof source[functionName] === "function") {
						requestedValue = source[functionName](...params);
					} else {
						throw new Error(`Function ${functionName} not found in data object.`);
					}
				} else {
					requestedValue = source[values[0]];
				}
			} else {
				if (values[i].match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
					const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
					if (functionName && typeof requestedValue[functionName] === "function") {
						requestedValue = requestedValue[functionName](...params);
					} else {
						throw new Error(`Function ${functionName} not found in data object.`);
					}
				} else {
					requestedValue = requestedValue[values[i]];
				}
			}
			if (!requestedValue && requestedValue !== 0 && requestedValue !== false) {
				if (!options.isSecureMessage) {
					return "null";
				}
				throw new Error(
					`Didn't find any value for ${match[0] === "$" ? "Parameter" : "Data"} sent as ${match}. Check if the ${match} is valid in ${
						match[0] === "$" ? "Payload sent" : "data accessible."
					}`
				);
			}
			if (arrayValues && arrayValues.length > 0) {
				for (let key of arrayValues) {
					if (requestedValue[key] || requestedValue[key] === 0 || requestedValue[key] === false) {
						if (key.match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
							const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
							if (functionName && typeof requestedValue[functionName] === "function") {
								requestedValue = requestedValue[functionName](...params);
							} else {
								throw new Error(`Function ${functionName} not found in data object.`);
							}
						} else {
							requestedValue = requestedValue[key];
						}
					} else {
						if (!options.isSecureMessage) {
							return "null";
						}
						throw new Error(
							`Didn't find any value for ${
								match[0] === "$" ? "Parameter" : "Data"
							} sent as ${match}. Check if the ${match} is valid in ${match[0] === "$" ? "Payload sent" : "data accessible."}`
						);
					}
				}
			}
			if ((values[0] === "component" || values[0] === "components") && i === 0 && requestedValue) {
				if (!source.modifiedComponents) {
					source.modifiedComponents = [requestedValue];
				} else {
					source.modifiedComponents.push(requestedValue);
				}
			}
		}
		if (typeof requestedValue === "object") {
			requestedValue = JSON.stringify(requestedValue);
		} else if (typeof requestedValue === "string" && !options.isOnlyPayload && !match.includes("@{operation.removeQuotes(")) {
			modifiedValues[p1] = `${requestedValue}`;
			requestedValue = `"${requestedValue}"`;
		}
		if (!modifiedValues[p1]) {
			modifiedValues[p1] = requestedValue;
		}
		return requestedValue;
	}
	const bracketMatchingAlgorithm = (string: string) => {
		while (string.includes("...")) {
			let index = string.indexOf("...");
			let startIndex = index + 3;
			let endIndex = index + 3;
			let curly = 0;
			let square = 0;
			if (string[startIndex] === "{") {
				curly++;
			} else if (string[startIndex] === "[") {
				square++;
			}
			while (endIndex < string.length && !(curly === 0 && square === 0)) {
				endIndex++;
				if (string[endIndex] === "{") {
					curly++;
				} else if (string[endIndex] === "[") {
					square++;
				} else if (string[endIndex] === "}") {
					curly--;
				} else if (string[endIndex] === "]") {
					square--;
				}
			}
			if (curly === 0 && square === 0) {
				let slicedString = string.slice(startIndex, endIndex + 1);
				string = string.replace("..." + slicedString, slicedString.slice(1, -1));
			}
		}
		return string;
	};
	let matches = extractNestedStrings(inputString);
	matches.push(inputString);
	if (options.isOnlyPayload) {
		matches = ["@{payload}"];
	}
	for (let i = 0; i < matches.length; ++i) {
		let spreadParsedMessage = bracketMatchingAlgorithm(matches[i]);
		if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
			let result = replacer(spreadParsedMessage, spreadParsedMessage.slice(2, -1));
			for (let j = i + 1; j < matches.length; ++j) {
				while (matches[j].includes(matches[i])) {
					matches[j] = matches[j].replace(matches[i], result);
				}
			}
			while (inputString.includes(matches[i])) {
				inputString = inputString.replace(matches[i], result);
			}
			if (matches[i].startsWith("$")) {
				parameters[matches[i].slice(2, -1)] = result;
			}
			matches[i] = result;
		}
	}
	return { result: inputString, modifiedValues, parameters };
};

/**
 * This function retrieves data from the second object whenever a value in the first object matches the specified regular expression. It invokes an extractor function to modify how the data is stored in the result.
 *
 * @function
 * @name extractDataFromObjectTemplate
 * @param {Record<string, any>} obj1 - The primary object used for validation against the regex.
 * @param {Record<string, any>} obj2 - The object from which the data will be extracted.
 * @param {RegExp} regex - A regular expression; when matched, the extractor function is executed.
 * @param {Function} extractor - The function responsible for modifying the result based on the extracted data.
 * @returns {Record<string, any>} - The result object, modified according to the payload of the extractor function. Returns an empty object if no match is found.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
export function extractDataFromObjectTemplate(
	obj1: Record<string, any>,
	obj2: Record<string, any>,
	regex: RegExp,
	extractor: Function
): Record<string, any> {
	const result = {};
	const stack: any = [{ obj1, obj2 }];
	const visited = new Set();

	while (stack.length > 0) {
		const { obj1, obj2 } = stack.pop();

		if (obj1 && obj2 && !visited.has(obj1)) {
			// Mark the object as visited
			visited.add(obj1);

			const keys1 = Object.keys(obj1);

			for (const key of keys1) {
				const childObj1 = obj1[key];
				const childObj2 = obj2[key];

				// Run custom logic for values matching the regex
				if (typeof childObj1 === "string") {
					if (regex && childObj1.match(regex)) {
						extractor(childObj1, childObj2, key, regex, result);
					}
				} else {
					stack.push({ obj1: childObj1, obj2: childObj2 });
				}
			}
		}
	}

	return result;
}

/**
 * The custom function for extracting data. this is created to be used with extractDataFromObjectTemplate function.
 *
 * @async
 * @function
 * @name handleHTTPAction
 * @param {string} valueInTemplate - The string that matched in the object that is being checked with regex.
 * @param {any} valueInObject - Value present in the object from which the data is to be extracted.
 * @param {any} currentKey - The key which contains the value matched by the regex.
 * @param {RegExp} regex - The regex that matched the valueInTemplate.
 * @param {Record<string, any>} result - The result object that is returned in the extractDataFromObjectTemplate Function.
 *
 * @throws {Error}
 *
 */
export const extractData = (valueInTemplate: string, valueInObject: any, currentKey: any, regex: RegExp, result: Record<string, any>): void => {
	result[valueInTemplate.replace(regex, "$1")] = [currentKey, valueInObject];
};

export const processSearchableData = async (
	extractedSearchableData: Record<string, any>,
	device: Device
): Promise<{ component: Component | null | undefined; uniqueKey: any }> => {
	let component;
	if (extractedSearchableData["componentId"] && extractedSearchableData["componentId"][1]) {
		component = await srvcComponentReadById(extractedSearchableData["componentId"][1]);
	} else if (extractedSearchableData["componentNumber"] && extractedSearchableData["componentNumber"][1]) {
		component = await srvcComponentRead({
			where: {
				componentNumber_deviceId: {
					componentNumber: extractedSearchableData["componentNumber"][1],
					deviceId: device.id,
				},
			},
		});
	} else if (extractedSearchableData["componentPin"] && extractedSearchableData["componentPin"][1]) {
		let item = await srvcItemReadById(device.itemId);
		if (item && item.ItemConfiguration) {
			let itemConfig = await srvcItemConfigurationReadById(item.ItemConfiguration.id);
			if (itemConfig) {
				let itemConfigParameter = itemConfig.ItemConfigParameters.find((e) => e.pins.includes(extractedSearchableData["componentPin"][1]));
				if (itemConfigParameter?.componentNumber) {
					component = await srvcComponentRead({
						where: {
							componentNumber_deviceId: {
								componentNumber: itemConfigParameter.componentNumber,
								deviceId: device.id,
							},
						},
					});
				}
			}
		}
	}

	let uniqueKey = extractedSearchableData["sessionId"] ? extractedSearchableData["sessionId"][1] : null;

	return { component, uniqueKey };
};

async function processPublishConfirmation(
	messagingPolicy: MessagingPolicy,
	communicationPolicy: CommunicationPolicy,
	data: Record<string, any>,
	extractedCommunicationPolicyData: Record<string, any>,
	action: Action,
	device: Device & {
		Components: Component[];
		ConnectionPolicy: ConnectionPolicy | null;
		InteractionLogs: InteractionLog[];
		Item: Item;
		AccessPolicy: AccessPolicy | null;
	},
	components: (Component | null | undefined)[],
	session: Session | null | undefined,
	globalSession: Session | null | undefined
) {
	let confTransaction: Transaction | undefined;
	let payloadMessage: string = "";
	if (messagingPolicy.confPayloadFormat) {
		if (communicationPolicy.confMessageStructure && communicationPolicy.confMessageStructure !== "@{payload}") {
			let communicationPolicyData: Record<string, any> = {};
			let messagingPolicyPayloadTemplate = JSON.parse(
				messagingPolicy.confPayloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
			);
			let communicationPolicyTemplate = communicationPolicy.confMessageStructure
				.replace(paramRegex, (match) => `"${match}"`)
				.replace(deviceRegex, (match) => `"${match}"`);
			let extractedPayload: any = undefined;
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(
					communicationPolicyTemplate,
					messagingPolicyPayloadTemplate,
					communicationPolicy.messageFormat || "JSON"
				);
			} else {
				extractedPayload = extractDataFromObjectTemplate(
					JSON.parse(communicationPolicyTemplate),
					messagingPolicyPayloadTemplate,
					deviceRegex,
					extractData
				);
			}
			let confMessage = JSON.stringify(extractedPayload["payload"][1])
				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));

			payloadMessage = fillPayloadTemplateValues(confMessage, data, {}, { isSecureMessage: device.Item.isSecure }).result;

			if (communicationPolicy.messageFormat === "JSON" || communicationPolicy.messageFormat === "ARRAY") {
				messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = JSON.parse(payloadMessage);
			}

			Object.keys(extractedCommunicationPolicyData).forEach((i) => {
				communicationPolicyData[i] = extractedCommunicationPolicyData[i][1];
			});

			payloadMessage = fillPayloadTemplateValues(
				JSON.stringify(messagingPolicyPayloadTemplate)
					.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
					.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1)),
				communicationPolicyData,
				{},
				{ isSecureMessage: device.Item.isSecure }
			).result;
		} else {
			//! Should process the @ variables.
			payloadMessage = messagingPolicy.confPayloadFormat;
		}

		if (device.ConnectionPolicy!.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy!.connectionString]) {
			global.wssDict[device.ConnectionPolicy!.connectionString].clients.forEach((ws: any) => {
				if (ws.deviceName === device.ConnectionPolicy!.connectionString) {
					//! This should work with present logic later change it depending on new websocket logic.
					serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
					if (device?.ConnectionPolicy?.connectionString)
						getDeviceLogger(device.ConnectionPolicy.connectionString).info(`Message sent from server to ${device.id}: ${payloadMessage}`);
					ws.send(payloadMessage); //! Change this to the websocket function being used in the handleWebsocket later.
				}
			});
		}
		if (messagingPolicy.retain) {
			confTransaction = await createTransaction(
				action.id,
				fillPayloadTemplateValues(messagingPolicy.topic, data).result,
				payloadMessage ? JSON.parse(payloadMessage) : {},
				messagingPolicy.id,
				components.filter((e) => e).map((e) => e!.id),
				device.id,
				messagingPolicy.QOS || 1,
				session,
				globalSession,
				true
			);
		}
	} else if (communicationPolicy.defaultConfMessage) {
		// Default message if no payload is there to send.
		payloadMessage = fillPayloadTemplateValues(
			communicationPolicy.defaultConfMessage,
			data,
			{},
			{ isSecureMessage: device.Item.isSecure }
		).result;

		if (device.ConnectionPolicy!.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy!.connectionString]) {
			global.wssDict[device.ConnectionPolicy!.connectionString].clients.forEach((ws: any) => {
				if (ws.deviceName === device.ConnectionPolicy!.connectionString) {
					//! This should work with present logic later change it depending on new websocket logic.
					serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
					if (device?.ConnectionPolicy?.connectionString)
						getDeviceLogger(device.ConnectionPolicy.connectionString).info(`Message sent from server to ${device.id}: ${payloadMessage}`);
					ws.send(payloadMessage);
				}
			});
		}
		if (messagingPolicy.retain) {
			confTransaction = await createTransaction(
				action.id,
				fillPayloadTemplateValues(messagingPolicy.topic, data).result,
				payloadMessage ? JSON.parse(payloadMessage) : {},
				messagingPolicy.id,
				components.filter((e) => e).map((e) => e!.id),
				device.id,
				messagingPolicy.QOS || 1,
				session,
				globalSession,
				true
			);
		}
	}
	return confTransaction;
}

function fetchFromTemplate(format: string, data: Record<string, any>, regex: RegExp) {
	let searchedData = null;
	format = format.replace(regex, (matched: string) => {
		let requestedValue: any = undefined;
		matched
			.trim()
			.slice(2, -1)
			.split(".")
			.forEach((e: string, i: number) => {
				if (i === 0) {
					requestedValue = data[e];
				} else {
					requestedValue = requestedValue[e];
				}
				if (!requestedValue && requestedValue !== 0) {
					requestedValue = "null";
					return false;
				}
			});
		searchedData = requestedValue;
		if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
		return requestedValue;
	});
	return { searchedData, format };
}

function convertMessage(msg: string, messageFormat: string) {
	if (messageFormat === "JSON") {
		return JSON.parse(msg);
	} else if (messageFormat === "ARRAY") {
		return JSON.parse(msg);
	} else {
		throw new Error("Invalid Message Structure! Change message structure of this device's Communication Policy.");
	}
}

export function processSpreadOfPayload(messageStructure: string, message: Record<string, any>, messageFormat = "JSON") {
	try {
		// Search for the pattern in the input string
		const subString = '..."@{payload}"';
		const match = messageStructure.split(subString);
		let structureOpen: string;
		let structureClose: string;
		let result: Record<string, any>;
		let extractedData: Record<string, any> = {};
		if (messageFormat === "JSON") {
			structureOpen = "{";
			structureClose = "}";
		} else if (messageFormat === "ARRAY") {
			structureOpen = "[";
			structureClose = "]";
		} else {
			throw Error("");
		}
		// Left nearest substring
		let firstHalf: string | Record<string, string> | string[] = match[0].trim();
		// Right nearest substring
		let lastHalf: string | Record<string, string> | string[] = match[1].trim();
		let index: number = messageStructure.indexOf(subString);

		if (index === 1) {
			lastHalf = structureOpen + lastHalf.slice(1);
			firstHalf = "";
		} else if (index === messageStructure.length - subString.length - 1) {
			firstHalf = firstHalf.slice(0, -1) + structureClose;
			lastHalf = "";
		} else {
			firstHalf = firstHalf.slice(0, -1) + structureClose;
			lastHalf = structureOpen + lastHalf.slice(1);
		}

		let key: string[] | null;
		if (messageFormat === "JSON") {
			result = {};
			firstHalf = (firstHalf ? JSON.parse(firstHalf) : {}) as Record<string, string>;
			lastHalf = (lastHalf ? JSON.parse(lastHalf) : {}) as Record<string, string>;
			for (let i in message) {
				key = null;
				if (firstHalf[i]) {
					if (typeof firstHalf[i] === "string") {
						key = firstHalf[i].match(/\@\{([^}]+)\}/g);
						if (key && key[0]) {
							extractedData[key[0].slice(2, -1)] = [i, message[i]];
						}
					}
				} else if (lastHalf[i]) {
					if (typeof lastHalf[i] === "string") {
						key = lastHalf[i].match(/\@\{([^}]+)\}/g);
						if (key && key[0]) {
							extractedData[key[0].slice(2, -1)] = [i, message[i]];
						}
					}
				} else {
					result[i] = message[i];
				}
			}
		} else if (messageFormat === "ARRAY") {
			result = [];
			firstHalf = (firstHalf ? JSON.parse(firstHalf) : []) as string[];
			lastHalf = (lastHalf ? JSON.parse(lastHalf) : []) as string[];
			for (let i = 0; i < firstHalf.length; ++i) {
				if (typeof firstHalf[i] === "string") {
					key = firstHalf[i].match(/\@\{([^}]+)\}/g);
					if (key && key[0]) {
						extractedData[key[0].slice(2, -1)] = [i, message[i]];
					}
				}
			}
			for (let i = firstHalf.length; i < message.length - lastHalf.length; ++i) {
				result.push(message[i]);
			}
			for (let i = message.length - lastHalf.length; i < message.length; ++i) {
				if (typeof lastHalf[i] === "string") {
					key = lastHalf[i - message.length + lastHalf.length].match(/\@\{([^}]+)\}/g);
					if (key && key[0]) {
						extractedData[key[0].slice(2, -1)] = [i, message[i]];
					}
				}
			}
		} else {
			throw Error();
		}

		extractedData["payload"] = ["payload", result];

		return extractedData;
	} catch (err) {
		throw new Error("Error occured while processing ...${payload}. Check your communication policy payload implementation.");
	}
}
