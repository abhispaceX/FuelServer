import { Action, Asset, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import {
	GetRetainedMessageCommand,
	GetThingShadowCommand,
	IoTDataPlaneClient,
	PublishCommand,
	UpdateThingShadowCommand,
} from "@aws-sdk/client-iot-data-plane";

import { listThingsInThingGroup } from "./ctr-iot-thing";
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
 * Updates the shadow for a specified AWS IoT thing.
 *
 * @async
 * @function
 * @name updateThingShadow
 * @param {string} thingName - The name of the IoT thing for which to update the shadow. (required)
 * @param {UpdateThingShadowPayload} payload - The payload containing the updated shadow document. (required)
 * @returns {Promise<any>} - A promise that resolves with the updated shadow document if the update is successful.
 * @throws {Error} Throws an error if there's an issue updating the shadow.
 *   Example: `Error updating shadow for thing '${thingName}'`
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
 * Retrieves the shadow for a specified AWS IoT thing.
 *
 * @async
 * @function
 * @name getThingShadow
 * @param {string} thingName - The name of the IoT thing for which to retrieve the shadow. (required)
 * @returns {Promise<any>} - A promise that resolves and returns the shadow document if the retrieval is successful.
 * @throws {Error} Throws an error if there's an issue fetching the shadow.
 *   Example: `Error fetching shadow for thing '${thingName}'`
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
 * Retrieves the retained message for a specified MQTT topic.
 *
 * @async
 * @function
 * @name getRetainedMessage
 * @param {string} topic - The MQTT topic for which to retrieve the retained message. (required)
 * @returns {Promise<Object | null>} - A promise that resolves with the retained message as an object if successful.
 * @throws {Error} Throws an error if there's an issue fetching the retained message.
 *   Example: `Error fetching retained message for topic '${topic}'`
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

/**
 * Creates MQTT transactions for the specified action and assets.
 *
 * @async
 * @function
 * @name createMqttTransaction
 * @param {string} actionId - The ID of the action for which transactions are created. (required)
 * @param {string} topic - The MQTT topic for the transactions. (required)
 * @param {Object} payload - The payload for the transactions, including assetId (optional) and execution data. (required)
 * @param {string} payload.assetId - The ID of the asset associated with the transaction. (optional)
 * @param {Record<string, any>} payload.execution - The execution data for the transaction. (required)
 * @param {string} messagingPolicyId - The ID of the messaging policy associated with the transactions. (required)
 * @param {Asset[]} assets - An array of assets for which transactions are created. (required)
 * @param {number} [qos] - The Quality of Service (QoS) level for the transactions. (optional)
 * @param {string} [groupTopic] - The group topic for transactions in case of group actions. (optional)
 * @param {any} [assetObjects] - The asset objects containing execution data in case of group actions. (optional)
 * @returns {Promise<any>} - A promise that returns the modified payload which contains actionId, actionType and payload with assetId and execution command.
 * @throws {Error} Throws an error if there's an issue creating transactions.
 *   Example: `Error creating MQTT transactions for action '${actionId}'`
 */
const createMqttTransaction = async (
	actionId: string,
	topic: string,
	payload: { assetId?: string; execution: Record<string, any> },
	messagingPolicyId: string,
	assets: (Asset & { Device?: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null }) })[],
	qos?: number | undefined,
	groupTopic?: string,
	assetObjects?: any,
): Promise<any> => {
	try{
	let transactions: string[] = [];

					for (let asset of assets) {
				let transaction = await mongo.transaction.create({data: {
						topic: topic,
						payload: payload.execution,
						QOS: qos,
						messagingPolicyId: messagingPolicyId || "",
						actionId: actionId,
						assetId: asset.id,
					},
				});
				transactions.push(transaction.id);
					}
		
		let action = await mongo.action.update({
			where: {
				id: actionId,
			},
			data: {
				transactionIds: {
					push: transactions
				},
			},
		});
		
		let modPayload = {actionId: actionId, actionType: action.actionType, payload: payload};
		return modPayload;
}
catch (err: any) {
	throw new Error(err)
}
};

/**
 * Publish a message to a specific MQTT topic.
 *
 * @param {string} topic - The MQTT topic to which to publish the message.
 * @param {string} message - The message to publish.
 * @param {object} options - Additional publish options.
 * @returns {Promise<void>} - A Promise that resolves if the message was successfully published.
 */
