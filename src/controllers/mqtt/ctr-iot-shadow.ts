import {
	GetRetainedMessageCommand,
	GetThingShadowCommand,
	IoTDataPlaneClient,
	PublishCommand,
	UpdateThingShadowCommand,
} from "@aws-sdk/client-iot-data-plane";
import { Request, Response } from "express";
import {
	createOneAction,
	createOneMessagingPolicy,
	createOneTransaction,
	readManyAsset,
	readManyParameter,
	readOneAsset,
	readOneCommunicationPolicy,
	readOneDevice,
	readOneItem,
	readOneItemConfiguration,
	readOneItemType,
	readOneParameter,
	updateOneAction,
	updateOneAsset,
	updateOneTransaction,
} from "../../data/services";
import { listThingGroups, listThingTypes, listThings, listThingsInThingGroup } from "./ctr-iot-thing";

import AWS from "aws-sdk";
import { Record } from "aws-sdk/clients/cognitosync";
import { includes } from "lodash";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

interface UpdateThingShadowPayload {
	state: {
		desired?: {
			[key: string]: any;
		};
		reported?: {
			[key: string]: any;
		};
	};
}

/**
 * Update the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
export const updateThingShadow = async (thingName: string, payload: UpdateThingShadowPayload): Promise<any> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region

	let payloadString = JSON.stringify(payload);

	const command = new UpdateThingShadowCommand({
		thingName: thingName,
		payload: payloadString,
	});

	try {
		const { payload } = await iotDataPlaneClient.send(command);

		if (payload) {
			// The payload is a DataView. Convert it to a string and then parse it as JSON.
			const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
			serverLogger.info(`Successfully updated shadow for thing: ${thingName}`);
			return shadowDocument;
		} else {
			serverLogger.warn(`Shadow document for thing '${thingName}' not updated or undefined.`);
			return null;
		}
	} catch (error) {
		serverLogger.error(`Error updating shadow for thing '${thingName}'`);
		throw error;
	}
};

/**
 * Fetch the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
export const getThingShadow = async (thingName: string): Promise<any> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region

	const command = new GetThingShadowCommand({
		thingName: thingName,
	});

	try {
		const { payload } = await iotDataPlaneClient.send(command);

		if (payload) {
			// The payload is a DataView. Convert it to a string and then parse it as JSON.
			const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
			serverLogger.info(`Successfully fetched shadow for thing: ${thingName}`);
			return shadowDocument;
		} else {
			serverLogger.warn(`Shadow document for thing '${thingName}' not found or undefined.`);
			return null;
		}
	} catch (error) {
		serverLogger.error(`Error fetching shadow for thing '${thingName}'`);
		throw error;
	}
};

/**
 * Fetch a retained message for a given topic.
 *
 * @param {string} topic - The MQTT topic for which to fetch the retained message.
 * @returns {Promise<Object | null>} - Returns the retained message as a string, or null if not found.
 */
export const getRetainedMessage = async (topic: string): Promise<Object | null> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" });

	const command = new GetRetainedMessageCommand({ topic });

	try {
		const retainedMessage = await iotDataPlaneClient.send(command);

		if (retainedMessage) {
			serverLogger.info(`Successfully fetched retained message for topic: ${topic}`);
			return retainedMessage; // Assuming payload is a Buffer
		} else {
			serverLogger.warn(`No retained message found for topic '${topic}'.`);
			return null;
		}
	} catch (error) {
		serverLogger.error(`Error fetching retained message for topic '${topic}'`);
		throw error;
	}
};

const verifyParameter = async (
	payload: any,
	device: any,
	topic: string,
): Promise<string> => {
	let result: any  = await getParameters(device.communicationPolicyId, topic);

	let parameters: any = result[0];
	let messagingPolicyId: string = result[1];
	let messageJsonPayloads = payload;
	for (let messageJsonPayload of messageJsonPayloads) {
		// if (messageJsonPayload.assetId) {
		// 	assets.push(messageJsonPayload.assetId);
		// }
		let messageJsonParameters = Object.keys(messageJsonPayload.execution);
		for (let messageJsonParameter of messageJsonParameters) {
			let isParameterExist = false;
			for (let parameter of parameters) {
				if (messageJsonParameter === parameter.name) {
					//parameter.name
					isParameterExist = true;
					let values: any = parameter.value;
					if (parameter.type === "STRING" && typeof messageJsonPayload.execution[messageJsonParameter] == "string") {
						let variable = messageJsonPayload.execution[messageJsonParameter];
						if (!values.values.includes(variable)) {
							throw new Error("Parameter value does not match");
						}
					} else if (
						(parameter.type === "INTEGER" || parameter.type === "FLOAT") &&
						typeof messageJsonPayload.execution[messageJsonParameter] == "number"
					) {
						if (!values.values.includes(messageJsonPayload.execution[messageJsonParameter])) {
							throw new Error("Parameter value does not match");
						}
					} else if (parameter.type === "BOOLEAN" && typeof messageJsonPayload.execution[messageJsonParameter] == "boolean") {
						if (!values.values.includes(messageJsonPayload.execution[messageJsonParameter])) {
							throw new Error("Parameter value does not match");
						}
					} else if (
						(parameter.type === "INTEGER_RANGE" || parameter.type === "FLOAT_RANGE") &&
						typeof messageJsonPayload.execution[messageJsonParameter] == "number"
					) {
						if (
							!(
								values.min <= messageJsonPayload.execution[messageJsonParameter] &&
								values.max >= messageJsonPayload.execution[messageJsonParameter]
							)
						) {
							throw new Error("Parameter value does not match");
						}
					} else {
						throw new Error("Parameter type does not match");
					}
					break;
				}
			}
			if (!isParameterExist) {
				throw new Error("No parameter found on provided message");
			}
		}
	}
	return messagingPolicyId;
};

