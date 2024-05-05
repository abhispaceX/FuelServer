"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMQTTAction = void 0;
const _1 = require(".");
const ctrl_iot_shadow_1 = require("../../mqtt/ctrl-iot-shadow");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const handleMQTTAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await (0, _1.isValidMessage)(device, {
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        const data = {
            // Data to be used for replacing values in the payload template
            device: device,
            deviceId: device.id,
            operation: {
                removeQuotes: (string) => {
                    return string;
                },
            },
        };
        if (isPayloadValid.status) {
            const { message, globalSession, session, components, transaction, modifiedValues, parameters, confMessage } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            // it is better to modify before processing msg topic qwerty
            if (!isPayloadValid.messagingPolicy.isTopicUnique && isPayloadValid.messagingPolicy.payloadCentricTopic) {
                actionSpec.topic = (0, _1.fillPayloadTemplateValues)(isPayloadValid.messagingPolicy.payloadCentricTopic, data).result;
            }
            if (!actionSpec.options?.isForwardPayload) {
                return { transaction, confMessage, actionSpec };
            }
            let parsedMessage = JSON.parse(message);
            //! Make sure the transaction should be present always. Else the device state wont get updated.
            const modPayload = parsedMessage;
            const desiredModPayload = {};
            if (transaction) {
                Object.keys(modifiedValues).map((key) => {
                    if (transaction?.componentIds && transaction?.componentIds?.includes(modifiedValues[key])) {
                        desiredModPayload[modifiedValues[key]] = parameters;
                    }
                });
                const desiredPayload = {
                    state: {
                        desired: {
                            payload: desiredModPayload,
                            shadowMismatchCount: 0,
                        },
                    },
                };
                (0, ctrl_iot_shadow_1.updateThingShadow)(device.id, desiredPayload);
            }
            const publishResponse = await (0, ctrl_iot_shadow_1.publishMessage)(actionSpec.topic, modPayload, actionSpec.options);
            return { transaction, publishResponse: { status: true, payload: modPayload, ...publishResponse }, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            if (device.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`Error occured while creating the MQTT Action for ${device.id} : ${err}`);
        if (device.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(`Error occured while creating the MQTT Action for ${device.id} : ${err}`);
        throw err;
    }
};
exports.handleMQTTAction = handleMQTTAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1tcXR0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1tcXR0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQUFtSDtBQUNuSCxnRUFBK0Y7QUFFL0YsMEVBQXdGO0FBRWpGLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxFQUNwQyxNQUFxRyxFQUNyRyxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxhQUFhO1lBQy9CLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTztTQUMzQixDQUFDLENBQUM7UUFDSCxNQUFNLElBQUksR0FBd0I7WUFDakMsK0RBQStEO1lBQy9ELE1BQU0sRUFBRSxNQUFNO1lBQ2QsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ25CLFNBQVMsRUFBRTtnQkFDVixZQUFZLEVBQUUsQ0FBQyxNQUFXLEVBQUUsRUFBRTtvQkFDN0IsT0FBTyxNQUFNLENBQUM7Z0JBQ2YsQ0FBQzthQUNEO1NBQ0QsQ0FBQztRQUNGLElBQUksY0FBYyxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzNCLE1BQU0sRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsV0FBVyxFQUFFLGNBQWMsRUFBRSxVQUFVLEVBQUUsV0FBVyxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUN2SSxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ0YsNERBQTREO1lBQzVELElBQUksQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLGFBQWEsSUFBSSxjQUFjLENBQUMsZUFBZSxDQUFDLG1CQUFtQixFQUFFLENBQUM7Z0JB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