/**
 * Publishes a message to a specific MQTT topic.
 *
 * @function
 * @name publishMessage
 * @param {Action} action - Action object.
 * @param {string} topic - MQTT topic to publish the message.
 * @param {Object} payload - Payload to be published.
 * @param {string} [messagingPolicyId] - Messaging policy ID.
 * @param {Object} [options] - Additional options for publishing.
 * @param {number} [options.qos] - Quality of Service level.
 * @param {boolean} [options.retain] - Whether the message should be retained.
 * @param {string} [options.userProperties] - User properties for the message.
 * @param {string} [options.contentType] - Content type of the message.
 * @param {string} [options.responseTopic] - Topic for response messages.
 * @param {string} [options.correlationData] - Correlation data for the message.
 * @param {number} [options.messageExpiry] - Message expiry time.
 * @param {string} [groupTopic] - Group topic for message distribution.
 * @param {Object} [assetObjects] - Asset objects for creating transactions.
 * @param {string[]} [assetIds] - IDs of assets for which to create transactions.
 * @param {Device[]} [devices] - Devices for which to publish messages.
 * @param {Asset[]} [assets] - Assets for which to publish messages.
 * @returns {Promise<void>}
 * @throws {Error} If there is an error publishing the message.
 */
export const publishMessage = async (
	action:  Action | null | undefined,
	topic: string,
	payload: { assetId?: string; execution: Record<string, any> },
	messagingPolicyId?: string,
	options: {
		qos?: number;
		retain?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	} = {},
	groupTopic?: string,
	assetObjects?: any,
	assetIds?: string[],
	devices?: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null } & {messagingPolicyId?: string} )[],
	assets?: (Asset & { Device?: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null }) })[],
): Promise<void> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // Replace 'your-region' with your AWS region

	try {
		if(groupTopic){
			let modPayload: {actionId: string, actionType: string, payload: { assetId?: string; execution: Record<string, any> }};
			let promises: any[] = [];
if(devices){
			for(let device of devices) {
if(device.messagingPolicyId && device.Assets && action?.id){
				promises.push(createMqttTransaction(action.id, topic, payload, device.messagingPolicyId, device.Assets, options.qos, groupTopic));
			}
}
			}
			modPayload = (await Promise.all(promises))[0]

			const command = new PublishCommand({
				topic,
				payload: Buffer.from(JSON.stringify(modPayload)),
				...options,
			});
			
			await iotDataPlaneClient.send(command);
		}

		else if (devices && messagingPolicyId) {
			let modPayload: {actionId: string, actionType: string, payload: { assetId?: string; execution: Record<string, any> }};
			let transactionAssets: Asset[] = []
if(devices[0].Assets) {
			for(let asset of devices[0].Assets){
				if(assetIds && assetIds.includes(asset.id)) {
					transactionAssets.push(asset)
				}
			}
}
			if(action?.id){
			modPayload = await createMqttTransaction(action.id, topic, payload, messagingPolicyId, transactionAssets, options.qos);
}
			else {
				throw new Error("Action does not exist")
			}
			const command = new PublishCommand({
				topic,
				payload: Buffer.from(JSON.stringify(modPayload)),
				...options,
			});
			await iotDataPlaneClient.send(command);
			serverLogger.info(`Successfully published message to topic: ${topic}`);
		}

		else if(assets && messagingPolicyId && action?.id){
			let modPayload: {actionId: string, actionType: string, payload: { assetId?: string; execution: Record<string, any> }} = await createMqttTransaction(action.id, topic, payload, messagingPolicyId, assets, options.qos, undefined, assetObjects);
			const command = new PublishCommand({
				topic,
				payload: Buffer.from(JSON.stringify(modPayload)),
				...options,
			});
			await iotDataPlaneClient.send(command);
			serverLogger.info(`Successfully published message to topic: ${topic}`);
		}

		else {
			throw new Error("Topic must be in the format of MQTT/deviceId");
		}
	} 
	catch (error) {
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
export const publishToThingsInGroup = async (action: any, topic: string, payload: any, groupName: string): Promise<void> => {
	try {
		let { things } = await listThingsInThingGroup(groupName);

		if (!things || Object.keys(things).length === 0) {
			serverLogger.info(`No things found in group ${groupName}`);
			return;
		}
let devices = await mongo.device.findMany({
			where: {
				id: {
					in: things,
				},
			}
		});
		for (let thingName in things) {
			publishMessage(action, `${topic}/${things[thingName]}`, payload, undefined, { qos: 1, retain: true }, groupName, undefined, undefined, devices);
		}
	} catch (error) {
		console.error(`An error occurred: ${error}`);
		throw error;
	}
};
