"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleZIGBEEAction = void 0;
const _1 = require(".");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const deviceLogger_1 = require("../../../middleware/logger/deviceLogger");
const errorHandler_1 = require("../../../middleware/errors/errorHandler");
const handleZIGBEEAction = async (device, actionSpec, action) => {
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
            return { message, transaction, confMessage, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload, Review the Request Body.`);
            if (device.ConnectionPolicy?.connectionString)
                (0, deviceLogger_1.getDeviceLogger)(device)?.error(`Invalid Payload, Review the Request Body.`);
            throw new errorHandler_1.ServerError(`Invalid Payload, Review the Request Body.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`Error occured while creating the ZIGBEE Action for ${device.id} : ${err}`);
        if (device.ConnectionPolicy?.connectionString)
            (0, deviceLogger_1.getDeviceLogger)(device)?.error(`Error occured while creating the ZIGBEE Action for ${device.id} : ${err}`);
        throw err;
    }
};
exports.handleZIGBEEAction = handleZIGBEEAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC16aWdiZWUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9jdHJsLXppZ2JlZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSx3QkFBbUg7QUFFbkgsMEVBQXVFO0FBRXZFLDBFQUEwRTtBQUMxRSwwRUFBbUY7QUFFNUUsTUFBTSxrQkFBa0IsR0FBRyxLQUFLLEVBQ3RDLE1BQTZILEVBQzdILFVBQXNCLEVBQ3RCLE1BQWMsRUFDYixFQUFFO0lBQ0gsSUFBSSxDQUFDO1FBQ0osTUFBTSxjQUFjLEdBQXNCLE1BQU0sSUFBQSxpQkFBYyxFQUFDLE1BQU0sRUFBRTtZQUN0RSxLQUFLLEVBQUUsVUFBVSxDQUFDLGFBQWE7WUFDL0IsT0FBTyxFQUFFLFVBQVUsQ0FBQyxPQUFPO1NBQzNCLENBQUMsQ0FBQztRQUNILE1BQU0sSUFBSSxHQUF3QjtZQUNqQywrREFBK0Q7WUFDL0QsTUFBTSxFQUFFLE1BQU07WUFDZCxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7WUFDbkIsU0FBUyxFQUFFO2dCQUNWLFlBQVksRUFBRSxDQUFDLE1BQVcsRUFBRSxFQUFFO29CQUM3QixPQUFPLE1BQU0sQ0FBQztnQkFDZixDQUFDO2FBQ0Q7U0FDRCxDQUFDO1FBQ0YsSUFBSSxjQUFjLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDM0IsTUFBTSxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRSxXQUFXLEVBQUUsY0FBYyxFQUFFLFVBQVUsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsdUJBQW9CLEVBQ3ZJLE1BQU0sRUFDTixNQUFNLEVBQ04sVUFBVSxFQUNWLGNBQWMsQ0FBQyxlQUFlLENBQzlCLENBQUM7WUFDRiw0REFBNEQ7WUFDNUQsSUFBSSxjQUFjLENBQUMsZUFBZSxJQUFJLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxhQUFhLElBQUksY0FBYyxDQUFDLGVBQWUsQ0FBQyxtQkFBbUIsRUFBRSxDQUFDO2dCQUMzSSxVQUFVLENBQUMsS0FBSyxHQUFHLElBQUEsNEJBQXlCLEVBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxtQkFBbUIsRUFBRSxJQUFJLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDL0csQ0FBQztZQUNELE9BQU8sRUFBRSxPQUFPLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxVQUFVLEVBQUUsQ0FBQztRQUMxRCxDQUFDO2FBQU0sQ0FBQztZQUNQLDJCQUFZLENBQUMsS0FBSyxDQUFDLDJDQUEyQyxDQUFDLENBQUM7WUFDaEUsSUFBSSxNQUFNLENBQUMsZ0JBQWdCLEVBQUUsZ0JBQWdCO2dCQUM1QyxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsS0FBSyxDQUM3QiwyQ0FBMkMsQ0FDM0MsQ0FBQztZQUNILE1BQU0sSUFBSSwwQkFBVyxDQUFDLDJDQUEyQyxDQUFDLENBQUM7UUFDcEUsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsc0RBQXNELE1BQU0sQ0FBQyxFQUFFLE1BQU0sR0FBRyxFQUFFLENBQUMsQ0FBQztRQUMvRixJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxnQkFBZ0I7WUFDNUMsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxFQUFFLEtBQUssQ0FDN0Isc0RBQXNELE1BQU0sQ0FBQyxFQUFFLE1BQU0sR0FBRyxFQUFFLENBQzFFLENBQUM7UUFFSCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQUM7QUFqRFcsUUFBQSxrQkFBa0Isc0JBaUQ3QiJ9