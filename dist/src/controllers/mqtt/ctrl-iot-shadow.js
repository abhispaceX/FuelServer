"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishToThingsInGroup = exports.publishMessage = exports.getRetainedMessage = exports.getThingShadow = exports.updateThingShadow = void 0;
const client_iot_data_plane_1 = require("@aws-sdk/client-iot-data-plane");
const ctrl_iot_thing_1 = require("./ctrl-iot-thing");
const prisma_1 = require("../../core/prisma");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3Qtc2hhZG93LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3Qtc2hhZG93LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDBFQU13QztBQUV4QyxxREFBMEQ7QUFDMUQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSx1RUFBK0U7QUFhL0U7Ozs7Ozs7Ozs7O0dBV0c7QUFDSSxNQUFNLGlCQUFpQixHQUFHLEtBQUssRUFBRSxTQUFpQixFQUFFLE9BQWlDLEVBQWdCLEVBQUU7SUFDN0csTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBDQUFrQixDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQyw2Q0FBNkM7SUFFMUgsTUFBTSxXQUFXLEdBQVE7UUFDeEIsS0FBSyxFQUFFO1lBQ04sT0FBTyxFQUFFLElBQUk7U0FDYjtLQUNELENBQUM7SUFFRixJQUFJLGlCQUFpQixHQUFHLElBQUksQ0FBQyxTQUFTLENBQUMsV0FBVyxDQUFDLENBQUE7SUFDbkQsSUFBSSxhQUFhLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUU1QyxNQUFNLFdBQVcsR0FBRyxJQUFJLGdEQUF3QixDQUFDO1FBQ2hELFNBQVMsRUFBRSxTQUFTO1FBQ3BCLE9BQU8sRUFBRSxpQkFBaUI7S0FDMUIsQ0FBQyxDQUFDO0lBRUgsTUFBTSxPQUFPLEdBQUcsSUFBSSxnREFBd0IsQ0FBQztRQUM1QyxTQUFTLEVBQUUsU0FBUztRQUNwQixPQUFPLEVBQUUsYUFBYTtLQUN0QixDQUFDLENBQUM7SUFFSCxJQUFJLENBQUM7UUFDSixNQUFNLGtCQUFrQixDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUMzQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7UUFFM0QsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNiLCtFQUErRTtZQUMvRSxNQUFNLGNBQWMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksV0FBVyxFQUFFLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7WUFDckUsMkJBQVksQ0FBQyxJQUFJLENBQUMsMENBQTBDLFNBQVMsRUFBRSxDQUFDLENBQUM7WUFDekUsT0FBTyxjQUFjLENBQUM7UUFDdkIsQ0FBQzthQUFNLENBQUM7WUFDUCwyQkFBWSxDQUFDLElBQUksQ0FBQyw4QkFBOEIsU0FBUyw2QkFBNkIsQ0FBQyxDQUFDO1lBQ3hGLE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEtBQUssRUFBRSxDQUFDO1FBQ2hCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG9DQUFvQyxTQUFTLEdBQUcsRUFBRSx5QkFBVSxDQUFDLDRCQUE0QixFQUFFLEVBQUUsRUFBRSxLQUFLLENBQUMsQ0FBQztJQUU3SCxDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBdkNXLFFBQUEsaUJBQWlCLHFCQXVDNUI7QUFFRjs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSxjQUFjLEdBQUcsS0FBSyxFQUFFLFNBQWlCLEVBQWdCLEVBQUU7SUFDdkUsTUFBTSxrQkFBa0IsR0FBRyxJQUFJLDBDQUFrQixDQUFDLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQyw2Q0FBNkM7SUFFMUgsTUFBTSxPQUFPLEdBQUcsSUFBSSw2Q0FBcUIsQ0FBQztRQUN6QyxTQUFTLEVBQUUsU0FBUztLQUNwQixDQUFDLENBQUM7SUFFSCxJQUFJLENBQUM7UUFDSixNQUFNLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7UUFFM0QsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNiLCtFQUErRTtZQUMvRSxNQUFNLGNBQWMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksV0FBVyxFQUFFLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7WUFDckUsMkJBQVksQ0FBQyxJQUFJLENBQUMsMENBQTBDLFNBQVMsRUFBRSxDQUFDLENBQUM7WUFDekUsT0FBTyxjQUFjLENBQUM7UUFDdkIsQ0FBQzthQUFNLENBQUM7WUFDUCwyQkFBWSxDQUFDLElBQUksQ0FBQyw4QkFBOEIsU0FBUywyQkFBMkIsQ0FBQyxDQUFDO1lBQ3RGLE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEtBQUssRUFBRSxDQUFDO1FBQ2hCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG9DQUFvQyxTQUFTLEdBQUcsRUFBRSx5QkFBVSxDQUFDLDJCQUEyQixFQUFFLEVBQUUsRUFBRSxLQUFLLENBQUMsQ0FBQztJQUM1SCxDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBdEJXLFFBQUEsY0FBYyxrQkFzQnpCO0FBRUY7Ozs7Ozs7Ozs7R0FVRztBQUNJLE1BQU0sa0JBQWtCLEdBQUcsS0FBSyxFQUFFLEtBQWEsRUFBMEIsRUFBRTtJQUNqRixNQUFNLGtCQUFrQixHQUFHLElBQUksMENBQWtCLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQztJQUU1RSxNQUFNLE9BQU8sR0FBRyxJQUFJLGlEQUF5QixDQUFDLEVBQUUsS0FBSyxFQUFFLENBQUMsQ0FBQztJQUV6RCxJQUFJLENBQUM7UUFDSixNQUFNLGVBQWUsR0FBRyxNQUFNLGtCQUFrQixDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUUvRCxJQUFJLGVBQWUsRUFBRSxDQUFDO1lBQ3JCLDJCQUFZLENBQUMsSUFBSSxDQUFDLG9EQUFvRCxLQUFLLEVBQUUsQ0FBQyxDQUFDO1lBQy9FLE9BQU8sZUFBZSxDQUFDLENBQUMsK0JBQStCO1FBQ3hELENBQUM7YUFBTSxDQUFDO1lBQ1AsMkJBQVksQ0FBQyxJQUFJLENBQUMsd0NBQXdDLEtBQUssSUFBSSxDQUFDLENBQUM7WUFDckUsT0FBTyxJQUFJLENBQUM7UUFDYixDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7UUFDaEIsTUFBTSxJQUFJLDBCQUFXLENBQUMsOENBQThDLEtBQUssR0FBRyxFQUFFLHlCQUFVLENBQUMsMkJBQTJCLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ2xJLENBQUM7QUFDRixDQUFDLENBQUM7QUFsQlcsUUFBQSxrQkFBa0Isc0JBa0I3QjtBQUVGOzs7Ozs7O0dBT0c7QUFDSDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBd0JHO0FBQ0ksTUFBTSxjQUFjLEdBQUcsS0FBSyxFQUNsQyxLQUFhLEVBQ2IsT0FBcUYsRUFDckYsVUFRSSxFQUFFLEVBQ1MsRUFBRTtJQUNqQixJQUFJLENBQUM7UUFDSixNQUFNLGtCQUFrQixHQUFHLElBQUksMENBQWtCLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDLDZDQUE2QztRQUMxSCxNQUFNLE9BQU8sR0FBRyxJQUFJLHNDQUFjLENBQUM7WUFDbEMsS0FBSztZQUNMLE9BQU8sRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDN0MsR0FBRyxPQUFPO1NBQ1YsQ0FBQyxDQUFDO1FBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMsNENBQTRDLEtBQUssRUFBRSxDQUFDLENBQUM7UUFDdkUsSUFBSSxPQUFPLEdBQUcsTUFBTSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDckQsT0FBTyxPQUFPLENBQUE7SUFDZixDQUFDO0lBQ0QsT0FBTyxLQUFLLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLHNDQUFzQyxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQ25FLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHNDQUFzQyxLQUFLLEdBQUcsRUFBRSx5QkFBVSxDQUFDLGlCQUFpQixFQUFFLEVBQUUsRUFBRSxLQUFLLENBQUMsQ0FBQztJQUNoSCxDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBNUJXLFFBQUEsY0FBYyxrQkE0QnpCO0FBRUY7Ozs7Ozs7O0dBUUc7QUFDSSxNQUFNLHNCQUFzQixHQUFHLEtBQUssRUFBRSxLQUFhLEVBQUUsT0FBWSxFQUFFLFNBQWlCLEVBQWlCLEVBQUU7SUFDN0csSUFBSSxDQUFDO1FBQ0osSUFBSSxFQUFFLE1BQU0sRUFBRSxHQUFHLE1BQU0sSUFBQSx1Q0FBc0IsRUFBQyxTQUFTLENBQUMsQ0FBQztRQUN6RCxJQUFJLENBQUMsTUFBTSxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ2pELDJCQUFZLENBQUMsSUFBSSxDQUFDLDRCQUE0QixTQUFTLEVBQUUsQ0FBQyxDQUFDO1lBQzNELE9BQU87UUFDUixDQUFDO1FBQ0QsSUFBSSxPQUFPLEdBQUcsTUFBTSxjQUFLLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQztZQUN6QyxLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFO29CQUNILEVBQUUsRUFBRSxNQUFNO2lCQUNWO2FBQ0Q7U0FDRCxDQUFDLENBQUM7UUFDSCxLQUFLLElBQUksU0FBUyxJQUFJLE1BQU0sRUFBRSxDQUFDO1lBQzlCLElBQUEsc0JBQWMsRUFBQyxHQUFHLEtBQUssSUFBSSxNQUFNLENBQUMsU0FBUyxDQUFDLEVBQUUsRUFBRSxPQUFPLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO1FBQ3BGLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztRQUNoQixNQUFNLElBQUksMEJBQVcsQ0FBQyw2Q0FBNkMsS0FBSyxHQUFHLEVBQUUseUJBQVUsQ0FBQyxpQkFBaUIsRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFDdkgsQ0FBQztBQUNGLENBQUMsQ0FBQztBQXBCVyxRQUFBLHNCQUFzQiwwQkFvQmpDIn0=