"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWEBSOCKETAction = void 0;
const _1 = require(".");
const websockets_1 = require("../../websockets");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const handleWEBSOCKETAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await (0, _1.isValidMessage)(device, {
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        if (isPayloadValid.status) {
            const wsClient = (0, websockets_1.findWebsocketClient)(device);
            const { message, globalSession, session, components, transaction } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            const publishResponse = await (0, websockets_1.sendWEBSOCKETMessage)(wsClient.ws, message, device);
            return { transaction, publishResponse, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
};
exports.handleWEBSOCKETAction = handleWEBSOCKETAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC13ZWJzb2NrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9jdHJsLXdlYnNvY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFTQSx3QkFBd0Y7QUFDeEYsaURBQTZFO0FBRTdFLDBFQUF1RTtBQUVoRSxNQUFNLHFCQUFxQixHQUFHLEtBQUssRUFDekMsTUFLQyxFQUNELFVBQXNCLEVBQ3RCLE1BQWMsRUFDYixFQUFFO0lBQ0gsSUFBSSxDQUFDO1FBQ0osTUFBTSxjQUFjLEdBQXNCLE1BQU0sSUFBQSxpQkFBYyxFQUFDLE1BQU0sRUFBRTtZQUN0RSxLQUFLLEVBQUUsVUFBVSxDQUFDLGFBQWE7WUFDL0IsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPO1NBQzNCLENBQUMsQ0FBQztRQUNILElBQUksY0FBYyxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzNCLE1BQU0sUUFBUSxHQUFHLElBQUEsZ0NBQW1CLEVBQUMsTUFBTSxDQUFDLENBQUM7WUFDN0MsTUFBTSxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsdUJBQW9CLEVBQzlGLE1BQU0sRUFDTixNQUFNLEVBQ04sVUFBVSxFQUNWLGNBQWMsQ0FBQyxlQUFlLENBQzlCLENBQUM7WUFDRixNQUFNLGVBQWUsR0FBRyxNQUFNLElBQUEsaUNBQW9CLEVBQUMsUUFBUSxDQUFDLEVBQUUsRUFBRSxPQUFPLEVBQUUsTUFBTSxDQUFDLENBQUM7WUFDakYsT0FBTyxFQUFFLFdBQVcsRUFBRSxlQUFlLEVBQUUsVUFBVSxFQUFFLENBQUM7UUFDckQsQ0FBQzthQUFNLENBQUM7WUFDUCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxtQkFBbUIsRUFBRSxPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRSxPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRSw0QkFBNEIsQ0FBQyxDQUFDO1lBQ2hJLE1BQU0sSUFBSSxLQUFLLENBQUMsbUJBQW1CLEVBQUUsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUUsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUUsNEJBQTRCLENBQUMsQ0FBQztRQUM5SCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUN4QixNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQUM7QUFqQ1csUUFBQSxxQkFBcUIseUJBaUNoQyJ9