const createMQTTAction = async (
	actionId: string,
	topic: string,
	payload: any,
	messagingPolicyId: string,
	assets: any,
	qos?: number | undefined
): Promise<any> => {
	return await mongo.$transaction(async (tx) => {

		let transactions: string[] = [];

		for (let asset of assets) {
			let transaction = await createOneTransaction({
				transaction: {
					data: {
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId || "",
						actionId: actionId,
						assetId: asset.id,
					},
				},
			});
			transactions.push(transaction.id);
		}
		let action = await updateOneAction({
			action: {
				where: {
					id: actionId,
				},
				data: {
					transactionIds: transactions,
				},
			},
		});
		let modPayload: any = payload;
		modPayload.actionId = actionId;
		modPayload.actionType = action.actionType;
		modPayload.payload = payload;
		return modPayload;
	});
};

const getParameters = async (
	communicationPolicyId: string,
	topic: string
): Promise<[Object[], string | undefined] | null> => {

	let messagingPolicy = await mongo.messagingPolicy.findFirst({
		where: {
			OR: [
				{ customMessageId: communicationPolicyId, },
				{ terminateMessageId: communicationPolicyId, },
				{ statusValidateMessageId: communicationPolicyId, },
				{ bootMessageId: communicationPolicyId, },
			],
			topic: topic
		},
		select: {
			id: true,
		},
	});
	let parameters = await readManyParameter({
		parameter: {
			where: {
				messagingPolicyIds: {
					has: messagingPolicy?.id,
				},
			},
			select: {
				name: true,
				type: true,
				value: true,
			},
		},
	});
	return [parameters, messagingPolicy?.id];
};

/**
 * Publish a message to a specific MQTT topic.
 *
 * @param {string} topic - The MQTT topic to which to publish the message.
 * @param {string} message - The message to publish.
 * @param {object} options - Additional publish options.
 * @returns {Promise<void>} - A Promise that resolves if the message was successfully published.
 */
export const publishMessage = async (
	action: any,
	device: any,
	topic: string,
	payload: any,
	options: {
		qos?: number;
		retain?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	} = {},
): Promise<void> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // Replace 'your-region' with your AWS region

	try {
		if (topic.includes("MQTT/")) {

				let result: string = await verifyParameter(payload, device, topic); // verifies whether the parameter mentioned in message exist or not
				let messagingPolicyId = result;

				
				let modPayload = await createMQTTAction(action, topic, payload, messagingPolicyId, device.Assets, options.qos);
				const command = new PublishCommand({
					topic,
					payload: Buffer.from(JSON.stringify(modPayload)),
					...options,
				});
				await iotDataPlaneClient.send(command);
			}
			serverLogger.info(`Successfully published message to topic: ${topic}`);
		} catch (error) {
		serverLogger.error(`Error publishing message to topic '${topic}'`);
		throw error;
	}
};

/**
 * Publishes a message to all things within a specific AWS IoT Thing Group.
 *
 * @param {string} groupName - The name of the Thing Group.
 * @param {string} topic - The MQTT topic to publish to.
 * @param {string} message - The message to publish.
 * @param {string} region - The AWS region.
 * @returns {Promise<void>}
 */
export const publishToThingsInGroup = async (action: any, groupName: string, topic: string, payload: any,): Promise<void> => {
	try {
		let { things } = await listThingsInThingGroup(groupName);

		if (!things || Object.keys(things).length === 0) {
			serverLogger.info(`No things found in group ${groupName}`);
			return;
		}
		for (let thingName in things) {
			publishMessage(action, thingName, `${topic}/${things[thingName]}`, payload, { qos: 1, retain: true });
		}
	} catch (error) {
		console.error(`An error occurred: ${error}`);
		throw error;
	}
};
