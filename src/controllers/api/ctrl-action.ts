import * as ocppController from "../../controllers/ocpp/messageHandler";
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
 * Checks whether the payload format matches its respective Device's messaging policy parameters.
 *
 * @function
 * @name isValidMessage
 * @param {Device} device - The device object.
 * @param { topicName: string; payload: Record<string, any> } message - message - The message to be validated, including the topic name and payload.
 * @returns {Promise<{ messagingPolicy: (MessagingPolicy & {Parameters?: Parameter[]}); payload: Record<string, any>; parameters: Parameter[] }>} - A promise that resolves to an object containing messaging policy, payload, and parameters if the message is valid.
 *
 * @throws {Error} Throws an error with a descriptive message in case of validation failure.
 *   The error message indicates the invalid parameter, expected rules, and received value.
 *   Example: `Error: Invalid Parameter Value sent! Parameter Name: paramName. Expected parameter rules: Parameter Type: STRING. Parameter Value: "receivedValue".`
 *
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
							typeof message.payload[parameter.name] === "number" &&
							message.payload[parameter.name] % 1 !== 0) ||
						(parameter.type === "INTEGER" &&
							typeof message.payload[parameter.name] !== "number" &&
							message.payload[parameter.name] % 1 === 0) ||
						(parameter.type === "JSON" && typeof message.payload[parameter.name] !== "object") ||
						(parameter.type === "ENUM" && (parameter.value as any[]).includes(message.payload[parameter.name])) ||
						(parameter.type === "FLOAT_RANGE" &&
							typeof message.payload[parameter.name] === "number" &&
							message.payload[parameter.name] % 1 !== 0 &&
							(parameter.value as Record<string, number>).minimumValue <= message.payload[parameter.name] &&
							(parameter.value as Record<string, number>).maximumValue >= message.payload[parameter.name]) ||
						(parameter.type === "INTEGER_RANGE" &&
							typeof message.payload[parameter.name] === "number" &&
							message.payload[parameter.name] % 1 === 0 &&
							(parameter.value as Record<string, number>).minimumValue <= message.payload[parameter.name] &&
							(parameter.value as Record<string, number>).maximumValue >= message.payload[parameter.name]) ||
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
							...data.metadata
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
								publishedMessage = await handleOCPPAction(device, e, action);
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

const handleOCPPAction = async (
	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
	actionSpec: ActionSpec,
	action: Action
) => {
	if (actionSpec.topicName) {
		const ocppAction: string | undefined = SERVER_INIT_ACTIONS.find((e: string) => {
			return actionSpec.topicName.toUpperCase() === e.toUpperCase();
		});
		if (ocppAction && device) {
			let sessionAction: Action;
			let componentIdFilter = {};
			if (actionSpec.componentId) {
				componentIdFilter = { has: actionSpec.componentId };
			} else if (device.Components && device.Components.length > 0) {
				componentIdFilter = { hasSome: device.Components?.map((e) => e.id) };
			}
			if (ocppAction === "RemoteStopTransaction") {
				sessionAction = await srvcActionReadFirstorThrow({
					where: {
						actionType: "SESSION",
						componentIds: componentIdFilter,
						createdAt: new Date(actionSpec.payload.transactionId),
					},
				});
			}
			const message: [number, string | null, string, Record<string, any>] = [2, null, ocppAction, actionSpec.payload];
			const ocppClients = getWebsocketClients();
			const publishedMessage = await new Promise((resolve, reject) => {
				if (sessionAction) ocppController.messageHandler(device, message, ocppClients, null, { resolve, reject }, sessionAction);
				else {
					ocppController.messageHandler(device, message, ocppClients, null, { resolve, reject }, action);
				}
			});
			return { publishedMessage, actionSpec };
		} else {
			throw new Error(ocppAction ? "OCPP Action sent is invalid" : "Device sent is invalid!");
		}
	} else {
		throw new Error('Payload does not include an "action" parameter. Please include an action parameter in your request.');
	}
};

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

let fillTemplateValues = (inputString: string, allowedDocs: Record<string, any>, data: Record<string, any>) => {
	// Example usage:
	function replacer(match: string, p1: string) {
		let requestedValue;
		let values = p1.split(".");
		if (!allowedDocs[values[0]] || !allowedDocs[values[0]].includes(values[1])) {
			throw new Error(`Unauthorized parameter sent: ${values[1]}! Change the payload structure!`);
		}
		requestedValue = data[values[0]];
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
		if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
		return requestedValue;
	}

	// Repeat the process until there are no matches left
	let result = inputString;
	let previousResult;

	do {
		previousResult = result;
		result = result.replace(/\$\{([^}]+)\}/g, replacer);
	} while (result !== previousResult);

	do {
		previousResult = result;
		result = result.replace(/\@\{([^}]+)\}/g, replacer);
	} while (result !== previousResult);
	return result;
};

