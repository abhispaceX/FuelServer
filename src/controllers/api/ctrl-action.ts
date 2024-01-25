import * as shadowController from "../../controllers/mqtt/ctrl-iot-shadow";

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
	MessagingPolicy,
	Parameter,
	Prisma,
	Session,
	SessionConfig,
	Transaction,
} from "../../data/prisma/generated/mongoClient";
import { findWebsocketClient, getWebsocketClients, sendWEBSOCKETMessage } from "../websockets";
import { getDeviceLogger, serverLogger } from "../../middleware/logger/serverLogger";
import {
	srvcActionCreate,
	srvcActionReadById,
	srvcActionReadFirstorThrow,
	srvcActionUpdate,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcComponentRead,
	srvcComponentReadById,
	srvcDeviceReadById,
	srvcDeviceReadByIdType,
	srvcDeviceReadManyById,
	srvcDeviceReadManyByIdType,
	srvcDeviceUpdate,
	srvcItemConfigParameterReadById,
	srvcItemConfigurationReadById,
	srvcItemReadById,
	srvcMessagingPolicyRead,
	srvcMessagingPolicyReadById,
	srvcMessagingPolicyReadFirst,
	srvcTransactionCreate,
	srvcTransactionRead,
	srvcTransactionReadById,
	srvcVendorRead,
	srvcVendorReadById,
} from "../../data/services";

import axios from "axios";
import { handleVendorOAuth } from "../event/ctrl-vendorAuth";
import { isActionAllowedByAccount } from "../../middleware/authentication/mw-auth";
import { listThingsInThingGroup } from "../mqtt/ctrl-iot-thing";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import path from "path";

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
	actionType?: $Enums.MessageType;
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
	actionType?: $Enums.MessageType;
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

