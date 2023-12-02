import { GetRetainedMessageCommand, GetThingShadowCommand, IoTDataPlaneClient, PublishCommand, UpdateThingShadowCommand } from "@aws-sdk/client-iot-data-plane";
import { Request, Response } from "express";

import AWS from "aws-sdk";
import { listThingGroups, listThingTypes, listThings, listThingsInThingGroup } from "./ctr-iot-thing";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { createOneAction, createOneMessagingPolicy, createOneTransaction, readManyAsset, readManyParameter, readOneAsset, readOneCommunicationPolicy, readOneItemConfiguration, readOneDevice, readOneItem, readOneItemType, readOneParameter, updateOneAsset, updateOneTransaction, updateOneAction } from "../../data/services";
import {mongo} from "../../data/prisma"
import { includes } from 'lodash';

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

const verifyParameter = (parameters: {name: string, type: string, value: Object}[], message: string) => {
	let messageJson = JSON.parse(message)
				let messageJsonParameters = Object.keys(messageJson)
				for(let messageJsonParameter of messageJsonParameters){
					let isParameterExist = false
					for(let parameter of parameters) {
						if(messageJsonParameter===parameter.name){ //parameter.name
							isParameterExist = true
							let values: any = parameter.value
							if(parameter.type === "STRING" && typeof messageJson[messageJsonParameter] == "string"){
								let variable = messageJson[messageJsonParameter]
								if(!values.includes(variable)) {
									throw new Error("Parameter value does not match")
								}
							}
							else if((parameter.type === "INTEGER" || parameter.type === "FLOAT") && typeof messageJson[messageJsonParameter] == "number"){
								if(!values.includes(messageJson[messageJsonParameter])) {
									throw new Error("Parameter value does not match")
								}
							}
							else if(parameter.type === "BOOLEAN" && typeof messageJson[messageJsonParameter] == "boolean"){
								if(!values.includes(messageJson[messageJsonParameter])) {
									throw new Error("Parameter value does not match")
								}
							}
							else if((parameter.type === "INTEGER_RANGE" || parameter.type === "FLOAT_RANGE") && typeof messageJson[messageJsonParameter] == "number"){
								if(!(values.min<=messageJson[messageJsonParameter] && values.max>=messageJson[messageJsonParameter])) {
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
}

const createAction = async (topic: string, message: string, messagingPolicyId:string, assetIds: string[], qos?: number | undefined): Promise<void> => {
	await mongo.$transaction (async(tx) => {

		

		let action = await createOneAction({
			action: {
				data: {
					actionType: "COMMAND",
					status: true,
					isUserGenerated: true,
					isautomated: false,
					assetIds: assetIds
				}
			}
		})
	
		let transactions: string[] = []

		for(let assetId of assetIds){
			let transaction = await createOneTransaction({
				transaction: {
					data: {
						topic: topic,
						payload: message,
						QOS: qos,
						messagingPolicyId: messagingPolicyId || "",
						actionId: action.id,
						assetId: assetId
					}
				}
			})
			transactions.push(transaction.id)
		}
		action = await updateOneAction({
			action: {
				where: {
					id: action.id
				},
				data: {
					transactionIds: transactions
				}
			}
		})
	})
}

const getParameters = async (thingId: string, assetIds?: string[], returnAsset?: boolean): Promise<[Object[], string | undefined, Object[] | undefined] | null> => {

	let device: {communicationPolicyId: string, Assets?:[{id: string}]}|null = await readOneDevice({
		device: {
			where: {
				id: thingId,
			},
			select: {
				communicationPolicyId: true,
				Assets: {
					select: {
						id: true,
					}
				}
			}
		}
	})
	if(!device){
		throw new Error("Provided device does not exist")
	}
	else if (device.Assets && assetIds){
		for(let asset of device.Assets) {
			let isAssetExist = false
			for(let assetId of assetIds){
				if(asset.id === assetId){
					isAssetExist = true
					break
				}
			}
			if(!isAssetExist){
				throw new Error("Provided device has no asset")
			}
		}
	}
	
	let messagingPolicy = await mongo.messagingPolicy.findFirst({
		where:{
			customMessageId: device?.communicationPolicyId
		},
		select: {
			id: true,
		}
	})
	let parameters =  await readManyParameter({
		parameter: {
			where: {
				messagingPolicyIds: {
					has: messagingPolicy?.id
				}
			},
			select: {
				name: true,
				type: true,
				value: true
			}
		}
	})
	if(returnAsset==true){
		return [parameters, messagingPolicy?.id, device?.Assets]
	}
	return [parameters, messagingPolicy?.id, undefined]
}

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
		if(topic.includes("thing/id/")){
			let topicList = topic.split("/")
			if(topicList.length==4){
				let assetId = topicList[3]
				let thingId = topicList[2]

				let result: any = await getParameters(thingId, [assetId])

				let parameters: any = result[0]
				let messagingPolicyId: string = result[1]

				
				verifyParameter(parameters, message)
				await createAction(topic, message, messagingPolicyId, [assetId], options.qos)
				
				await iotDataPlaneClient.send(command);
			}
			else{
				let thingId = topicList[2]

				let messageJson = JSON.parse(message)
				let messageJsonAssets = Object.keys(messageJson)
				let result: any = await getParameters(thingId, messageJsonAssets)
				let parameters: any = result[0]
				let messagingPolicyId: string = result[1]
				verifyParameter(parameters, message)
				await createAction(topic, message, messagingPolicyId, messageJsonAssets, options.qos)
				await iotDataPlaneClient.send(command);				
			}
		}

		else if(topic.includes("thing/group/") || topic.includes("thing/type/")) {
			let thingGroupName = topic.split("/")[2]
			let thingGroups = await listThingGroups({})
			if(thingGroups.thingGroups){
				let assets: string[] = []
				let messagingPolicyId: string = ""
				for(let thingGroup of thingGroups.thingGroups){
					if(thingGroup.groupName == thingGroupName){
						let things = await listThingsInThingGroup(thingGroupName, 100)
						
						if(things?.things){
							for(let thing of things.things){
								let result: any = await getParameters(thing, undefined ,true)

								let parameters: any = result[0]
								messagingPolicyId = result[1]
								assets.push(result[2])
								verifyParameter(parameters, message)
								
							}
							await createAction(topic, message, messagingPolicyId, assets, options.qos)
							await iotDataPlaneClient.send(command);
						}
					}
				}
			}
			else {
				throw new Error("thingGroupName is Invalid")
			}
		}
		else {
			throw new Error("Topic is Invalid")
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
