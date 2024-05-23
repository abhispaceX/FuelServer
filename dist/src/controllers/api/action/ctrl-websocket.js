"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWEBSOCKETAction = void 0;
const _1 = require(".");
const websockets_1 = require("../../websockets");
const server_1 = require("../../../server");
const mw_cache_1 = require("../../../data/caching/mw-cache");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const handleWEBSOCKETAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await (0, _1.isValidMessage)(device, {
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        if (isPayloadValid.status) {
            const { message, globalSession, session, components, transaction, confMessage } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            if (!actionSpec.options?.isForwardPayload) {
                return { transaction, confMessage, actionSpec };
            }
            const wsClient = (0, websockets_1.findWebsocketClient)(device);
            let publishResponse;
            if (!wsClient) {
                let deviceConnection = await (0, mw_cache_1.handleCacheData)("Read", [
                    {
                        key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
                    },
                ]);
                if (!(deviceConnection && deviceConnection[0]?.processID)) {
                    return {
                        transaction,
                        publishResponse: { payload: "No Device was found connected to the WebSocket.", status: false },
                        actionSpec,
                    };
                }
                publishResponse = await (0, server_1.sendAndAwaitForResponseFromSingleProcess)({
                    message,
                    device,
                }, deviceConnection[0].processID);
                if (publishResponse.message.status === "success") {
                    return { transaction, publishResponse: { payload: publishResponse.message.response, status: true }, actionSpec };
                }
                else {
                    return { transaction, publishResponse: { payload: "Failed", status: false }, actionSpec };
                }
            }
            else {
                publishResponse = await (0, websockets_1.sendWEBSOCKETMessage)(wsClient.ws, message, device);
                return { transaction, publishResponse, actionSpec };
            }
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            if (device.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        if (device.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error(err);
        throw err;
    }
};
exports.handleWEBSOCKETAction = handleWEBSOCKETAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC13ZWJzb2NrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9jdHJsLXdlYnNvY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSx3QkFBd0Y7QUFDeEYsaURBQTZFO0FBQzdFLDRDQUEyRTtBQUUzRSw2REFBaUU7QUFDakUsMEVBQXdGO0FBR2pGLE1BQU0scUJBQXFCLEdBQUcsS0FBSyxFQUN6QyxNQUtDLEVBQ0QsVUFBc0IsRUFDdEIsTUFBYyxFQUNiLEVBQUU7SUFDSCxJQUFJLENBQUM7UUFDSixNQUFNLGNBQWMsR0FBc0IsTUFBTSxJQUFBLGlCQUFjLEVBQUMsTUFBTSxFQUFFO1lBQ3RFLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxjQUFjLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDM0IsTUFBTSxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRSxXQUFXLEVBQUUsV0FBVyxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUMzRyxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ0YsSUFBSSxDQUFDLFVBQVUsQ0FBQyxPQUFPLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQztnQkFDM0MsT0FBTyxFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsVUFBVSxFQUFFLENBQUM7WUFDakQsQ0FBQztZQUNELE1BQU0sUUFBUSxHQUFHLElBQUEsZ0NBQW1CLEVBQUMsTUFBTSxDQUFDLENBQUM7WUFDN0MsSUFBSSxlQUFvQixDQUFDO1lBQ3pCLElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FBQztnQkFDZixJQUFJLGdCQUFnQixHQUFHLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0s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