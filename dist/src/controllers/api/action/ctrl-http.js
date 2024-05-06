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
            const { message, globalSession, session, components, communicationPolicy, transaction, confMessage } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
            if (!actionSpec.options?.isForwardPayload) {
                return { transaction, confMessage, actionSpec };
            }
            if (!isPayloadValid.messagingPolicy.isTopicUnique && isPayloadValid.messagingPolicy.payloadCentricTopic) {
                actionSpec.topicName = isPayloadValid.messagingPolicy.payloadCentricTopic;
            }
            if (transaction) {
                transactions.push(transaction);
            }
            let parsedMessage = JSON.parse(message);
            let response = null;
            let vendor = await (0, services_1.srvcVendorReadById)(communicationPolicy.vendorId);
            let vendorAuth = vendor?.VendorAuthToken ? await (0, ctrl_vendorAuth_1.handleVendorOAuth)(vendor, vendor.VendorAuthToken.authType) : undefined;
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
            if (isPayloadValid.messagingPolicy.commandType === "POST") {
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
            else if (isPayloadValid.messagingPolicy.commandType === "GET") {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1odHRwLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1odHRwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQVdBLHdCQVVXO0FBQ1gscURBQXlHO0FBRXpHLGtEQUEwQjtBQUMxQixpRUFBZ0U7QUFDaEUsMEVBQXVFO0FBRXZFOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUksTUFBTSxnQkFBZ0IsR0FBRyxLQUFLLEVBQ3BDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsbUNBQW1DO1lBQ25DLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxZQUFZLEdBQWdDLEVBQUUsQ0FBQztRQUNuRCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLG1CQUFtQixFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsdUJBQW9CLEVBQ2hJLE1BQU0sRUFDTixNQUFNLEVBQ04sVUFBVSxFQUNWLGNBQWMsQ0FBQyxlQUFlLENBQzlCLENBQUM7WUFDRixJQUFJLENBQUMsVUFBVSxDQUFDLE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO2dCQUMzQyxPQUFPLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxVQUFVLEVBQUUsQ0FBQztZQUNqRCxDQUFDO1lBQ0QsSUFBRyxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsYUFBYSxJQUFJLGNBQWMsQ0FBQyxlQUFlLENBQUMsbUJBQW1CLEVBQUUsQ0FBQztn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