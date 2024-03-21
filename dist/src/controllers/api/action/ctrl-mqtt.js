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
        if (isPayloadValid.status) {
            const { message, globalSession, session, components, transaction, modifiedValues, parameters } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            let parsedMessage = JSON.parse(message);
            const modPayload = { transactionId: transaction.id, actionType: actionSpec.actionType, payload: parsedMessage[1].payload };
            const desiredModPayload = {};
            Object.keys(modifiedValues).map((key) => {
                if (transaction.componentIds.includes(modifiedValues[key])) {
                    desiredModPayload[modifiedValues[key]] = parameters;
                }
            });
            const desiredPayload = {
                state: {
                    desired: {
                        payload: desiredModPayload,
                        shadowMismatchCount: 0
                    },
                },
            };
            (0, ctrl_iot_shadow_1.updateThingShadow)(device.id, desiredPayload);
            const publishResponse = await (0, ctrl_iot_shadow_1.publishMessage)(actionSpec.topic, modPayload, actionSpec.options);
            return { transaction, publishResponse: { status: true, payload: actionSpec.payload, ...publishResponse }, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        throw err;
    }
};
exports.handleMQTTAction = handleMQTTAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1tcXR0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1tcXR0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQUF3RjtBQUN4RixnRUFBK0Y7QUFFL0YsMEVBQXVFO0FBRWhFLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxFQUNwQyxNQUE4RixFQUM5RixVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxhQUFhO1lBQy9CLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTztTQUMzQixDQUFDLENBQUM7UUFDSCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNsQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxjQUFjLEVBQUUsVUFBVSxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUNuSSxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ08sSUFBSSxhQUFhLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUNqRCxNQUFNLFVBQVUsR0FBRyxFQUFFLGFBQWEsRUFBRSxXQUFXLENBQUMsRUFBRSxFQUFFLFVBQVUsRUFBRSxVQUFVLENBQUMsVUFBVSxFQUFFLE9BQU8sRUFBRSxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxFQUFDLENBQUM7WUFDMUgsTUFBTSxpQkFBaUIsR0FBd0IsRUFBRSxDQUFBO1lBQ2pELE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7Z0JBQ3ZDLElBQUcsV0FBVyxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUMsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQUMsQ0FBQztvQkFDMUQsaUJBQWlCLENBQUMsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsVUFBVSxDQUFBO2dCQUNwRCxDQUFDO1lBQ0YsQ0FBQyxDQUFDLENBQUE7WUFDRixNQUFNLGNBQWMsR0FBUTtnQkFDM0IsS0FBSyxFQUFFO29CQUNOLE9BQU8sRUFBRTt3QkFDUixPQUFPLEVBQUUsaUJBQWlCO3dCQUMxQixtQkFBbUIsRUFBRSxDQUFDO3FCQUN0QjtpQkFDRDthQUNELENBQUM7WUFDRixJQUFBLG1DQUFpQixFQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsY0FBYyxDQUFDLENBQUM7WUFDN0MsTUFBTSxlQUFlLEdBQUcsTUFBTSxJQUFBLGdDQUFjLEVBQUMsVUFBVSxDQUFDLEtBQUssRUFBRSxVQUFVLEVBQUUsVUFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQy9GLE9BQU8sRUFBRSxXQUFXLEVBQUUsZUFBZSxFQUFFLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRSxHQUFHLGVBQWUsRUFBRSxFQUFFLFVBQVUsRUFBRSxDQUFDO1FBQ3hILENBQUM7YUFBTSxDQUFDO1lBQ1AsMkJBQVksQ0FBQyxLQUFLLENBQUMsbUJBQW1CLEVBQUUsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUUsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUUsNEJBQTRCLENBQUMsQ0FBQztZQUNoSSxNQUFNLElBQUksS0FBSyxDQUFDLG1CQUFtQixFQUFFLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFLDRCQUE0QixDQUFDLENBQUM7UUFDOUgsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBM0NXLFFBQUEsZ0JBQWdCLG9CQTJDM0IifQ==