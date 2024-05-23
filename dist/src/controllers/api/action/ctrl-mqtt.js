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
            if (isPayloadValid.messagingPolicy && !isPayloadValid.messagingPolicy.isTopicUnique && isPayloadValid.messagingPolicy.payloadCentricTopic) {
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
            let modTransaction = {
                ...transaction,
                Action: {
                    ...transaction?.Action,
                    metadata: undefined
                },
                Components: undefined,
                Device: undefined,
                MessagingPolicy: undefined,
                QOS: undefined,
                Sessions: undefined,
            };
            return { modTransaction, publishResponse: { status: true, payload: modPayload, ...publishResponse }, actionSpec };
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1tcXR0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1tcXR0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQUFtSDtBQUNuSCxnRUFBK0U7QUFFL0UsMEVBQXdGO0FBR2pGLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxFQUNwQyxNQUE2SCxFQUM3SCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxhQUFhO1lBQy9CLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTztTQUMzQixDQUFDLENBQUM7UUFDSCxNQUFNLElBQUksR0FBd0I7WUFDakMsK0RBQStEO1lBQy9ELE1BQU0sRUFBRSxNQUFNO1lBQ2QsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ25CLFNBQVMsRUFBRTtnQkFDVixZQUFZLEVBQUUsQ0FBQyxNQUFXLEVBQUUsRUFBRTtvQkFDN0IsT0FBTyxNQUFNLENBQUM7Z0JBQ2YsQ0FBQzthQUNEO1NBQ0QsQ0FBQztRQUNGLElBQUksY0FBYyxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzNCLE1BQU0sRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsV0FBVyxFQUFFLGNBQWMsRUFBRSxVQUFVLEVBQUUsV0FBVyxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUN2SSxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ0YsNERBQTREO1lBQzVELElBQUksY0FBYyxDQUFDLGVBQWUsSUFBSSxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsYUFBYSxJQUFJLGNBQWMsQ0FBQyxlQUFlLENBQUMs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