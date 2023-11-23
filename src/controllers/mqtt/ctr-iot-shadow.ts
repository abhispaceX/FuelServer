import { GetRetainedMessageCommand, GetThingShadowCommand, IoTDataPlaneClient, PublishCommand, UpdateThingShadowCommand } from "@aws-sdk/client-iot-data-plane";
import { Request, Response } from "express";

import AWS from "aws-sdk";
import { listThingsInThingGroup } from "./ctr-iot-thing";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { createOneAction, createOneConnection, createOneMessagingPolicy, createOneTransaction, readManyAsset, readManyParameter, readOneDevice, readOneItem, readOneItemType, readOneParameter, updateOneTransaction } from "../../data/services";
import {mongo} from "../../data/prisma"

interface UpdateThingShadowPayload {
	state: {
		desired?: {
			[key: string]: any
		},
		reported?: {
			[key: string]: any
		}
	}
}

/**
 * Update the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
export const updateThingShadow = async (thingName: string, payload: UpdateThingShadowPayload): Promise<Record<string, any> | null> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({region: "ap-south-1"}); // replace 'your-region' with your AWS region

	let payloadString = JSON.stringify(payload)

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
export const getThingShadow = async (thingName: string): Promise<Record<string, any> | null> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({region: "ap-south-1"}); // replace 'your-region' with your AWS region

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
	const iotDataPlaneClient = new IoTDataPlaneClient({region: "ap-south-1"});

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
 * Publish a message to a specific MQTT topic.
 *
 * @param {string} topic - The MQTT topic to which to publish the message.
 * @param {string} message - The message to publish.
 * @param {object} options - Additional publish options.
 * @returns {Promise<void>} - A Promise that resolves if the message was successfully published.
 */
export const publishMessage = async (
	topic: string,
	message: string,
	options: {
		qos?: number;
		retain?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	} = {}
): Promise<void> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({region: "ap-south-1"}); // Replace 'your-region' with your AWS region

	const command = new PublishCommand({
		topic,
		payload: Buffer.from(message),
		...options,
	});

	try {
		let device = await readOneDevice({
			device: {
				where: {
					id: topic,
				},
				select: {
					communicationPolicyId: true,
					itemId: true,
				}
			}
		})
		if(!device){
			throw new Error("No Device found on provided Topic")
		}
		let assets = await readManyAsset({
			asset: {
				where: {
					deviceId: topic,
				},
				select: {
					id: true,
				}
			}
		})
		let item = await readOneItem({
			item: {
				where:{
					id: device?.itemId
				},
				select: {
					itemTypeId: true
				}
			}
		})
		let itemType = await readOneItemType({
			itemType: {
				where: {
					id: item?.itemTypeId
				},
				select: {
					attributeIds: true
				}
			}
		})
		let parameters : any = []
		if(itemType?.attributeIds){
			for(let i=0; i<itemType?.attributeIds.length; i++){
				let parameter = await readOneParameter({
					parameter: {
						where: {
							id: itemType.attributeIds[i]
						},
						select: {
							name: true
						}
					}
				})
				parameters.push(parameter)
			}
		}
		let messageJson = JSON.parse(message)
		let messageJsonAssets = Object.keys(messageJson)
		for(let messageJsonAsset of messageJsonAssets){
			let isAssetExist = false
			for(let asset of assets){
				if(asset.id === messageJsonAsset){
					isAssetExist = true
					let messageJsonParameters = Object.keys(messageJson[messageJsonAsset])
					for(let messageJsonParameter of messageJsonParameters){
						let isParameterExist = false
						for(let parameter of parameters) {
							if(messageJsonParameter==="status"){ //parameter.name
								isParameterExist = true
								if(parameter.type === "STRING" && typeof messageJson[messageJsonAsset][messageJsonParameter] == "string"){
									if(!parameter.type.values.include(messageJson[messageJsonAsset][messageJsonParameter])) {
										throw new Error("Parameter value does not match")
									}
								}
								else if((parameter.type === "INTEGER" || parameter.type === "FLOAT") && typeof messageJson[messageJsonAsset][messageJsonParameter] == "number"){
									if(!parameter.type.values.include(messageJson[messageJsonAsset][messageJsonParameter])) {
										throw new Error("Parameter value does not match")
									}
								}
								else if(parameter.type === "BOOLEAN" && typeof messageJson[messageJsonAsset][messageJsonParameter] == "boolean"){
									if(!parameter.type.values.include(messageJson[messageJsonAsset][messageJsonParameter])) {
										throw new Error("Parameter value does not match")
									}
								}
								else if((parameter.type === "INTEGER_RANGE" || parameter.type === "FLOAT_RANGE") && typeof messageJson[messageJsonAsset][messageJsonParameter] == "number"){
									if(!parameter.type.values.include(messageJson[messageJsonAsset][messageJsonParameter])) {
										throw new Error("Parameter value does not match")
									}
								}
								else {
									throw new Error("Parameter type does not match")
								}
								break
							}
						}
						if(!isParameterExist){
							throw new Error("No parameter found on provided message")
						}
					}
					break
				}
			}
			if(!isAssetExist){
				throw new Error("No asset found on provided message")
			}
		}
		await iotDataPlaneClient.send(command);
		mongo.$transaction (async(tx) => {
			let transaction = await createOneTransaction({
				transaction: {
					data: {
						topic: topic,
						payload: message,
						QOS: options.qos,
						messagingPolicyId: "655f2bbe52f25a6ea4dc645d"
					}
				}
			})
			let action = await createOneAction({
				action: {
					data: {
						actionType: "COMMAND",
						transactionIds: [transaction.id],
						status: true,
						isUserGenerated: true,
						isautomated: false
					}
				}
			})
	
			//only supports for one asset
			let connection = await createOneConnection({
				connection: {
					data: {
						assetId: messageJsonAssets[0],
						connectionString: "",
						initiationTime: new Date(),
						bootActionId: action.id,
						deviceId: topic
					}
				}
			})
			transaction = await updateOneTransaction({
				transaction: {
					where: {
						id: transaction.id
					},
					data: {
						actionId: action.id
					}
				}
			})
		})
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
export const publishToThingsInGroup = async (groupName: string, topic: string, message: string): Promise<void> => {
	try {
		let {things} = await listThingsInThingGroup(groupName);

		if (!things || Object.keys(things).length === 0) {
			serverLogger.info(`No things found in group ${groupName}`);
			return;
		}
		for (let thingName in things) {
			publishMessage(`${topic}/${things[thingName]}`, message, {qos: 1, retain: true}  )
		}

	} catch (error) {
		console.error(`An error occurred: ${error}`);
		throw error;
	}
};
