import {
	GetRetainedMessageCommand,
	GetThingShadowCommand,
	IoTDataPlaneClient,
	PublishCommand,
	UpdateThingShadowCommand,
} from "@aws-sdk/client-iot-data-plane";

import { listThingsInThingGroup } from "./ctrl-iot-thing";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { ErrorCodes, ServerError } from "../../middleware/errors/errorHandler";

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

	const nullPayload: any = {
		state: {
			desired: null,
		},
	};

	let nullPayloadString = JSON.stringify(nullPayload)
	let payloadString = JSON.stringify(payload);

	const nullCommand = new UpdateThingShadowCommand({
		thingName: thingName,
		payload: nullPayloadString,
	});

	const command = new UpdateThingShadowCommand({
		thingName: thingName,
		payload: payloadString,
	});

	try {
		await iotDataPlaneClient.send(nullCommand);
		const { payload } = await iotDataPlaneClient.send(command);

		if (payload) {
			// The payload is a DataView. Convert it to a string and then parse it as JSON.
			const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
			serverLogger.info(`Successfully updated shadow for thing: ${thingName}`, {});
			return shadowDocument;
		} else {
			serverLogger.warn(`Shadow document for thing '${thingName}' not updated or Undefined.`);
			return null;
		}
	} catch (error) {
		throw new ServerError(`Error updating shadow for thing '${thingName}'`, ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);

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
		throw new ServerError(`Error fetching shadow for thing '${thingName}'`, ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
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
		throw new ServerError(`Error fetching retained message for topic '${topic}'`, ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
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
 * @param {Object} [componentObjects] - Component objects for creating transactions.
 * @param {string[]} [componentIds] - IDs of components for which to create transactions.
 * @param {Device[]} [devices] - Devices for which to publish messages.
 * @param {Component[]} [components] - Components for which to publish messages.
 * @returns {Promise<void>}
 * @throws {Error} If there is an error publishing the message.
 */
export const publishMessage = async (
	topic: string,
	payload: { transactionId: string, payload: Record<string, any>, actionType?: string },
	options: {
		qos?: number,
		retain?: boolean,
		userProperties?: string,
		contentType?: string,
		responseTopic?: string,
		correlationData?: string,
		messageExpiry?: number,
	} = {}
): Promise<any> => {
	try {
		const iotDataPlaneClient = new IoTDataPlaneClient({ region: "ap-south-1" }); // Replace 'your-region' with your AWS region
		const command = new PublishCommand({
			topic,
			payload: Buffer.from(JSON.stringify(payload)),
			...options,
		});
		serverLogger.info(`Successfully published message to topic: ${topic}`);
		let publish = await iotDataPlaneClient.send(command);
		return publish
	} 
	catch (error) {
		serverLogger.error(`Error publishing message to topic '${topic}'`);
		throw new ServerError(`Error publishing message to topic '${topic}'`, ErrorCodes.FAILED_TO_PUBLISH, {}, error);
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
export const publishToThingsInGroup = async (topic: string, payload: any, groupName: string): Promise<void> => {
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
			},
		});
		for (let thingName in things) {
			publishMessage(`${topic}/${things[thingName]}`, payload, { qos: 1, retain: true });
		}
	} catch (error) {
		throw new ServerError(`Error publishing message to group topics '${topic}'`, ErrorCodes.FAILED_TO_PUBLISH, {}, error);
	}
};