// // ExtractFromTemplate
function extractDataFromObjectTemplate(obj1: Record<string, any>, obj2: Record<string, any>, regex: RegExp, customLogic: Function) {
	const result = {};
	const stack: any = [{ obj1, obj2, currentKey: null }];
	const visited = new Set();

	while (stack.length > 0) {
		const { obj1, obj2, currentKey } = stack.pop();

		if (typeof obj1 !== "object" || obj1 === null) {
			// Run custom logic for values matching the regex
			if (regex && regex.test(obj1)) {
				customLogic(obj1, obj2, currentKey,result);
			}
		} else if (!visited.has(obj1)) {
			// Mark the object as visited
			visited.add(obj1);

			const keys1 = Object.keys(obj1);

			for (const key of keys1) {
				const childObj1 = obj1[key];
				const childObj2 = obj2[key];

				// Run custom logic for values matching the regex
				if (regex && regex.test(childObj1)) {
					customLogic(childObj1, childObj2, result);
				}

				stack.push({ obj1: childObj1, obj2: childObj2, currentKey: key });
			}
		}
	}

	return result;
}

function getValuesWithTemplate(
	template: string,
	object: Record<string, any>,
	regex: RegExp,
	allowedDocs: Record<string, string[]>,
	data: Record<string, any>
) {
	let newTemplateObject = JSON.parse(template.replace(regex, (match, group) => `"${match}"`));

	let extractData = (valueInTemplate: any, valueInObject: any, currentKey: any, obj: any) => {
		obj[currentKey] = valueInObject;
	};

	// function convertAndAssign(obj, target, allowedDocs) {
	// 	for (var key in obj) {
	// 		var keys = key.split(".");
	// 		var current = target;

	// 		for (var i = 0; i < keys.length - 1; i++) {
	// 			if (!current[keys[i]]) {
	// 				current[keys[i]] = {};
	// 			}
	// 			current = current[keys[i]];
	// 		}

	// 		current[keys[keys.length - 1]] = obj[key];
	// 	}
	// }

	let extractedData = extractDataFromObjectTemplate(newTemplateObject, object, regex, extractData);

	
	
	// let keys = Object.keys(extractedData);
	// for (let key of keys) {
	// 	let values = key.split(".");
	// }

	let modData = { ...data };

	return extractedData;
}

// const object1 = {
//     a: 'value1',
//     b: {
//         c: '${dynamicValue}',
//         d: {
//             e: 'value2'
//         }
//     }
// };

// const object2 = {
//     a: 'value1',
//     b: {
//         c: 'customLogicShouldRunHere',
//         d: {
//             e: 'value2'
//         }
//     }
// };

// const regex = /\$\{([^}]+)\}/g;

// function customLogic(value1, value2, result) {
//     result[value1] = value2
//     console.log(`Custom logic executed for values: ${value1} and ${value2}`);
//     // Add your custom logic here
// }
// const result = {}
// deepCompareWithRegex(object1, object2, regex, customLogic, result);9	ww2rcr
// console.log(result);  // This will log true and execute custom logic

const handleHTTPAction = async (
	device: Device & { Components?: Component[], ConnectionPolicy?: ConnectionPolicy | null, CommunicationPolicy?: CommunicationPolicy & {Messages: MessagingPolicy[]} },
	actionSpec: ActionSpec,
	action: Action
) => {
	const isPayloadValid: PayloadValidation = await isValidMessage(device, {
		topic: actionSpec.topicTemplate,
		payload: actionSpec.payload,
	});

	if (isPayloadValid.status && isPayloadValid.messagingPolicy.payloadFormat && isPayloadValid.messagingPolicy.confPayloadFormat) {
		const data = {
			device: device,
			action: action,
			actionSpec: actionSpec,
			deviceId: device.id,
			componentIds: device.Components?.map(e => e.id),
			topics: device.CommunicationPolicy?.Messages.map(e => e.topic),
		};

		const allowedDocs = {
			device: ["id", "deviceName", "metadata"],
			action: ["id", "actionType", "status"],
			actionSpec: ["topic"],
		};

		let body = fillTemplateValues(isPayloadValid.messagingPolicy.payloadFormat, allowedDocs, data);

		let response = await axios["post"](actionSpec.topicName, JSON.parse(body));
		
		// let value = getValuesWithTemplate(isPayloadValid.messagingPolicy.confPayloadFormats, response.data, /\$\{([^}]+)\}/g, allowedDocs, data);
		// console.log();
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
