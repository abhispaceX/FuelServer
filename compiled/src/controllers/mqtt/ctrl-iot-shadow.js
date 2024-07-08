"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishToThingsInGroup = exports.publishMessage = exports.getRetainedMessage = exports.getThingShadow = exports.updateThingShadow = void 0;
const client_iot_data_plane_1 = require("@aws-sdk/client-iot-data-plane");
const ctrl_iot_thing_1 = require("./ctrl-iot-thing");
const prisma_1 = require("../../core/prisma");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
let credentials;
if (process.env.NODE_ENV === 'production') {
    credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    };
}
const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: credentials
});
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
const updateThingShadow = async (thingName, payload) => {
    const nullPayload = {
        state: {
            desired: null,
        },
    };
    let nullPayloadString = JSON.stringify(nullPayload);
    let payloadString = JSON.stringify(payload);
    const nullCommand = new client_iot_data_plane_1.UpdateThingShadowCommand({
        thingName: thingName,
        payload: nullPayloadString,
    });
    const command = new client_iot_data_plane_1.UpdateThingShadowCommand({
        thingName: thingName,
        payload: payloadString,
    });
    try {
        await iotDataPlaneClient.send(nullCommand);
        const { payload } = await iotDataPlaneClient.send(command);
        if (payload) {
            // The payload is a DataView. Convert it to a string and then parse it as JSON.
            const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
            serverLogger_1.serverLogger.info(`Successfully updated shadow for thing: ${thingName}`);
            return shadowDocument;
        }
        else {
            serverLogger_1.serverLogger.warn(`Shadow document for thing '${thingName}' not updated or Undefined.`);
            return null;
        }
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error updating shadow for thing '${thingName}'`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DATA_IN_AWS, {}, error);
    }
};
exports.updateThingShadow = updateThingShadow;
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
const getThingShadow = async (thingName) => {
    const command = new client_iot_data_plane_1.GetThingShadowCommand({
        thingName: thingName,
    });
    try {
        const { payload } = await iotDataPlaneClient.send(command);
        if (payload) {
            // The payload is a DataView. Convert it to a string and then parse it as JSON.
            const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
            serverLogger_1.serverLogger.info(`Successfully fetched shadow for thing: ${thingName}`);
            return shadowDocument;
        }
        else {
            serverLogger_1.serverLogger.warn(`Shadow document for thing '${thingName}' not found or undefined.`);
            return null;
        }
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error fetching shadow for thing '${thingName}'`, errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
};
exports.getThingShadow = getThingShadow;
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
const getRetainedMessage = async (topic) => {
    const command = new client_iot_data_plane_1.GetRetainedMessageCommand({ topic });
    try {
        const retainedMessage = await iotDataPlaneClient.send(command);
        if (retainedMessage) {
            serverLogger_1.serverLogger.info(`Successfully fetched retained message for topic: ${topic}`);
            return retainedMessage; // Assuming payload is a Buffer
        }
        else {
            serverLogger_1.serverLogger.warn(`No retained message found for topic '${topic}'.`);
            return null;
        }
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error fetching retained message for topic '${topic}'`, errorHandler_1.ErrorCodes.FAILED_TO_GET_DATA_FROM_AWS, {}, error);
    }
};
exports.getRetainedMessage = getRetainedMessage;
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
const publishMessage = async (topic, payload, options = {}) => {
    try {
        const command = new client_iot_data_plane_1.PublishCommand({
            topic,
            payload: Buffer.from(JSON.stringify(payload)),
            ...options,
        });
        serverLogger_1.serverLogger.info(`Successfully published message to topic: ${topic}`);
        let publish = await iotDataPlaneClient.send(command);
        return publish;
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error publishing message to topic '${topic}'`);
        throw new errorHandler_1.ServerError(`Error publishing message to topic '${topic}'`, errorHandler_1.ErrorCodes.FAILED_TO_PUBLISH, {}, error);
    }
};
exports.publishMessage = publishMessage;
/**
 * Publishes a message to all things within a specific AWS IoT Thing Group.
 *
 * @param {string} groupName - The name of the Thing Group.
 * @param {string} topic - The MQTT topic to publish to.
 * @param {string} message - The message to publish.
 * @param {string} region - The AWS region.
 * @returns {Promise<void>}
 */
const publishToThingsInGroup = async (topic, payload, groupName) => {
    try {
        let { things } = await (0, ctrl_iot_thing_1.listThingsInThingGroup)(groupName);
        if (!things || Object.keys(things).length === 0) {
            serverLogger_1.serverLogger.info(`No things found in group ${groupName}`);
            return;
        }
        let devices = await prisma_1.mongo.device.findMany({
            where: {
                id: {
                    in: things,
                },
            },
        });
        for (let thingName in things) {
            (0, exports.publishMessage)(`${topic}/${things[thingName]}`, payload, { qos: 1, retain: true });
        }
    }
    catch (error) {
        throw new errorHandler_1.ServerError(`Error publishing message to group topics '${topic}'`, errorHandler_1.ErrorCodes.FAILED_TO_PUBLISH, {}, error);
    }
};
exports.publishToThingsInGroup = publishToThingsInGroup;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3Qtc2hhZG93LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3Qtc2hhZG93LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDBFQU13QztBQUV4QyxxREFBMEQ7QUFDMUQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSx1RUFBK0U7QUFhL0UsSUFBSSxXQUE4QyxDQUFDO0FBRW5ELElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDM0MsV0FBVyxHQUFHO1FBQ2IsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsaUJBQWlCLElBQUksRUFBRTtRQUNoRCxlQUFlLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsSUFBSSxFQUFFO0tBQ3hELENBQUM7QUFDSCxDQUFDO0FBRUQsTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBDQUFrQixDQUFDO0lBQ2pELE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtJQUN0QyxXQUFXLEVBQUUsV0FBVztDQUN4QixDQUFDLENBQUM7QUFFSDs7Ozs7Ozs7Ozs7R0FXRztBQUNJLE1BQU0saUJBQWlCLEdBQUcsS0FBSyxFQUFFLFNBQWlCLEVBQUUsT0FBaUMsRUFBZ0IsRUFBRTtJQUU3RyxNQUFNLFdBQVcsR0FBUTtRQUN4QixLQUFLLEVBQUU7WUFDTixPQUFPLEVBQUUsSUFBSTtTQUNiO0tBQ0QsQ0FBQztJQUVGLElBQUksaUJBQWlCLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxXQUFXLENBQUMsQ0FBQTtJQUNuRCxJQUFJLGFBQWEsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBRTVDLE1BQU0sV0FBVyxHQUFHLElBQUksZ0RBQXdCLENBQUM7UUFDaEQsU0FBUyxFQUFFLFNBQVM7UUFDcEIsT0FBTyxFQUFFLGlCQUFpQjtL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