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
import { forEach, includes } from "lodash";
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

const createMqttTransaction = async (
	actionId: string,
	topic: string,
	payload: any,
	messagingPolicyId: string,
	assets: any,
	qos?: number | undefined,
	groupTopic?: string,
	assetObjects?: any,
): Promise<any> => {
	try{
	let transactions: string[] = [];

		if(groupTopic || !assetObjects){
			for (let asset of assets) {
				let transaction = await mongo.transaction.create({data: {
						topic: topic,
						payload: payload[0],
						QOS: qos,
						messagingPolicyId: messagingPolicyId || "",
						actionId: actionId,
						assetId: asset.id,
					},
				});
				transactions.push(transaction.id);
			}
		}
		else {
			for (let asset of assets) {
				let transaction = await mongo.transaction.create({data: {
						topic: topic,
						payload: {"execution": assetObjects[0][asset.id]},
						QOS: qos,
						messagingPolicyId: messagingPolicyId || "",
						actionId: actionId,
						assetId: asset.id,
					},
				});
				transactions.push(transaction.id);
			}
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
		
		let modPayload: any = {};
		modPayload.actionId = actionId;
		modPayload.actionType = action.actionType;
		modPayload.payload = payload;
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
export const publishMessage = async (
	action: any,
	topic: string,
	payload: any,
	messagingPolicyId: string,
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
	devices?: any,
	assets?: any,
): Promise<void> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // Replace 'your-region' with your AWS region

	try {
		if(groupTopic){
			let modPayload;
			let promises: any[] = [];
			for(let device of devices) {
				promises.push(createMqttTransaction(action.id, topic, payload, device.messagingPolicyId, device.Assets, options.qos, groupTopic));
			}
			modPayload = (await Promise.all(promises))[0]

			const command = new PublishCommand({
				topic,
				payload: Buffer.from(JSON.stringify(modPayload)),
				...options,
			});
			
			await iotDataPlaneClient.send(command);
		}

		else if (devices) {
			let modPayload: any;
			let transactionAssets: any = []
			for(let asset of devices[0].Assets){
				if(assetIds && assetIds.includes(asset.id)) {
					transactionAssets.push(asset)
				}
			}
			modPayload = await createMqttTransaction(action.id, topic, payload, messagingPolicyId, transactionAssets, options.qos);
			const command = new PublishCommand({
				topic,
				payload: Buffer.from(JSON.stringify(modPayload)),
				...options,
			});
			await iotDataPlaneClient.send(command);
			serverLogger.info(`Successfully published message to topic: ${topic}`);
		}

		else if(assets) {
			let modPayload = await createMqttTransaction(action.id, topic, payload, messagingPolicyId, assets, options.qos, undefined, assetObjects);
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
export const publishToThingsInGroup = async (action: any, groupName: string, topic: string, payload: any,): Promise<void> => {
	try {
		let { things } = await listThingsInThingGroup(groupName);

		if (!things || Object.keys(things).length === 0) {
			serverLogger.info(`No things found in group ${groupName}`);
			return;
		}
		for (let thingName in things) {
			//publishMessage(action, thingName, `${topic}/${things[thingName]}`, payload, { qos: 1, retain: true });
		}
	} catch (error) {
		console.error(`An error occurred: ${error}`);
		throw error;
	}
};
