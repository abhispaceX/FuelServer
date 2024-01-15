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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3Qtc2hhZG93LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3Qtc2hhZG93LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDBFQU13QztBQUV4QyxxREFBMEQ7QUFDMUQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQWFwRTs7Ozs7Ozs7Ozs7R0FXRztBQUNJLE1BQU0saUJBQWlCLEdBQUcsS0FBSyxFQUFFLFNBQWlCLEVBQUUsT0FBaUMsRUFBZ0IsRUFBRTtJQUM3RyxNQUFNLGtCQUFrQixHQUFHLElBQUksMENBQWtCLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDLDZDQUE2QztJQUUxSCxJQUFJLGFBQWEsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBRTVDLE1BQU0sT0FBTyxHQUFHLElBQUksZ0RBQXdCLENBQUM7UUFDNUMsU0FBUyxFQUFFLFNBQVM7UUFDcEIsT0FBTyxFQUFFLGFBQWE7S0FDdEIsQ0FBQyxDQUFDO0lBRUgsSUFBSSxDQUFDO1FBQ0osTUFBTSxFQUFFLE9BQU8sRUFBRSxHQUFHLE1BQU0sa0JBQWtCLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBRTNELElBQUksT0FBTyxFQUFFLENBQUM7WUFDYiwrRUFBK0U7WUFDL0UsTUFBTSxjQUFjLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLFdBQVcsRUFBRSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1lBQ3JFLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBDQUEwQyxTQUFTLEVBQUUsQ0FBQyxDQUFDO1lBQ3pFLE9BQU8sY0FBYyxDQUFDO1FBQ3ZCLENBQUM7YUFBTSxDQUFDO1lBQ1AsMkJBQVksQ0FBQyxJQUFJLENBQUMsOEJBQThCLFNBQVMsNkJBQTZCLENBQUMsQ0FBQztZQUN4RixPQUFPLElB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