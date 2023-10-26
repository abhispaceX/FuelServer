import { GetRetainedMessageCommand, GetThingShadowCommand, IoTDataPlaneClient, PublishCommand } from "@aws-sdk/client-iot-data-plane";
import { Request, Response } from "express";

import AWS from "aws-sdk";
import { serverLogger } from "../../middleware/logger/serverLogger";

/**
 * Fetch the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
export const getThingShadow = async (thingName: string): Promise<Record<string, any> | null> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({}); // replace 'your-region' with your AWS region

	const command = new GetThingShadowCommand({
		thingName: thingName,
	});

	try {
		const { payload } = await iotDataPlaneClient.send(command);

		if (payload) {
			// The payload is a DataView. Convert it to a string and then parse it as JSON.
			const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
			console.log(`Successfully fetched shadow for thing: ${thingName}`);
			return shadowDocument;
		} else {
			console.warn(`Shadow document for thing '${thingName}' not found or undefined.`);
			return null;
		}
	} catch (error) {
		console.error(`Error fetching shadow for thing '${thingName}':`, error);
		throw new Error(`Unable to fetch thing shadow: ${error.message}`);
	}
};

/**
 * Fetch a retained message for a given topic.
 *
 * @param {string} topic - The MQTT topic for which to fetch the retained message.
 * @returns {Promise<Object | null>} - Returns the retained message as a string, or null if not found.
 */
export const getRetainedMessage = async (topic: string): Promise<Object | null> => {
	const iotDataPlaneClient = new IoTDataPlaneClient({});

	const command = new GetRetainedMessageCommand({ topic });

	try {
		const retainedMessage = await iotDataPlaneClient.send(command);

		if (retainedMessage) {
			console.log(`Successfully fetched retained message for topic: ${topic}`);
			return retainedMessage; // Assuming payload is a Buffer
		} else {
			console.warn(`No retained message found for topic '${topic}'.`);
			return null;
		}
	} catch (error) {
		console.error(`Error fetching retained message for topic '${topic}':`, error);
		throw new Error(`Unable to fetch retained message: ${error.message}`);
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
	const iotDataPlaneClient = new IoTDataPlaneClient({}); // Replace 'your-region' with your AWS region

	const command = new PublishCommand({
		topic,
		payload: Buffer.from(message),
		...options,
	});

	try {
		await iotDataPlaneClient.send(command);
		console.log(`Successfully published message to topic: ${topic}`);
	} catch (error) {
		console.error(`Error publishing message to topic '${topic}':`, error);
		throw new Error(`Unable to publish message: ${error.message}`);
	}
};


