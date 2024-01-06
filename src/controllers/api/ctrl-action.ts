// import * as ocppController from "../../controllers/ocpp/messageHandler";

import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";

import {
	$Enums,
	Action,
	CommunicationPolicy,
	Component,
	ConnectionPolicy,
	Device,
	MessagingPolicy,
	Parameter,
	Prisma,
	Transaction,
} from "../../data/prisma/generated/mongoClient";
import { NextFunction, Request, Response, response } from "express";
import { findWebsocketClient, getWebsocketClients, sendWEBSOCKETMessage } from "../websockets";
import { listThingGroups, listThingsInThingGroup } from "../mqtt/ctr-iot-thing";
import {
	srvcActionCreate,
	srvcActionReadFirstorThrow,
	srvcActionUpdate,
	srvcCommunicationPolicyReadById,
	srvcDeviceReadMany,
	srvcDeviceReadManyById,
	srvcDeviceUpdate,
	srvcMessagingPolicyReadFirst,
	srvcTransactionCreate,
} from "../../data/services";

import { Account } from "../../data/prisma/generated/postgresClient";
import { SERVER_INIT_ACTIONS } from "../../controllers/ocpp/ocpp";
import axios from "axios";
import { error } from "console";
import { handleCacheData } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

type CreateActionRequest = {
	action: {
		topic: string;
		payload: Record<string, any>;
		componentId?: string;
		options?: {
			qos?: number;
			retain?: boolean;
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
	actionType?: $Enums.ActionType;
	metadata?: Record<string, any>;
};

type ActionSpec = {
	id: number;
	topic: string;
	topicTemplate: string;
	protocol: string;
	topicType: string;
	topicId: string;
	topicName: string;
	payload: Record<string, any>;
	componentId?: string;
	deviceIds: string[];
	action?: string;
	actionType?: $Enums.ActionType;
	options?: {
		qos?: number;
		retain?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	};
};

type PayloadValidation = {
	messagingPolicy: MessagingPolicy & { Parameters?: Parameter[] };
	payload: Record<string, any>;
	parameters: Parameter[];
	status: boolean;
};

/**
 * Checks whether the payload format matches the messaging policy parameters of the respective Device.
 *
 * @function
 * @name isValidMessage
 *
 * @param {Object} device - The device object with details about its configuration and status.
 * @param {Object} message - The message to be validated, including the topic name and payload.
 *
 * @returns {Promise<{
 *   messagingPolicy: {
 *     id: string;
 *     parameterIds: string[];
 *     topic: string;
 *     QOS: number | null;
 *     retain: boolean | null;
 *     messageExpiry: number | null;
 *     correlationData: string | null;
 *     payloadFormat: string | null;
 *     confPayloadFormat: string | null;
 *     frequency: number | null;
 *     accessToken: string | null;
 *     isLoggedMessage: boolean;
 *     messageType: 'ON_OFF' | 'SET_ADJUST' | ... | 'SESSION';
 *     commandType: "SUBSCRIBE" | "PUBLISH" | "POST" | "GET";
 *     policyType: "BOOT" | "SYNC" | "QUERY" | "EXECUTE";
 *     communicationPolicyId: string;
 *     createdAt: Date;
 *     updatedAt: Date;
 *   }[];
 *   payload: Record<string, any>;
 *   parameters: {
 *     id: string;
 *     name: string;
 *     value: string | number | boolean | JsonObject | JsonArray | null;
 *     type: 'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN' | 'ARRAY' | 'INTEGER_RANGE' | 'FLOAT_RANGE' | 'ENUM' | 'JSON';
 *     pinCount: number | null;
 *     pinType: "DIGITAL" | "ANALOG" | null;
 *     vendorId: string;
 *     itemTypeIds: string[];
 *     messagingPolicyIds: string[];
 *     createdAt: Date;
 *     updatedAt: Date;
 *   }[];
 * }>} - A promise that resolves to an object containing messaging policy, payload, and parameters if the message is valid.
 *
 * @throws {Error} Throws an error with a descriptive message in case of validation failure.
 *   The error message indicates the invalid parameter, expected rules, and received value.
 *   Example: `Error: Invalid Parameter Value sent! Parameter Name: paramName. Expected parameter rules: Parameter Type: STRING. Parameter Value: "receivedValue".`
 *
 * @param {Object} device - The device object.
 * @param {string} device.id - Unique identifier for the device.
 * @param {string} device.deviceName - Name of the device.
 * @param {string} device.itemId - Unique identifier for the associated item.
 * @param {string} device.projectId - Unique identifier for the project to which the device belongs.
 * @param {"ACTIVE" | "INACTIVE" | ... | "SESSION"} device.deviceStatus - Current status of the device.
 * @param {string | number | boolean | JsonObject | JsonArray | null} device.metadata - Metadata associated with the device.
 * @param {string | number | boolean | JsonObject | JsonArray | null} device.deviceState - Current state of the device.
 * @param {string} device.serialNumber - Serial number of the device.
 * @param {string | null} device.locationId - Unique identifier for the location of the device (null if not applicable).
 * @param {boolean} device.isDeleted - Indicates whether the device is deleted.
 * @param {Date} device.createdAt - Date when the device was created.
 * @param {Date} device.updatedAt - Date when the device was last updated.
 *
 * @param {Object} message - The message to be validated.
 * @param {string} message.topicName - The name of the topic.
 * @param {Record<string, any>} message.payload - Payload associated with the message.
 */

export async function isValidMessage(
	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
	message: { topic: string; payload: Record<string, any> }
): Promise<PayloadValidation> {
	try {
		const messagingPolicy: any = await srvcMessagingPolicyReadFirst({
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
			const parameterNames: string[] = Object.keys(message.payload);
			for (const parameter of parameters || []) {
				if (
					parameterNames.includes(parameter.name) &&
					!(
						(parameter.type === "STRING" && typeof message.payload[parameter.name] === "string") ||
						(parameter.type === "BOOLEAN" && typeof message.payload[parameter.name] === "boolean") ||
						(parameter.type === "FLOAT" &&
							typeof message.payload[parameter.name] === "number") ||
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
					throw new Error(
						`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${
							parameter.type
						}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`
					);
				}
			}
			return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters, status: true };
		} else {
			throw new Error(
				`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
			);
		}
	} catch (err) {
		serverLogger.error(`Error occured When Validating Payload, check your Request. Error: ${err}`);
		throw err;
	}
}

/**
 * Retrieves context data for performing an action based on the provided request.
 *
 * @async
 * @function
 * @name retrieveActionContextData
 * @param {Request} req - The request object containing information about the devices, components, or group topic.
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
		let components: (Component & { Device?: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null } })[] = [],
			devices: (Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null })[] = [],
			connectionPolicies: (ConnectionPolicy | null | undefined)[] = [];
		const actionContext = data.action.map((e, i) => {
			const id = i;
			const payload = e.payload;
			const options = e.options;
			const componentId = e.componentId;
			const actionType = data.actionType;
			const deviceIds: string[] = [];
			let splitTopic = e.topic.split("/");
			splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
			const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
			const topicTemplate = topicType === "device" ? e.topic.replace(topicId, "@{deviceId}") : e.topic.replace(topicId, "@{groupId}");
			return {
				id,
				topicTemplate,
				topic: e.topic,
				protocol,
				topicType,
				topicId,
				topicName,
				payload,
				componentId,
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
		devices = await srvcDeviceReadMany({
			where: {
				id: {
					in: deviceIds,
				},
			},
			include: {
				Components: true,
				ConnectionPolicy: true,
			},
		});
		devices.forEach((device) => {
			if (device.ConnectionPolicy) {
				connectionPolicies.push(device.ConnectionPolicy);
			}
			const actionSpecs = actionContext.filter((e) => e.topicId === device.id || e.topicType === "group");
			actionSpecs.map((e) => {
				if (device.Components && device.Components.length > 0) {
					for (const component of device.Components) {
						if (!e?.componentId) {
							components.push(component);
						}
						if (e?.componentId && component.id === e?.componentId) {
							components.push(component);
						}
					}
				}
			});
		});
		const modComponents = removeDuplicatesFromObjectArray(components, "id");
		const modConnectionPolicies = removeDuplicatesFromObjectArray(connectionPolicies, "id");
		return { components: modComponents, connectionPolicies: modConnectionPolicies, devices, actionContext };
	} catch (err) {
		serverLogger.error(`An error when Retrieving Action Context, check your request. Error: ${err}`);
		throw err;
	}
}

/**
 * Creates action and handles routing and processing according to its communication policy.
 *
 * @async
 * @function
 * @name handleActionRouting
 * @param {Request} req - The request object containing information about the devices, components, or group topic.
 * @param {Response} res - The response object to send back to the client.
 * @param {NextFunction} next - The next middleware function in the request-response cycle.
 * @returns {Promise<void>} - A promise that resolves once the action routing and processing are compconsted.
 * @throws {Error} Throws an error with a descriptive message in case of failures during action routing or processing.
 *   Example: `Error: Request Body Invalid Structure, please add Component or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: ThingGroupName is Invalid.`
 *   Example: `Error: Ocpp Action sent is invalid`
 *   Example: `Error: Device sent is invalid!`
 */
export async function handleActionRouting(data: CreateActionRequest) {
	try {
		if (data.action && data.action.length > 0 && (data.isUserGenerated || data.isAutomated)) {
			const { components, connectionPolicies, devices, actionContext } = await retrieveActionContextData(data);
			if (components && components.length > 0 && devices && devices.length > 0 && connectionPolicies && connectionPolicies.length > 0) {
				const componentIds: string[] = components.map((component: Component & { Device?: Device }) => {
					return component.id;
				});
				const action = await srvcActionCreate({
					data: {
						componentIds: componentIds,
						status: true,
						actionType: data.actionType || "COMMAND",
						isAutomated: (data.isAutomated as boolean) || false,
						isUserGenerated: (data.isUserGenerated as boolean) || false,
						accountId: data.accountId || null,
						isValid: false,
						metadata: {
							components: components,
							devices: devices,
							actionContext: actionContext,
							connectionPolicies: connectionPolicies as Prisma.JsonValue,
							...data.metadata,
						},
					},
				});
				const publishedMessages = devices.map(async (device) => {
					const CommunicationPolicy = await srvcCommunicationPolicyReadById(device.ConnectionPolicy?.communicationPolicyId || "");
					const communicationType = device?.ConnectionPolicy?.communicationType;
					const actionSpecs: ActionSpec[] | undefined = actionContext.filter((e) => e.deviceIds.includes(device.id));
					if (actionSpecs.length > 0) {
						const protocolHandler = actionSpecs.map(async (e, i) => {
							let publishedMessage;
							if (communicationType === "MQTT" && e) {
								publishedMessage = await handleMQTTAction(device, e, action);
							}
							if (communicationType === "OCPP" && e) {
								// publishedMessage = await handleOCPPAction(device, e, action);
							}
							if (communicationType === "WEBSOCKET" && e) {
								publishedMessage = await handleWEBSOCKETAction(device, e, action);
							}
							if (communicationType === "HTTP" && e) {
								publishedMessage = await handleHTTPAction(device, e, action);
							}
							return publishedMessage;
						});
						return await Promise.allSettled(protocolHandler);
					}
				});
				return await Promise.allSettled(publishedMessages);
			}
		}
	} catch (err) {
		serverLogger.error(`An error when Routing Action to Each Device, check your request.  Error: ${err}`);
		throw err;
	}
}

const handleMQTTAction = async (
	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status) {
			const modPayload = actionSpec.componentId
				? { actionId: action.id, actionType: actionSpec.actionType, componentId: actionSpec?.componentId, execution: actionSpec.payload }
				: { actionId: action.id, actionType: actionSpec.actionType, execution: actionSpec.payload };
			let componentList: string[] = [];
			if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
				componentList = [actionSpec.componentId];
			} else if (device.Components && device.Components.length > 0) {
				componentList = device?.Components?.map((e) => {
					return e.id;
				});
			}
			const desiredPayload: any = {
				state: {
					desired: {
						...modPayload,
					},
				},
			};
			const shadow: any = await shadowController.getThingShadow(device.id);
			const executionKeys = Object.keys(shadow.state.desired.execution);
			const desiredKeys = Object.keys(shadow.state.desired);
			for (const desiredKey of desiredKeys) {
				if (desiredPayload.state.desired[desiredKey] === undefined) {
					desiredPayload.state.desired[desiredKey] = null;
				}
			}
			for (const executionKey of executionKeys) {
				if (desiredPayload.state.desired.execution[executionKey] === undefined) {
					desiredPayload.state.desired.execution[executionKey] = null;
				}
			}
			desiredPayload["state"]["desired"]["shadowMismatchCount"] = 0;
			await shadowController.updateThingShadow(device.id, desiredPayload);
			const publishedMessage = await shadowController.publishMessage(actionSpec.topic, modPayload, actionSpec.options);
			const transactions = await createMQTTTransaction(
				action.id,
				actionSpec.topic,
				modPayload,
				isPayloadValid.messagingPolicy.id,
				componentList,
				actionSpec.options?.qos || 1
			);
			return { transactions, publishedMessage, actionSpec };
		} else {
			serverLogger.error("Invalid Payload, check the request body.");
		}
	} catch (err) {
		throw err;
	}
};

/**
 * Creates MQTT transactions for the specified action and components.
 *
 * @async
 * @function
 * @name createMQTTTransaction
 * @param {string} actionId - The ID of the action for which transactions are created. (required)
 * @param {string} topic - The MQTT topic for the transactions. (required)
 * @param {Object} payload - The payload for the transactions, including componentId (optional) and execution data. (required)
 * @param {Record<string, any>} payload.execution - The execution data for the transaction. (required)
 * @param {string} messagingPolicyId - The ID of the messaging policy associated with the transactions. (required)
 * @param {Component[]} componentIds - An array of components for which transactions are created. (required)
 * @param {number} [qos] - The Quality of Service (QoS) level for the transactions. (optional)
 * @returns {Promise<any>} - A promise that returns the modified payload which contains actionId, actionType and payload with componentId and execution command.
 * @throws {Error} Throws an error if there's an issue creating transactions.
 *   Example: `Error creating MQTT transactions for action '${actionId}'`
 */
const createMQTTTransaction = async (
	actionId: string,
	topic: string,
	payload: { execution: Record<string, any> },
	messagingPolicyId: string,
	componentIds: string[],
	qos?: number | undefined
): Promise<any> => {
	try {
		const transactions: string[] = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						topic: topic,
						payload: payload.execution,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
					},
				});
				return transaction.id;
			})
		);
		const action = await srvcActionUpdate({
			where: {
				id: actionId,
			},
			data: {
				transactionIds: {
					push: transactions,
				},
				isValid: true,
			},
		});
		return { transactions, action };
	} catch (err) {
		throw err;
	}
};

const createWEBSOCKETTransaction = async (
	actionId: string,
	topic: string,
	payload: Record<string, any>,
	messagingPolicyId: string,
	componentIds: string[],
	qos?: number | undefined
): Promise<any> => {
	try {
		const transactions: string[] = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
					},
				});
				return transaction.id;
			})
		);
		const action = await srvcActionUpdate({
			where: {
				id: actionId,
			},
			data: {
				transactionIds: {
					push: transactions,
				},
				isValid: true,
			},
		});
		return { transactions, action };
	} catch (err) {
		throw err;
	}
};

// const handleOCPPAction = async (
// 	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
// 	actionSpec: ActionSpec,
// 	action: Action
// ) => {
// 	if (actionSpec.topicName) {
// 		const ocppAction: string | undefined = SERVER_INIT_ACTIONS.find((e: string) => {
// 			return actionSpec.topicName.toUpperCase() === e.toUpperCase();
// 		});
// 		if (ocppAction && device) {
// 			let sessionAction: Action;
// 			let componentIdFilter = {};
// 			if (actionSpec.componentId) {
// 				componentIdFilter = { has: actionSpec.componentId };
// 			} else if (device.Components && device.Components.length > 0) {
// 				componentIdFilter = { hasSome: device.Components?.map((e) => e.id) };
// 			}
// 			if (ocppAction === "RemoteStopTransaction") {
// 				sessionAction = await srvcActionReadFirstorThrow({
// 					where: {
// 						actionType: "SESSION",
// 						componentIds: componentIdFilter,
// 						createdAt: new Date(actionSpec.payload.transactionId),
// 					},
// 				});
// 			}
// 			const message: [number, string | null, string, Record<string, any>] = [2, null, ocppAction, actionSpec.payload];
// 			const ocppClients = getWebsocketClients();
// 			const publishedMessage = await new Promise((resolve, reject) => {
// 				if (sessionAction) ocppController.messageHandler(device, message, ocppClients, null, { resolve, reject }, sessionAction);
// 				else {
// 					ocppController.messageHandler(device, message, ocppClients, null, { resolve, reject }, action);
// 				}
// 			});
// 			return { publishedMessage, actionSpec };
// 		} else {
// 			throw new Error(ocppAction ? "OCPP Action sent is invalid" : "Device sent is invalid!");
// 		}
// 	} else {
// 		throw new Error('Payload does not include an "action" parameter. Please include an action parameter in your request.');
// 	}
// };

const handleWEBSOCKETAction = async (
	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status) {
			let componentList: string[] = [];
			if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
				componentList = [actionSpec.componentId];
			} else if (device.Components && device.Components.length > 0) {
				componentList = device?.Components?.map((e) => {
					return e.id;
				});
			}
			const transactions = await createWEBSOCKETTransaction(
				action.id,
				actionSpec.topic,
				actionSpec.payload,
				isPayloadValid.messagingPolicy.id,
				componentList,
				actionSpec.options?.qos || 1
			);
			const wsClient = findWebsocketClient(device);
			const publishedMessage = await sendWEBSOCKETMessage(wsClient, actionSpec.payload, device);
			return { transactions, publishedMessage, actionSpec };
		} else {
			serverLogger.error("Invalid Payload, check the request body.");
		}
	} catch (err) {
		throw err;
	}
};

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
 */
let fillPayloadTemplateValues = (inputString: string, source: Record<string, any>, regex: RegExp): string => {
	/**
	 * The custom function for replacing values in a string data. This is created to be used with string replace function.
	 *
	 * @async
	 * @function
	 * @name handleHTTPAction
	 * @param {string} match - The matched string.
	 * @param {string} p1 - The first matched group.
	 * @returns {string} - The string to replace the matched string.
	 * @throws {Error}
	 *
	 */
	function replacer(match: string, p1: string): string {
		let requestedValue;
		let values = p1.split(".");
		requestedValue = source[values[0]];
		if (!requestedValue) {
			throw new Error(
				`Unavailable parameter sent: "${p1}". Either change requested detail in the template or make sure the requested detail is present in the data!`
			);
		}
		values.shift();
		for (let i of values) {
			if (requestedValue[i]) {
				requestedValue = requestedValue[i];
			} else {
				throw new Error(
					`Unavailable parameter sent: "${p1}". Either change requested detail in the template or make sure the requested detail is present in the data!`
				);
			}
		}
		if (typeof requestedValue === "object") requestedValue = JSON.stringify(requestedValue);
		else if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
		return requestedValue;
	}

	// Repeat the process until there are no matches left
	let result = inputString;
	let previousResult;

	do {
		previousResult = result;
		result = result.replace(regex, replacer);
	} while (result !== previousResult);

	return result;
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
 * @returns {Record<string, any>} - The result object, modified according to the execution of the extractor function. Returns an empty object if no match is found.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
function extractDataFromObjectTemplate(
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

const isParamValid = (parameter: Parameter, value: any) => {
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
 * Asynchronously handles an HTTP action for a given device based on specified action specifications.
 *
 * @async
 * @function
 * @name handleHTTPAction
 *
 * @param {Object} device - The database Device object containing details about the device, including connected Components, ConnectionPolicy, CommunicationPolicy, and messaging policies.
 * @param {Object} actionSpec - The database ActionSpec object defining the specifications for the HTTP action.
 * @param {Object} action - The database Action object representing details of the action to be performed.
 *
 * @returns {Promise<Record<string, any> | boolean>} - Returns the response received after the HTTP action is performed.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 *
 * @param {Object} device - Database representation of a device:
 * @param {string} device.id - Unique identifier for the device.
 * @param {string} device.deviceName - Name of the device.
 * @param {string} device.itemId - Unique identifier for the associated item.
 * @param {string} device.projectId - Unique identifier for the project to which the device belongs.
 * @param {"ACTIVE" | "INACTIVE" | ... | "SESSION"} device.deviceStatus - Current status of the device.
 * @param {string | number | boolean | JsonObject | JsonArray | null} device.metadata - Metadata associated with the device.
 * @param {string | number | boolean | JsonObject | JsonArray | null} device.deviceState - Current state of the device.
 * @param {string} device.serialNumber - Serial number of the device.
 * @param {string | null} device.locationId - Unique identifier for the location of the device (null if not applicable).
 * @param {boolean} device.isDeleted - Indicates whether the device is deleted.
 * @param {Date} device.createdAt - Date when the device was created.
 * @param {Date} device.updatedAt - Date when the device was last updated.
 * @param {Object[]} device.Components - Array of connected components with their details.
 * @param {Object | null} device.ConnectionPolicy - Connection policy details (null if not applicable).
 * @param {Object} device.CommunicationPolicy - Communication policy details.
 *
 * @param {Object} actionSpec - Database representation of an action specification:
 * @param {number} actionSpec.id - Unique identifier for the action specification.
 * @param {string} actionSpec.topic - Topic associated with the action.
 * @param {string} actionSpec.topicTemplate - Template for the action topic.
 * @param {string} actionSpec.protocol - Protocol used for communication.
 * @param {string} actionSpec.topicType - Type of the topic.
 * @param {string} actionSpec.topicId - Unique identifier for the topic.
 * @param {string} actionSpec.topicName - Name of the topic.
 * @param {Record<string, any>} actionSpec.payload - Payload associated with the action.
 * @param {string | null} actionSpec.componentId - Unique identifier for the associated component (null if not applicable).
 * @param {string[]} actionSpec.deviceIds - Array of unique identifiers for devices associated with the action.
 * @param {string | null} actionSpec.action - Type of action to be performed (null if not applicable).
 * @param {"CONTROL" | "GETDATA" | ... | "SESSION"} actionSpec.actionType - Type of action to be performed.
 * @param {Object} actionSpec.options - Additional options for the action.
 *
 * @param {Object} action - Database representation of an action:
 * @param {string} action.id - Unique identifier for the action.
 * @param {"CONTROL" | "GETDATA" | ... | "SESSION"} action.actionType - Type of action.
 * @param {string | null} action.accountId - Unique identifier for the associated account (null if not applicable).
 * @param {string[]} action.transactionIds - Array of unique identifiers for transactions associated with the action.
 * @param {string[]} action.confTransactionIds - Array of unique identifiers for confirmed transactions associated with the action.
 * @param {boolean | null} action.status - Status of the action (null if not applicable).
 * @param {boolean | null} action.isUserGenerated - Indicates whether the action is user-generated (null if not applicable).
 * @param {boolean | null} action.isAutomated - Indicates whether the action is automated (null if not applicable).
 * @param {boolean | null} action.isValid - Indicates whether the action is valid (null if not applicable).
 * @param {string | number | boolean | JsonObject | JsonArray | null} action.metadata - Metadata associated with the action.
 * @param {string[]} action.componentIds - Array of unique identifiers for components associated with the action.
 * @param {Date} action.createdAt - Date when the action was created.
 * @param {Date} action.updatedAt - Date when the action was last updated.
 */

const handleHTTPAction = async (
	device: Device & {
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
	},
	actionSpec: ActionSpec,
	action: Action
): Promise<Record<string, any> | boolean> => {
	const isPayloadValid: PayloadValidation = await isValidMessage(device, {
		// Validate the payload to be sent!
		topic: actionSpec.topicTemplate,
		payload: actionSpec.payload,
	});

	if (isPayloadValid.status && isPayloadValid.messagingPolicy.payloadFormat && isPayloadValid.messagingPolicy.confPayloadFormat) {
		const data = {
			// Data to be used for replacing values in the payload template
			device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
			action: { id: action.id, actionType: action.actionType, status: action.status },
			actionSpec: { topic: actionSpec.topic },
			deviceId: device.id,
			componentIds: device.Components?.map((e) => e.id),
			topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
			state: device.deviceState,
		};

		// Preparing to send http request
		let body = fillPayloadTemplateValues(isPayloadValid.messagingPolicy.payloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
		body = fillPayloadTemplateValues(body, actionSpec.payload, /\$\{([^}]+)\}/g);

		let response: Record<string, any>;
		// Sending HTTP request
		if (isPayloadValid.messagingPolicy.commandType === "POST") {
			response = await axios["post"](actionSpec.topicName, JSON.parse(body));
		} else {
			response = await axios["get"](actionSpec.topicName);
		}

		//Processing the response
		let regex = /\$\{([^}]+)\}/g;
		let newTemplateObject = JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`));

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
		let extractData = (valueInTemplate: string, valueInObject: any, currentKey: any, regex: RegExp, result: Record<string, any>): void => {
			result[valueInTemplate.replace(regex, "$1")] = [currentKey, valueInObject];
		};
		let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, extractData);

		if (Object.keys(extractedData).length) {
			if (!device.deviceState) {
				device.deviceState = {};
			}
			isPayloadValid.parameters.forEach((parameter) => {
				if (device.deviceState && extractedData[parameter.name] && isParamValid(parameter, extractedData[parameter.name][1])) {
					(device.deviceState as Record<string, any>)[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
				}
			});

			await srvcDeviceUpdate({
				where: {
					id: device.id,
				},
				data: {
					deviceState: {
						...(device.deviceState as Record<string, any>),
					},
				},
			});
		}
		return response.data;
	}
	return false;
};

export async function handleMultipleActionRouting(actions: CreateActionRequest[]) {
	const resp = await Promise.allSettled(
		actions.map(async (e: any) => {
			const action = await handleActionRouting(e);
			return action;
		})
	);
	return resp;
}