export type PayloadValidation = {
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

const isValidParam = (parameter: Parameter, value: any) => {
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
		let components: (Component & { Device?: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null } })[] = [],
			devices: srvcDeviceReadManyByIdType = [],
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
		devices = await srvcDeviceReadManyById(deviceIds);
		devices = devices.filter((e) => e);
		devices.forEach((device) => {
			if (device!.ConnectionPolicy) {
				connectionPolicies.push(device!.ConnectionPolicy);
			}
			const actionSpecs = actionContext.filter((e) => e.topicId === device!.id || e.topicType === "group");
			actionSpecs.map((e) => {
				if (device!.Components && device!.Components.length > 0) {
					for (const component of device!.Components) {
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
 * @param {CreateActionRequest} data - The data object containing information about the action.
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
			//! Add req.auth in if condition after testing.
			const { components, connectionPolicies, devices, actionContext } = await retrieveActionContextData(data);
			// let isAllowed = await isActionAllowedByAccount(
			// 	devices,
			// 	req.auth
			// );
			// if (!isAllowed)
			// 	throw new Error(
			// 		"Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices."
			// 	);
			if (components && components.length > 0 && devices && devices.length > 0 && connectionPolicies && connectionPolicies.length > 0) {
				const componentIds: string[] = components.map((component: Component & { Device?: Device }) => {
					return component.id;
				});
				const action = await srvcActionCreate({
					data: {
						componentIds: componentIds,
						status: true,
						actionType: data.actionType || "CONTROL",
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
				const publishResponses = devices.map(async (device) => {
					if (device) {
						const CommunicationPolicy = await srvcCommunicationPolicyReadById(device!.ConnectionPolicy?.communicationPolicyId || "");
						const communicationType = device?.ConnectionPolicy?.communicationType;
						const actionSpecs: ActionSpec[] | undefined = actionContext.filter((e) => e.deviceIds.includes(device!.id));
						if (actionSpecs.length > 0) {
							const protocolHandler = actionSpecs.map(async (e, i) => {
								let publishResponse;
								if (communicationType === "MQTT" && e) {
									publishResponse = await handleMQTTAction(device!, e, action);
								}
								if (communicationType === "WEBSOCKET" && e) {
									publishResponse = await handleWEBSOCKETAction(device!, e, action);
								}
								if (communicationType === "HTTP" && e) {
									publishResponse = await handleHTTPAction(device!, e, action);
								}
								const updatedAction = await srvcActionUpdate({ where: { id: action.id }, data: { isValid: true } });
								if (device.ConnectionPolicy?.connectionString) {
									const deviceLogger = getDeviceLogger(device.ConnectionPolicy?.connectionString);
									deviceLogger.info("Message Sent to " + device.id + " with the following Payload: " + e.payload);
								}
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
				? { actionId: action.id, actionType: actionSpec.actionType, execution: {componentId: actionSpec?.componentId, ...actionSpec.payload} }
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
			// const shadow: any = await shadowController.getThingShadow(device.id);
			// if (shadow?.state?.desired?.execution) {
			// 	const executionKeys = Object.keys(shadow.state.desired.execution);
			// 	const desiredKeys = Object.keys(shadow.state.desired);
			// 	for (const desiredKey of desiredKeys) {
			// 		if (desiredPayload.state.desired[desiredKey] === undefined) {
			// 			desiredPayload.state.desired[desiredKey] = null;
			// 		}
			// 	}
			// 	for (const executionKey of executionKeys) {
			// 		if (desiredPayload.state.desired.execution[executionKey] === undefined) {
			// 			desiredPayload.state.desired.execution[executionKey] = null;
			// 		}
			// 	}
			// 	desiredPayload["state"]["desired"]["shadowMismatchCount"] = 0;
			// }
			await shadowController.updateThingShadow(device.id, desiredPayload);
			const publishResponse = await shadowController.publishMessage(actionSpec.topic, modPayload, actionSpec.options);
			const { transactions } = await createMQTTTransaction(
				action.id,
				actionSpec.topic,
				modPayload,
				isPayloadValid.messagingPolicy.id,
				componentList,
				device.id,
				actionSpec.options?.qos || 1
			);
			return { transactions, publishResponse: { status: true, payload: actionSpec.payload, ...publishResponse }, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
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
 * @param {Record<string, any>} payload - The execution data for the transaction. (required)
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
	deviceId: string,
	qos?: number | undefined
): Promise<any> => {
	try {
		const transactions = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
					},
				});
				return transaction;
			})
		);
		return { transactions };
	} catch (err) {
		throw err;
	}
};

const handleWEBSOCKETAction = async (
	device: Device & {
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
	},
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
			const wsClient = findWebsocketClient(device);

			const data: Record<string, any> = {
				// Data to be used for replacing values in the payload template
				device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
				action: { id: action.id, actionType: action.actionType, status: action.status },
				actionSpec: { topic: actionSpec.topic },
				actionId: action.id,
				deviceId: device.id,
				componentIds: device.Components?.map((e) => e.id),
				topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
				state: device.deviceState,
				sessionId: actionSpec.payload.sessionId || {
					ISOtimestamp: new Date().toISOString(),
					timestamp: Date.now(),
				},
				generator: {
					ISOtimestamp: new Date().toISOString(),
					timestamp: Date.now(),
				},
			};

			let session;
			let globalSession;
			let sessionConfig;
			let _messagingPolicy = isPayloadValid.messagingPolicy;

			if (_messagingPolicy && _messagingPolicy.sessionConfigId) {
				//! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
				// Create a session, create an action, get the unique sessionId from the data and store it in the session.
				let uniqueKey = null;

				sessionConfig = await mongo.sessionConfig.findFirst({
					where: {
						id: _messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
					},
				});

				// Processes the message being sent. Add the messageId to the message being sent change.
				_messagingPolicy.payloadFormat = _messagingPolicy.payloadFormat!.replace(/\@{sessionId(?:\.\w+)*}/g, (matched: string) => {
					let requestedValue;
					let p1 = matched.trim().slice(2, -1);
					let values = p1.split(".");
					let firstValue = values[0];
					requestedValue = data[values[0]];
					if (!requestedValue) {
						return "null";
					}
					values.shift();
					for (let i of values) {
						if (requestedValue[i]) {
							requestedValue = requestedValue[i];
						} else {
							return "null";
						}
					}
					if (firstValue === "sessionId") {
						uniqueKey = requestedValue;
					}
					if (typeof requestedValue === "object") requestedValue = JSON.stringify(requestedValue);
					else if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
					return requestedValue;
				});

				globalSession = await mongo.session.findFirst({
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

				if (sessionConfig) {
					if (uniqueKey) {
						data["sessionId"] = uniqueKey;
						if (_messagingPolicy.id === sessionConfig.start) {
							await mongo.session.updateMany({
								data: {
									isActive: false,
								},
								where: {
									isActive: true,
									sessionConfigId: sessionConfig.id,
									deviceId: device.id,
									uniqueKey: {
										equals: {
											value: uniqueKey,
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
								},
							});
						} else if (_messagingPolicy.id === sessionConfig.stop) {
							session = await mongo.session.findFirst({
								where: {
									deviceId: device.id,
									sessionConfigId: sessionConfig.id,
									uniqueKey: {
										equals: {
											value: uniqueKey,
										},
									},
								},
							});
							if (session) {
								await mongo.session.update({
									//! After implementation, check if you can directly update insead of finding and updating seperately
									data: {
										isActive: false,
									},
									where: {
										id: session.id,
									},
								});
								let sessions = await mongo.session.findMany({
									where: {
										isActive: true,
										activeActionId: action.id,
									},
								});
								if (sessions.length === 0) {
									await mongo.action.update({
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
						} else if (sessionConfig.update.includes(_messagingPolicy.id)) {
							session = await mongo.session.findFirst({
								where: {
									deviceId: device.id,
									sessionConfigId: sessionConfig.id,
									uniqueKey: {
										equals: {
											value: uniqueKey,
										},
									},
								},
							});
						}
					} else {
						if (_messagingPolicy.id === sessionConfig.start) {
							if (globalSession) {
								throw new Error(
									"There is a global session already running! Only by ending that global session, you can start another global session."
								);
							}

							await mongo.session.updateMany({
								data: {
									isActive: false,
								},
								where: {
									isActive: true,
									sessionConfigId: sessionConfig.id,
									deviceId: device.id,
									uniqueKey: {
										equals: {
											value: uniqueKey,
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
								},
							});
						} else if (_messagingPolicy.id === sessionConfig.stop) {
							//! If there is someone trying to stop a session, why bother stopping him whether he has issue or not.
							session = await mongo.session.findFirst({
								where: {
									deviceId: device.id,
									sessionConfigId: sessionConfig.id,
									uniqueKey: {
										equals: {
											value: uniqueKey,
										},
									},
								},
							});
							if (session) {
								await mongo.session.update({
									//! After implementation, check if you can directly update insead of finding and updating seperately
									data: {
										isActive: false,
									},
									where: {
										id: session.id,
									},
								});
								let sessions = await mongo.session.findMany({
									where: {
										isActive: true,
										activeActionId: action!.id,
									},
								});
								if (sessions.length === 0) {
									await mongo.action.update({
										where: {
											id: action!.id,
										},
										data: {
											status: false,
											isValid: false,
										},
									});
								}
							}
						}
					}
				}
			}

			// Preparing to send http request
			let body = fillPayloadTemplateValues(_messagingPolicy.payloadFormat!, data, /\@\{([^}]+)\}/g); // Filling the payload data
			body = fillPayloadTemplateValues(body, actionSpec.payload, /\$\{([^}]+)\}/g);
			let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
				device!.ConnectionPolicy!.communicationPolicyId
			))!;
			data.topic = actionSpec.topicName;
			if (communicationPolicy.messageFormat === "JSON") {
				data.body = JSON.parse(body);
			} else if (communicationPolicy.messageFormat === "ARRAY") {
				data.body = JSON.parse(body);
			} else {
				throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
			}

			let message = fillPayloadTemplateValues(communicationPolicy.messageStructure, data, /\@\{([^}]+)\}/g);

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

			const publishResponse = await sendWEBSOCKETMessage(wsClient.ws, message, device);
			const { transactions } = await createWEBSOCKETTransaction(
				action.id,
				actionSpec.topic,
				actionSpec.payload,
				isPayloadValid.messagingPolicy.id,
				componentList,
				device.id,
				actionSpec.options?.qos || 1
			);
			return { transactions, publishResponse, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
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
	deviceId: string,
	qos?: number | undefined
): Promise<any> => {
	try {
		const transactions: Record<string, any> = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
					},
				});
				return transaction;
			})
		);
		return { transactions };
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
export const fillPayloadTemplateValues = (inputString: string, source: Record<string, any>, regex: RegExp): string => {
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
		if (!requestedValue && requestedValue !== false) {
			return "null";
		}
		values.shift();
		for (let i of values) {
			if (requestedValue[i] || requestedValue === false) {
				requestedValue = requestedValue[i];
			} else {
				return "null";
			}
		}
		if (typeof requestedValue === "object") requestedValue = JSON.stringify(requestedValue);
		else if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
		return requestedValue;
	}

	// Repeat the process until there are no matches left
	let result = inputString;
	let previousResult;

	result = result.replace(regex, replacer);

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

/**
 * Asynchronously handles an HTTP action for a given device based on specified action specifications.
 *
 * @async
 * @function
 * @name handleHTTPAction
 *
 * @param {Device & {Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] }}} device - The Device object.
 * @param {ActionSpec} actionSpec - The ActionSpec object.
 * @param {Action} action - The Action object.
 *
 * @returns {Promise<Record<string, any> | boolean>} - Returns the response received after the HTTP action is performed.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */

const handleHTTPAction = async (
	device: Device & {
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
	},
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			// Validate the payload to be sent!
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status && isPayloadValid.messagingPolicy.payloadFormat && isPayloadValid.messagingPolicy.confPayloadFormat) {
			let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
				device!.ConnectionPolicy!.communicationPolicyId
			))!;
			const deviceRegex = /\@\{([^}]+)\}/g;
			const paramRegex = /\$\{([^}]+)\}/g;
			const data = {
				// Data to be used for replacing values in the payload template
				device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
				action: { id: action.id, actionType: action.actionType, status: action.status },
				actionSpec: { topic: actionSpec.topic },
				deviceId: device.id,
				componentIds: device.Components?.map((e) => e.id),
				topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
				state: device.deviceState,
				now: Date.now(),
			};

			// Preparing to send http request
			let body = fillPayloadTemplateValues(isPayloadValid.messagingPolicy.payloadFormat, data, deviceRegex); // Filling the payload data
			body = fillPayloadTemplateValues(body, actionSpec.payload, /\$\{([^}]+)\}/g);

			if (communicationPolicy.messageStructure && communicationPolicy.messageStructure !== "@{payload}") {
				let communicationPolicyPayloadData = {
					topic: actionSpec.topicName,
					body: body,
				};
				body = fillPayloadTemplateValues(communicationPolicy.messageStructure, communicationPolicyPayloadData, paramRegex);
			}
			body = JSON.parse(body);

			let response: Record<string, any> | null = null;

			let vendor = await srvcVendorReadById(communicationPolicy.vendorId);

			let vendorAuth = await handleVendorOAuth(vendor, "OAUTH2");

			const defaultHeaders = {
				"Content-Type": "application/json",
				Accept: "application/json",
				"X-Requested-With": "XMLHttpRequest", // Identify AJAX requests
				"Referrer-Policy": "no-referrer-when-downgrade", // Control referrer information
				"X-Content-Type-Options": "nosniff", // Prevent browsers from MIME-sniffing a response away from the declared content type
				"X-Frame-Options": "DENY", // Avoid clickjacking attacks
				"X-XSS-Protection": "1; mode=block", // Enable browser's XSS protection
				"Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload", // Enforce HTTPS for a specified duration
				"Content-Security-Policy": "default-src 'self'", // Define the allowed sources for content
				"Feature-Policy": "geolocation 'self'; microphone 'self'; camera 'self'", // Define policies for browser features
				Authorization: vendorAuth?.accessToken ? "Bearer " + vendorAuth.accessToken : undefined,
			};
			// Sending HTTP request
			if (isPayloadValid.messagingPolicy.commandType === "POST") {
				response = await axios.post(actionSpec.topicName, JSON.parse(body), {
					headers: { ...defaultHeaders },
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else if (isPayloadValid.messagingPolicy.commandType === "GET") {
				response = await axios.get(actionSpec.topicName, {
					headers: defaultHeaders,
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else {
				throw new Error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
			}
			let transactions;
			if (response) {
				let componentList: string[] = [];
				if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
					componentList = [actionSpec.componentId];
				} else if (device.Components && device.Components.length > 0) {
					componentList = device?.Components?.map((e) => {
						return e.id;
					});
				}
				transactions = await createHTTPTransaction(
					action.id,
					actionSpec.topic,
					actionSpec.payload,
					response.data,
					isPayloadValid.messagingPolicy.id,
					componentList,
					device.id,
					actionSpec.options?.qos || 1
				);
				//Processing the response
				let regex = /\$\{([^}]+)\}/g;
				let newTemplateObject = JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`));
				let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, extractData);

				if (Object.keys(extractedData).length) {
					if (!device.deviceState) {
						device.deviceState = {};
					}
					isPayloadValid.parameters.forEach((parameter) => {
						if (device.deviceState && extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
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
			}
			return {
				transactions,
				publishResponse: { url: actionSpec.topicName, payload: actionSpec.payload, response: response?.data, status: true },
				actionSpec,
			};
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		throw err;
	}
};

const createHTTPTransaction = async (
	actionId: string,
	topic: string,
	payload: Record<string, any>,
	confPayload: Record<string, any>,
	messagingPolicyId: string,
	componentIds: string[],
	deviceId: string,
	qos?: number | undefined
): Promise<any> => {
	try {
		const transactions: Record<string, any> = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
					},
				});
				const confTransaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: confPayload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
						isConfirmation: true,
					},
				});
				return { transaction: transaction, confTransaction: confTransaction };
			})
		);
		return { transactions };
	} catch (err) {
		throw err;
	}
};

export async function handleMultipleActionRouting(actions: CreateActionRequest[]) {
	const resp = await Promise.allSettled(
		actions.map(async (e: any) => {
			const action = await handleActionRouting(e);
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
	const deviceRoot = path.join(__dirname, "../../../logs/" + device.ConnectionPolicy!.connectionString); //! Make sure connection policy is not null for whatever device is sent
	const deviceLogger = logger.initiateLogger(deviceRoot, true);
	deviceLogger.info("Message Received to Server by " + device.id + ": " + msg);
	const paramRegex = /\$\{([^}]+)\}/g;
	const deviceRegex = /\@\{([^}]+)\}/g;
	let _device: any = { ...device };
	let message: Record<string, any>, topic: string, body: Record<string, any>;
	let _messagingPolicy;
	let action;
	let dataToStoreInAction: Record<string, any> = {};
	let extractedCommunicationPolicyData: Record<string, [any, any]> = {};
	let commPolTransaction: Transaction | null;
	let component: Component | null | undefined;

	let session: Session | undefined | null = undefined;
	let globalSession: Session | undefined | null = undefined;
	let uniqueKey;
	let sessionConfig: SessionConfig | undefined | null = undefined;
	let sessionIds: Prisma.SessionWhereUniqueInput[] = [];

	let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
		device!.ConnectionPolicy!.communicationPolicyId
	))!;

	let communicationPolicyTemplateObject = JSON.parse(
		communicationPolicy.messageStructure.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
	);

	if (typeof msg === "string") {
		//! check this logic later
		if (!device.ConnectionPolicy) {
			throw new Error("Connection Policy is not available for device: " + device.id);
		}
		if (communicationPolicy.messageFormat === "JSON") {
			message = JSON.parse(msg);
		} else if (communicationPolicy.messageFormat === "ARRAY") {
			message = JSON.parse(msg);
		} else {
			throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
		}
	} else {
		message = msg;
	}

	extractedCommunicationPolicyData = extractDataFromObjectTemplate(communicationPolicyTemplateObject, message, deviceRegex, extractData);

	if (extractedCommunicationPolicyData["transactionId"]) {
		commPolTransaction = await srvcTransactionReadById(extractedCommunicationPolicyData["transactionId"][1]);
		if (commPolTransaction && commPolTransaction.actionId) {
			action = await srvcActionReadById(commPolTransaction.actionId);
			if(action){
				session = await mongo.session.findFirst({
					where: {
						activeActionId: action.id,
						deviceId: device.id,
						isActive: true,
					},
				});
			}
		}
		if (commPolTransaction && commPolTransaction.componentId) {
			component = await srvcComponentReadById(commPolTransaction.componentId);
		}
	}

	globalSession = await mongo.session.findFirst({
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

	//Sets the messaging policy, topic and payload.
	if (
		extractedCommunicationPolicyData["payload"] &&
		extractedCommunicationPolicyData["payload"][1] &&
		((extractedCommunicationPolicyData["topic"] && extractedCommunicationPolicyData["topic"][1]) || messagingPolicy)
	) {
		if (!messagingPolicy) {
			topic = device.ConnectionPolicy!.connectionType.toLowerCase() + "/device/@{deviceId}/" + extractedCommunicationPolicyData["topic"][1];
			body = extractedCommunicationPolicyData["payload"][1];

			_messagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
			if (!_messagingPolicy) {
				throw new Error("No messaging Policy was found");
			}
			_messagingPolicy = await srvcMessagingPolicyReadById(_messagingPolicy.id);
			if (!_messagingPolicy) {
				throw new Error("No messaging Policy was found");
			}
		} else {
			_messagingPolicy = messagingPolicy!;
			topic = messagingPolicy.topic;
			body = typeof msg === "string" ? JSON.parse(msg) : msg;
		}

		let __message = _messagingPolicy.payloadFormat!.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`);
		let newTemplateObject = JSON.parse(__message);

		// Extract data from the payload object sent in messaging policy
		let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, body, paramRegex, extractData);

		if (Object.keys(extractedData).length > 0) {
			_messagingPolicy.Parameters.filter((e) => e || e === false).forEach((parameter: Parameter) => {
				if (extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
					dataToStoreInAction[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
				}
			});
		}

		let data: Record<string, any> = {
			deviceId: device.id,
			state: { ...(device.deviceState as Record<string, any>), ...dataToStoreInAction },
			sessionId: {
				ISOtimestamp: new Date().toISOString(),
				timestamp: Date.now(),
			},
			generator: {
				ISOtimestamp: new Date().toISOString(),
				timestamp: Date.now(),
			},
		};

		let extractedSearchableData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, body, deviceRegex, extractData);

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
					let itemConfigParameter = itemConfig.ItemConfigParameters.find((e) =>
						e.pins.includes(extractedSearchableData["componentPin"][1])
					);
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

		if (_messagingPolicy.sessionConfigId && !action) {
			//! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
			// Create a session, create an action, get the unique sessionId from the data and store it in the session.

			sessionConfig = await mongo.sessionConfig.findFirst({
				where: {
					id: _messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
				},
			});

			uniqueKey = extractedSearchableData["sessionId"] ? extractedSearchableData["sessionId"][1] : null;

			// Processes the message being sent. Add the messageId to the message being sent change.
			if (!uniqueKey && sessionConfig?.start === _messagingPolicy.id && _messagingPolicy.confPayloadFormat) {
				_messagingPolicy.confPayloadFormat = _messagingPolicy.confPayloadFormat.replace(/\@{sessionId(?:\.\w+)*}/g, (matched: string) => {
					let requestedValue;
					let p1 = matched.trim().slice(2, -1);
					let values = p1.split(".");
					let firstValue = values[0];
					requestedValue = data[values[0]];
					if (!requestedValue) {
						return "null";
					}
					values.shift();
					for (let i of values) {
						if (requestedValue[i]) {
							requestedValue = requestedValue[i];
						} else {
							return "null";
						}
					}
					if (firstValue === "sessionId") {
						uniqueKey = requestedValue;
					}
					if (typeof requestedValue === "object") requestedValue = JSON.stringify(requestedValue);
					else if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
					return requestedValue;
				});
			}

			if (sessionConfig) {
				if (uniqueKey) {
					data["sessionId"] = uniqueKey;
					if (_messagingPolicy.id === sessionConfig.start) {
						action = await srvcActionCreate({
							data: {
								componentIds: component ? [component.id] : undefined,
								deviceIds: [device.id],
								isValid: false,
								isAutomated: true,
								status: false,
								isUserGenerated: false,
								metadata: {
									components: component ? [component] : undefined,
									devices: [device],
								},
							},
						});

						await mongo.session.updateMany({
							data: {
								isActive: false,
							},
							where: {
								isActive: true,
								sessionConfigId: sessionConfig.id,
								deviceId: device.id,
								uniqueKey: {
									equals: {
										value: uniqueKey,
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
							},
						});
					} else if (_messagingPolicy.id === sessionConfig.stop) {
						session = await mongo.session.findFirst({
							where: {
								deviceId: device.id,
								sessionConfigId: sessionConfig.id,
								uniqueKey: {
									equals: {
										value: uniqueKey,
									},
								},
							},
						});
						if (session) {
							action = await mongo.action.findUnique({
								where: {
									id: session.activeActionId,
								},
							});
							await mongo.session.update({
								//! After implementation, check if you can directly update insead of finding and updating seperately
								data: {
									isActive: false,
								},
								where: {
									id: session.id,
								},
							});
							let sessions = await mongo.session.findMany({
								where: {
									isActive: true,
									activeActionId: action!.id,
								},
							});
							if (sessions.length === 0) {
								await mongo.action.update({
									where: {
										id: action!.id,
									},
									data: {
										status: false,
										isValid: false,
									},
								});
							}
						}
					} else if (sessionConfig.update.includes(_messagingPolicy.id)) {
						session = await mongo.session.findFirst({
							where: {
								deviceId: device.id,
								sessionConfigId: sessionConfig.id,
								uniqueKey: {
									equals: {
										value: uniqueKey,
									},
								},
							},
						});
						if (session) {
							action = await mongo.action.findUnique({
								where: {
									id: session.activeActionId,
								},
							});
						}
					}
				} else {
					if (_messagingPolicy.id === sessionConfig.start) {
						if (globalSession) {
							throw new Error(
								"There is a global session already running! Only by ending that global session, you can start another global session."
							);
						}
						action = await srvcActionCreate({
							data: {
								componentIds: component ? [component.id] : undefined,
								deviceIds: [device.id],
								isValid: false,
								isAutomated: true,
								status: false,
								isUserGenerated: false,
								metadata: {
									components: component ? [component] : undefined,
									devices: [device],
								},
							},
						});

						await mongo.session.updateMany({
							data: {
								isActive: false,
							},
							where: {
								isActive: true,
								sessionConfigId: sessionConfig.id,
								deviceId: device.id,
								uniqueKey: {
									equals: {
										value: uniqueKey,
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
							},
						});
					} else if (_messagingPolicy.id === sessionConfig.stop) {
						//! If there is someone trying to stop a session, why bother stopping him whether he has issue or not.
						session = await mongo.session.findFirst({
							where: {
								deviceId: device.id,
								sessionConfigId: sessionConfig.id,
								uniqueKey: {
									equals: {
										value: uniqueKey,
									},
								},
							},
						});
						if (session) {
							action = await mongo.action.findUnique({
								where: {
									id: session.activeActionId,
								},
							});
							await mongo.session.update({
								//! After implementation, check if you can directly update insead of finding and updating seperately
								data: {
									isActive: false,
								},
								where: {
									id: session.id,
								},
							});
							let sessions = await mongo.session.findMany({
								where: {
									isActive: true,
									activeActionId: action!.id,
								},
							});
							if (sessions.length === 0) {
								await mongo.action.update({
									where: {
										id: action!.id,
									},
									data: {
										status: false,
										isValid: false,
									},
								});
							}
						}
					}
				}
			}
		}

		if (!action) {
			action = await srvcActionCreate({
				data: {
					componentIds: component ? [component.id] : undefined,
					deviceIds: [device.id],
					isValid: false,
					isAutomated: true,
					status: false,
					isUserGenerated: false,
					metadata: {
						components: component ? [component] : undefined,
						devices: [device],
					},
				},
			});
		}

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

		data.actionId = action.id;

		let transaction = await srvcTransactionCreate({
			data: {
				componentId: component ? component.id : undefined,
				topic: _messagingPolicy.topic,
				deviceId: device.id,
				actionId: action.id,
				messagingPolicyId: _messagingPolicy.id,
				payload: msg,
				Sessions: {
					connect: sessionIds,
				},
			},
		});

		if (_messagingPolicy.confPayloadFormat) {
			let payloadMessage = fillPayloadTemplateValues(_messagingPolicy.confPayloadFormat, data, deviceRegex); //! For messages sent from websocket, there is no $
			if (communicationPolicy.confMessageStructure && communicationPolicy.confMessageStructure !== "@{payload}") {
				let communicationPolicyData: Record<string, any> = {};
				for (let i in extractedCommunicationPolicyData) {
					communicationPolicyData[i] = extractedCommunicationPolicyData[i][1];
				}
				if (communicationPolicy.messageFormat === "JSON") {
					payloadMessage = JSON.parse(payloadMessage);
				} else if (communicationPolicy.messageFormat === "ARRAY") {
					payloadMessage = JSON.parse(payloadMessage);
				} else {
					throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
				}
				communicationPolicyData["payload"] = payloadMessage;
				payloadMessage = fillPayloadTemplateValues(communicationPolicy.confMessageStructure, communicationPolicyData, deviceRegex);
			}

			await srvcTransactionCreate({
				data: {
					componentId: component ? component.id : undefined,
					deviceId: device.id,
					topic: _messagingPolicy.topic,
					actionId: action.id,
					messagingPolicyId: _messagingPolicy.id,
					payload: payloadMessage,
					Sessions: {
						connect: sessionIds,
					},
				},
			});

			if (device.ConnectionPolicy!.connectionType === "WEBSOCKET") {
				global.wssDict[device.ConnectionPolicy!.connectionString].clients.forEach((ws: any) => {
					if (ws.deviceName === device.ConnectionPolicy!.connectionString) {
						//! This should work with present logic later change it depending on new websocket logic.
						serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
						ws.send(payloadMessage); //! Change this to the websocket function being used in the handleWebsocket later.
					}
				});
			}
		} else if (communicationPolicy.defaultConfMessage) {
			// Default message if no payload is there to send.
			let payloadMessage = fillPayloadTemplateValues(communicationPolicy.defaultConfMessage, data, deviceRegex);

			await srvcTransactionCreate({
				data: {
					componentId: component ? component.id : undefined,
					topic: _messagingPolicy.topic,
					deviceId: device.id,
					actionId: action.id,
					messagingPolicyId: _messagingPolicy.id,
					payload: payloadMessage,
					Sessions: {
						connect: sessionIds,
					},
				},
			});

			if (device.ConnectionPolicy!.connectionType === "WEBSOCKET") {
				global.wssDict[device.ConnectionPolicy!.connectionString].clients.forEach((ws: any) => {
					if (ws.deviceName === device.ConnectionPolicy!.connectionString) {
						//! This should work with present logic later change it depending on new websocket logic.
						serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
						ws.send(payloadMessage);
					}
				});
			}
		}
	} else {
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
		await srvcTransactionCreate({
			data: {
				componentId: component?.id,
				deviceId: device.id,
				actionId: action?.id,
				payload: message,
				Sessions: {
					connect: sessionIds,
				},
			},
		});
	}
	// else {
	// 	let communicationPolicyConfTemplateObject = JSON.parse(
	// 		communicationPolicy.confMessageStructure.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
	// 	);
	// 	extractedCommunicationPolicyData = extractDataFromObjectTemplate(communicationPolicyConfTemplateObject, message, deviceRegex, extractData);

	// 	if (
	// 		extractedCommunicationPolicyData["topic"] &&
	// 		extractedCommunicationPolicyData["topic"][1] &&
	// 		extractedCommunicationPolicyData["actionId"] &&
	// 		extractedCommunicationPolicyData["actionId"][1]
	// 	) {
	// 		if (!messagingPolicy) {
	// 			topic = device.ConnectionPolicy!.connectionType.toLowerCase() + "/device/@{deviceId}/" + extractedCommunicationPolicyData["topic"][1];

	// 			_messagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
	// 			if (!_messagingPolicy) {
	// 				throw new Error("No messaging Policy was found");
	// 			}
	// 			_messagingPolicy = await srvcMessagingPolicyReadById(_messagingPolicy.id);
	// 			if (!_messagingPolicy) {
	// 				throw new Error("No messaging Policy was found");
	// 			}
	// 		} else {
	// 			_messagingPolicy = messagingPolicy!;
	// 			topic = messagingPolicy.topic;
	// 		}

	// 		action = await srvcActionReadById(extractedCommunicationPolicyData["actionId"][1]);
	// 		if (!action) {
	// 			action = await srvcActionCreate({
	// 				data: {
	// 					status: false,
	// 					isUserGenerated: false,
	// 				},
	// 			});
	// 		}
	// 		//! There cannot be a messaging policy here!

	// 		let transaction = await srvcTransactionCreate({
	// 			data: {
	// 				topic: _messagingPolicy.topic,
	// 				actionId: action.id,
	// 				messagingPolicyId: _messagingPolicy.id,
	// 				payload: message,
	// 			},
	// 		});
	// 	}
	// }

	if (Object.keys(dataToStoreInAction).length > 0) {
		_device = await srvcDeviceUpdate({
			where: {
				id: device.id,
			},
			data: {
				deviceState: {
					...(device.deviceState as Record<string, any>),
					...dataToStoreInAction,
				},
			},
		});
	}

	return { action, device: _device }; //! must return action, session, globalSession, device, transaction, confTransaction.
}
