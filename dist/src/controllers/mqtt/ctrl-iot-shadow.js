"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishToThingsInGroup = exports.publishMessage = exports.getRetainedMessage = exports.getThingShadow = exports.updateThingShadow = void 0;
const client_iot_data_plane_1 = require("@aws-sdk/client-iot-data-plane");
const ctrl_iot_thing_1 = require("./ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
    let payloadString = JSON.stringify(payload);
    const command = new client_iot_data_plane_1.UpdateThingShadowCommand({
        thingName: thingName,
        payload: payloadString,
    });
    try {
        const { payload } = await iotDataPlaneClient.send(command);
        if (payload) {
            // The payload is a DataView. Convert it to a string and then parse it as JSON.
            const shadowDocument = JSON.parse(new TextDecoder().decode(payload));
            serverLogger_1.serverLogger.info(`Successfully updated shadow for thing: ${thingName}`);
            return shadowDocument;
        }
        else {
            serverLogger_1.serverLogger.warn(`Shadow document for thing '${thingName}' not updated or undefined.`);
            return null;
        }
    }
    catch (error) {
        serverLogger_1.serverLogger.error(`Error updating shadow for thing '${thingName}'`);
        throw error;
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
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({ region: "ap-south-1" }); // replace 'your-region' with your AWS region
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
        serverLogger_1.serverLogger.error(`Error fetching shadow for thing '${thingName}'`);
        throw error;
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
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({ region: "ap-south-1" });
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
        serverLogger_1.serverLogger.error(`Error fetching retained message for topic '${topic}'`);
        throw error;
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
        const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({ region: "ap-south-1" }); // Replace 'your-region' with your AWS region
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
        throw error;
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
        console.error(`An error occurred: ${error}`);
        throw error;
    }
};
exports.publishToThingsInGroup = publishToThingsInGroup;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3Qtc2hhZG93LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3Qtc2hhZG93LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDBFQU13QztBQUV4QyxxREFBMEQ7QUFDMUQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQWFwRTs7Ozs7Ozs7Ozs7R0FXRztBQUNJLE1BQU0saUJBQWlCLEdBQUcsS0FBSyxFQUFFLFNBQWlCLEVBQUUsT0FBaUMsRUFBZ0IsRUFBRTtJQUM3RyxNQUFNLGtCQUFrQixHQUFHLElBQUksMENBQWtCLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDLDZDQUE2QztJQUUxSCxJQUFJLGFBQWEsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBRTVDLE1BQU0sT0FBTyxHQUFHLElBQUksZ0RBQXdCLENBQUM7UUFDNUMsU0FBUyxFQUFFLFNBQVM7UUFDcEIsT0FBTyxFQUFFLGFBQWE7S0FDdEIsQ0FBQyxDQUFDO0lBRUgsSUFBSTtRQUNILE1BQU0sRUFBRSxPQUFPLEVBQUUsR0FBRyxNQUFNLGtCQUFrQixDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUUzRCxJQUFJLE9BQU8sRUFBRTtZQUNaLCtFQUErRTtZQUMvRSxNQUFNLGNBQWMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksV0FBVyxFQUFFLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7WUFDckUsMkJBQVksQ0FBQyxJQUFJLENBQUMsMENBQTBDLFNBQVMsRUFBRSxDQUFDLENBQUM7WUFDekUsT0FBTyxjQUFjLENBQUM7U0FDdEI7YUFBTTtZQUNOLDJCQUFZLENBQUMsSUFBSSxDQUFDLDhCQUE4QixTQUFTLDZCQUE2QixDQUFDLENBQUM7WUFDeEYsT0FBTyxJQUFJLENBQUM7U0FDWjtLQUNEO0lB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