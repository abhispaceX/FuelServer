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
            //! Make sure the transaction should be present always. Else the code will throw an error.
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1tcXR0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1tcXR0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQUF3RjtBQUN4RixnRUFBK0Y7QUFFL0YsMEVBQXVFO0FBRWhFLE1BQU0sZ0JBQWdCLEdBQUcsS0FBSyxFQUNwQyxNQUFxRyxFQUNyRyxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxhQUFhO1lBQy9CLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTztTQUMzQixDQUFDLENBQUM7UUFDSCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNsQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxjQUFjLEVBQUUsVUFBVSxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUNuSSxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ08sSUFBSSxhQUFhLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUNqRCwwRkFBMEY7WUFDMUYsTUFBTSxVQUFVLEdBQUcsRUFBRSxhQUFhLEVBQUUsV0FBWSxDQUFDLEVBQUUsRUFBRSxVQUFVLEVBQUUsVUFBVSxDQUFDLFVBQVUsRUFBRSxPQUFPLEVBQUUsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sRUFBQyxDQUFDO1lBQzNILE1BQU0saUJBQWlCLEdBQXdCLEVBQUUsQ0FBQTtZQUNqRCxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO2dCQUN2QyxJQUFHLFdBQVksQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFDLENBQUM7b0JBQzNELGlCQUFpQixDQUFDLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLFVBQVUsQ0FBQTtnQkFDcEQsQ0FBQztZQUNGLENBQUMsQ0FBQyxDQUFBO1lBQ0YsTUFBTSxjQUFjLEdBQVE7Z0JBQzNCLEtBQUssRUFBRTtvQkFDTixPQUFPLEVBQUU7d0JBQ1IsT0FBTyxFQUFFLGlCQUFpQjt3QkFDMUIsbUJBQW1CLEVBQUUsQ0FBQztxQkFDdEI7aUJBQ0Q7YUFDRCxDQUFDO1lBQ0YsSUFBQSxtQ0FBaUIsRUFBQyxNQUFNLENBQUMsRUFBRSxFQUFFLGNBQWMsQ0FBQyxDQUFDO1lBQzdDLE1BQU0sZUFBZSxHQUFHLE1BQU0sSUFBQSxnQ0FBYyxFQUFDLFVBQVUsQ0FBQyxLQUFLLEVBQUUsVUFBVSxFQUFFLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUMvRixPQUFPLEVBQUUsV0FBVyxFQUFFLGVBQWUsRUFBRSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUUsR0FBRyxlQUFlLEVBQUUsRUFBRSxVQUFVLEVBQUUsQ0FBQztRQUN4SCxDQUFDO2FBQU0sQ0FBQztZQUNQLDJCQUFZLENBQUMsS0FBSyxDQUFDLG1CQUFtQixFQUFFLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFLDRCQUE0QixDQUFDLENBQUM7WUFDaEksTUFBTSxJQUFJLEtBQUssQ0FBQyxtQkFBbUIsRUFBRSxPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRSxPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRSw0QkFBNEIsQ0FBQyxDQUFDO1FBQzlILENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FBQztBQTVDVyxRQUFBLGdCQUFnQixvQkE0QzNCIn0=