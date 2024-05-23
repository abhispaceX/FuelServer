"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleHTTPAction = void 0;
const _1 = require(".");
const services_1 = require("../../../data/services");
const axios_1 = __importDefault(require("axios"));
const ctrl_vendorAuth_1 = require("../../event/ctrl-vendorAuth");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
/**
 * Asynchronously handles an HTTP action for a given device based on specified action specifications.
 *
 * @async
 * @function
 * @name handleHTTPAction
 *
 * @param {Device & {Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] }}} device - The Device object.
 * @param {ActionSpec} actionSpec - The ActionSpec object.
 * @param {Action} action - The Action object.
 *
 * @returns {Promise<Record<string, any> | boolean>} - Returns the response received after the HTTP action is performed.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */
const handleHTTPAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await (0, _1.isValidMessage)(device, {
            // Validate the payload to be sent!
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        let transactions = [];
        if (isPayloadValid.status) {
            // const messagingPolicy = await srvcMessagingPolicyReadById(isPayloadValid.messagingPolicy.id)
            const { message, globalSession, session, components, communicationPolicy, transaction, confMessage } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            if (!actionSpec.options?.isForwardPayload) {
                return { transaction, confMessage, actionSpec };
            }
            if (isPayloadValid.messagingPolicy && !isPayloadValid.messagingPolicy.isTopicUnique && isPayloadValid.messagingPolicy.payloadCentricTopic) {
                actionSpec.topicName = isPayloadValid.messagingPolicy.payloadCentricTopic;
            }
            if (transaction) {
                transactions.push(transaction);
            }
            let parsedMessage = JSON.parse(message);
            let response = null;
            let vendor = await (0, services_1.srvcVendorReadById)(communicationPolicy.vendorId);
            let vendorAuthToken = vendor?.VendorAuthToken?.id ? await (0, services_1.srvcVendorAuthTokenReadById)(vendor?.VendorAuthToken?.id) : undefined;
            let vendorAuth = vendorAuthToken ? await (0, ctrl_vendorAuth_1.handleVendorOAuth)(vendor, vendorAuthToken.authType) : undefined;
            const defaultHeaders = {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-Requested-With": "XMLHttpRequest", // Identify AJAX requests
                "Referrer-Policy": "no-referrer-when-downgrade", // Control referrer information
                "X-Content-Type-Options": "nosniff", // Prevent browsers from MIME-sniffing a response away from the declared content type
                "X-Frame-Options": "DENY", // Avoid clickjacking attacks
                "X-XSS-Protection": "1; mode=block", // Enable browser's XSS protection
                "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload", // Enforce HTTPS for a specified duration
                "Content-Security-Policy": "default-src 'self'", // Define the allowed sources for content
                "Feature-Policy": "geolocation 'self'; microphone 'self'; camera 'self'", // Define policies for browser features
                Authorization: vendorAuth?.accessToken ? "Bearer " + vendorAuth.accessToken : undefined,
            };
            // Sending HTTP request
            if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "POST") {
                serverLogger_1.serverLogger.info(`HTTP POST Request sent to ${device.id} to the URL: ${actionSpec.topicName}, with the payload: ${message}.`);
                response = await axios_1.default.post(actionSpec.topicName, parsedMessage, {
                    headers: { ...defaultHeaders },
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "GET") {
                serverLogger_1.serverLogger.info(`HTTP GET Request sent to ${device.id} to the URL: ${actionSpec.topicName}.`);
                response = await axios_1.default.get(actionSpec.topicName, {
                    headers: defaultHeaders,
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else {
                serverLogger_1.serverLogger.error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
                throw new Error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
            }
            if (response) {
                //Processing the response
                serverLogger_1.serverLogger.info(`HTTP Response recievd to ${device.id} from the URL: ${actionSpec.topicName}, with the data: ${response.data}.`);
                let regex = /\$\{([^}]+)\}/g;
                let newTemplateObject = isPayloadValid.messagingPolicy.confPayloadFormat
                    ? JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`))
                    : {};
                let extractedData = (0, _1.extractDataFromObjectTemplate)(newTemplateObject, response.data, regex, _1.extractData);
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
                let confTransaction;
                if (isPayloadValid.messagingPolicy.retain) {
                    confTransaction = await (0, _1.createTransaction)(action.id, (0, _1.fillPayloadTemplateValues)(actionSpec.topic, data).result, //actionspec.topic
                    response.data, isPayloadValid.messagingPolicy.id, components.map((e) => e.id), device.id, actionSpec.options?.qos || 1, session, globalSession, true);
                    transactions.push(confTransaction);
                }
                if (Object.keys(extractedData).length) {
                    if (!device.deviceState) {
                        device.deviceState = {};
                    }
                    isPayloadValid.parameters.forEach((parameter) => {
                        if (device.deviceState &&
                            extractedData[parameter.name] &&
                            device.Item.isSecure &&
                            (0, _1.isValidParam)(parameter, extractedData[parameter.name][1])) {
                            device.deviceState[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
                        }
                    });
                    await (0, services_1.srvcDeviceUpdate)({
                        where: {
                            id: device.id,
                        },
                        data: {
                            deviceState: {
                                ...device.deviceState,
                            },
                        },
                    });
                }
            }
            return {
                transactions,
                publishResponse: { url: actionSpec.topicName, payload: actionSpec.payload, response: response?.data, status: true },
                actionSpec,
            };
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
exports.handleHTTPAction = handleHTTPAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1odHRwLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1odHRwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUtBLHdCQVVXO0FBQ1gscURBQTBOO0FBRTFOLGtEQUEwQjtBQUMxQixpRUFBZ0U7QUFDaEUsMEVBQXVFO0FBRXZFOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUksTUFBTSxnQkFBZ0IsR0FBRyxLQUFLLEVBQ3BDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsbUNBQW1DO1lBQ25DLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxZQUFZLEdBQWdDLEVBQUUsQ0FBQztRQUNuRCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQiwrRkFBK0Y7WUFDL0YsTUFBTSxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRSxtQkFBbUIsRUFBRSxXQUFXLEVBQUUsV0FBVyxFQUFFLEdBQUcsTUFBTSxJQUFBLHVCQUFvQixFQUNoSSxNQUFNLEVBQ04sTUFBTSxFQUNOLFVBQVUsRUFDVixjQUFjLENBQUMsZUFBZSxDQUM5QixDQUFDO1lBQ0YsSUFBSSxDQUFDLFVBQVUsQ0FBQyxPQUFPLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQztnQkFDM0MsT0FBTyxFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsVUFBVSxFQUFFLENBQUM7WUFDakQsQ0FBQztZQUNELElBQUksY0FBYyxDQUFDLGVBQWUsSUFBSSxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsYUFBYSxJQUFJLGNBQWMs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