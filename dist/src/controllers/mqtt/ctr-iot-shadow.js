"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishToThingsInGroup = exports.publishMessage = exports.getRetainedMessage = exports.getThingShadow = void 0;
const client_iot_data_plane_1 = require("@aws-sdk/client-iot-data-plane");
const ctr_iot_thing_1 = require("./ctr-iot-thing");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Fetch the shadow document for a given AWS IoT thing.
 *
 * @param {string} thingName - The name of the IoT thing whose shadow you want to fetch.
 * @returns {Promise<Record<string, any> | null>} - Returns the shadow document as a JavaScript object, or null if not found.
 */
const getThingShadow = async (thingName) => {
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({}); // replace 'your-region' with your AWS region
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
 * Fetch a retained message for a given topic.
 *
 * @param {string} topic - The MQTT topic for which to fetch the retained message.
 * @returns {Promise<Object | null>} - Returns the retained message as a string, or null if not found.
 */
const getRetainedMessage = async (topic) => {
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({});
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
const publishMessage = async (topic, message, options = {}) => {
    const iotDataPlaneClient = new client_iot_data_plane_1.IoTDataPlaneClient({}); // Replace 'your-region' with your AWS region
    const command = new client_iot_data_plane_1.PublishCommand({
        topic,
        payload: Buffer.from(message),
        ...options,
    });
    try {
        await iotDataPlaneClient.send(command);
        serverLogger_1.serverLogger.info(`Successfully published message to topic: ${topic}`);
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
const publishToThingsInGroup = async (groupName, topic, message) => {
    try {
        let { things } = await (0, ctr_iot_thing_1.listThingsInThingGroup)(groupName);
        if (!things || Object.keys(things).length === 0) {
            serverLogger_1.serverLogger.info(`No things found in group ${groupName}`);
            return;
        }
        for (let thingName in things) {
            (0, exports.publishMessage)(`${topic}/${things[thingName]}`, message, { qos: 1, retain: true });
        }
    }
    catch (error) {
        console.error(`An error occurred: ${error}`);
        throw error;
    }
};
exports.publishToThingsInGroup = publishToThingsInGroup;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC1zaGFkb3cuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHItaW90LXNoYWRvdy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSwwRUFBc0k7QUFJdEksbURBQXlEO0FBQ3pELHVFQUFvRTtBQUVwRTs7Ozs7R0FLRztBQUNJLE1BQU0sY0FBYyxHQUFHLEtBQUssRUFBRSxTQUFpQixFQUF1QyxFQUFFO0lBQzlGLE1BQU0sa0JBQWtCLEdBQUcsSUFBSSwwQ0FBa0IsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLDZDQUE2QztJQUVwRyxNQUFNLE9BQU8sR0FBRyxJQUFJLDZDQUFxQixDQUFDO1FBQ3pDLFNBQVMsRUFBRSxTQUFTO0tBQ3BCLENBQUMsQ0FBQztJQUVILElBQUk7UUFDSCxNQUFNLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7UUFFM0QsSUFBSSxPQUFPLEVBQUU7WUFDWiwrRUFBK0U7WUFDL0UsTUFBTSxjQUFjLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLFdBQVcsRUFBRSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1lBQ3JFLDJCQUFZLENBQUMsSUFBSSxDQUFDLDBDQUEwQyxTQUFTLEVBQUUsQ0FBQyxDQUFDO1lBQ3pFLE9BQU8sY0FBYyxDQUFDO1NBQ3RCO2FBQU07WUFDTiwyQkFBWSxDQUFDLElBQUksQ0FBQyw4QkFBOEIsU0FBUywyQkFBMkIsQ0FBQyxDQUFDO1lBQ3RGLE9BQU8sSUFBSSxDQUFDO1NBQ1o7S0FDRDtJQUFDLE9BQU8sS0FBSyxFQUFFO1FBQ2YsMkJBQVksQ0FBQyxLQUFLLENBQUMsb0NBQW9DLFNBQVMsR0FBRyxDQUFDLENBQUM7UUFDckUsTUFBTSxLQUFLLENBQUM7S0FDWjtBQUNGLENBQUMsQ0FBQztBQXZCVyxRQUFBLGNBQWMsa0JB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