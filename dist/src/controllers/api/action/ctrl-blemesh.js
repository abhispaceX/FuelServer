"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleBLEMESHAction = void 0;
const _1 = require(".");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const deviceLogger_1 = require("../../../middleware/logger/deviceLogger");
const errorHandler_1 = require("../../../middleware/errors/errorHandler");
const handleBLEMESHAction = async (device, actionSpec, action) => {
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
        serverLogger_1.serverLogger.error(`Error occured while creating the BLEMESH Action for ${device.id} : ${err}`);
        if (device.ConnectionPolicy?.connectionString)
            (0, deviceLogger_1.getDeviceLogger)(device)?.error(`Error occured while creating the BLEMESH Action for ${device.id} : ${err}`);
        throw err;
    }
};
exports.handleBLEMESHAction = handleBLEMESHAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1ibGVtZXNoLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1ibGVtZXNoLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQUFtSDtBQUVuSCwwRUFBdUU7QUFFdkUsMEVBQTBFO0FBQzFFLDBFQUFtRjtBQUU1RSxNQUFNLG1CQUFtQixHQUFHLEtBQUssRUFDdkMsTUFBNkgsRUFDN0gsVUFBc0IsRUFDdEIsTUFBYyxFQUNiLEVBQUU7SUFDSCxJQUFJLENBQUM7UUFDSixNQUFNLGNBQWMsR0FBc0IsTUFBTSxJQUFBLGlCQUFjLEVBQUMsTUFBTSxFQUFFO1lBQ3RFLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsTUFBTSxJQUFJLEdBQXdCO1lBQ2pDLCtEQUErRDtZQUMvRCxNQUFNLEVBQUUsTUFBTTtZQUNkLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNuQixTQUFTLEVBQUU7Z0JBQ1YsWUFBWSxFQUFFLENBQUMsTUFBVyxFQUFFLEVBQUU7b0JBQzdCLE9BQU8sTUFBTSxDQUFDO2dCQUNmLENBQUM7YUFDRDtTQUNELENBQUM7UUFDRixJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxjQUFjLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxHQUFHLE1BQU0sSUFBQSx1QkFBb0IsRUFDdkksTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEVBQ1YsY0FBYyxDQUFDLGVBQWUsQ0FDOUIsQ0FBQztZQUNGLDREQUE0RDtZQUM1RCxJQUFJLGNBQWMsQ0FBQyxlQUFlLElBQUksQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLGFBQWEsSUFBSSxjQUFjLENBQUMsZUFBZSxDQUFDLG1CQUFtQixFQUFFLENBQUM7Z0JBQzNJLFVBQVUsQ0FBQyxLQUFLLEdBQUcsSUFBQSw0QkFBeUIsRUFBQyxjQUFjLENBQUMsZUFBZSxDQUFDLG1CQUFtQixFQUFFLElBQUksQ0FBQyxDQUFDLE1BQU0sQ0FBQztZQUMvRyxDQUFDO1lBQ0QsT0FBTyxFQUFFLE9BQU8sRUFBRSxXQUFXLEVBQUUsV0FBVyxFQUFFLFVBQVUsRUFBRSxDQUFDO1FBQzFELENBQUM7YUFBTSxDQUFDO1lBQ1AsMkJBQVksQ0FBQyxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztZQUNoRSxJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxnQkFBZ0I7Z0JBQzVDLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxLQUFLLENBQzdCLDJDQUEyQyxDQUMzQyxDQUFDO1lBQ0gsTUFBTSxJQUFJLDBCQUFXLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUNwRSxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyx1REFBdUQsTUFBTSxDQUFDLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FBQyxDQUFDO1FBQ2hHLElBQUksTUFBTSxDQUFDLGdCQUFnQixFQUFFLGdCQUFnQjtZQUM1QyxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsS0FBSyxDQUM3Qix1REFBdUQsTUFBTSxDQUFDLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FDM0UsQ0FBQztRQUVILE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FBQztBQWpEVyxRQUFBLG1CQUFtQix1QkFpRDlCIn0=