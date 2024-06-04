"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWEBSOCKETAction = void 0;
const _1 = require(".");
const websockets_1 = require("../../websockets");
const mw_cache_1 = require("../../../data/caching/mw-cache");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const __1 = require("../../../..");
const deviceLogger_1 = require("../../../middleware/logger/deviceLogger");
const errorHandler_1 = require("../../../middleware/errors/errorHandler");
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
                publishResponse = await (0, __1.sendAndAwaitForResponseFromSingleProcess)({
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
            serverLogger_1.serverLogger.error(`Invalid Payload, Review the Request Body.`);
            if (device)
                (0, deviceLogger_1.getDeviceLogger)(device)?.error(`Invalid Payload, Review the Request Body.`);
            throw new errorHandler_1.ServerError(`Invalid Payload, Review the Request Body.`);
        }
    }
    catch (err) {
        let deviceLogger = (0, deviceLogger_1.getDeviceLogger)(device);
        (0, errorHandler_1.handleError)({ err, metadata: { deviceId: device.id, actionSpec: actionSpec }, shouldThrow: true, isFatal: false, deviceLogger: deviceLogger });
    }
};
exports.handleWEBSOCKETAction = handleWEBSOCKETAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC13ZWJzb2NrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9jdHJsLXdlYnNvY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSx3QkFBd0Y7QUFDeEYsaURBQTZFO0FBRTdFLDZEQUFpRTtBQUNqRSwwRUFBdUU7QUFFdkUsbUNBQXVFO0FBQ3ZFLDBFQUEwRTtBQUMxRSwwRUFBbUY7QUFFNUUsTUFBTSxxQkFBcUIsR0FBRyxLQUFLLEVBQ3pDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxhQUFhO1lBQy9CLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTztTQUMzQixDQUFDLENBQUM7UUFDSCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsdUJBQW9CLEVBQzNHLE1BQU0sRUFDTixNQUFNLEVBQ04sVUFBVSxFQUNWLGNBQWMsQ0FBQyxlQUFlLENBQzlCLENBQUM7WUFDRixJQUFJLENBQUMsVUFBVSxDQUFDLE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO2dCQUMzQyxPQUFPLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxVQUFVLEVBQUUsQ0FBQztZQUNqRCxDQUFDO1lBQ0QsTUFBTSxRQUFRLEdBQUcsSUFBQSxnQ0FBbUIsRUFBQyxNQUFNLENBQUMsQ0FBQztZQUM3QyxJQUFJLGVBQW9CLENBQUM7WUFDekIsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO2dCQUNmLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFO29CQUNwRDt3QkFDQyxHQUFHLEVBQUUsbUJBQW1CLEdBQUcsTUFBTSxDQUFDLGdCQUFpQixDQUFDLGdCQUFnQjtxQkFDcEU7aUJBQ0QsQ0FBQyxDQUFDO2dCQUNILElBQUksQ0FBQyxDQUFDLGdCQUFnQixJQUFJLGdCQUFnQixDQUFDLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxFQUFFLENBQUM7b0JBQzNELE9BQU87d0JBQ04sV0FBVzt3QkFDWCxlQUFlLEVBQUUsRUFBRSxPQUFPLEVBQUUsaURBQWlELEVBQUUsTUFBTSxFQUFFLEtBQUssRUFBRTt3QkFDOUYsVUFBVTtxQkFDVixDQUFDO2dCQUNILENBQUM7Z0JBQ0QsZUFBZSxHQUFHLE1BQU0sSUFBQSw0Q0FBd0MsRUFDL0Q7b0JBQ0MsT0FBTztvQkFDUCxNQUFNO2lCQUNOLEVBQ0QsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUM3QixDQUFDO2dCQUNGLElBQUksZUFBZSxDQUFDLE9BQU8sQ0FBQyxNQUFNLEtBQUssU0FBUyxFQUFFLENBQUM7b0JBQ2xELE9BQU8sRUFBRSxXQUFXLEVBQUUsZUFBZSxFQUFFLEVBQUUsT0FBTyxFQUFFLGVBQWUsQ0FBQyxPQUFPLENBQUMsUUFBUSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsRUFBRSxVQUFVLEVBQUUsQ0FBQztnQkFDbEgsQ0FBQztxQkFBTSxDQUFDO29CQUNQLE9BQU8sRUFBRSxXQUFXLEVBQUUsZUFBZSxFQUFFLEVBQUUsT0FBTyxFQUFFLFFBQVEsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLEVBQUUsVUFBVSxFQUFFLENBQUM7Z0JBQzNGLENBQUM7WUFDRixDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZUFBZSxHQUFHLE1BQU0sSUFBQSxpQ0FBb0IsRUFBQyxRQUFRLENBQUMsRUFBRSxFQUFFLE9BQU8sRUFBRSxNQUFNLENBQUMsQ0FBQztnQkFDM0UsT0FBTyxFQUFFLFdBQVcsRUFBRSxlQUFlLEVBQUUsVUFBVSxFQUFFLENBQUM7WUFDckQsQ0FBQztRQUNGLENBQUM7YUFBTSxDQUFDO1lBQ1AsMkJBQVksQ0FBQyxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztZQUNoRSxJQUFJLE1BQU07Z0JBQUUsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxFQUFFLEtBQUssQ0FBQywyQ0FBMkMsQ0FBQyxDQUFDO1lBQ3hGLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDJDQUEyQyxDQUFDLENBQUM7UUFDcEUsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQVEsRUFBRSxDQUFDO1FBQ25CLElBQUksWUFBWSxHQUFHLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsQ0FBQztRQUMzQyxJQUFBLDBCQUFXLEVBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRSxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxZQUFZLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQTtJQUMvSSxDQUFDO0FBQ0YsQ0FBQyxDQUFDO0FBakVXLFFBQUEscUJBQXFCLHlCQWlFaEMifQ==