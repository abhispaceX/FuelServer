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
                    device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1odHRwLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1odHRwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQVdBLHdCQVVXO0FBQ1gscURBQXlHO0FBRXpHLGtEQUEwQjtBQUMxQixpRUFBZ0U7QUFDaEUsMEVBQXVFO0FBRXZFOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUksTUFBTSxnQkFBZ0IsR0FBRyxLQUFLLEVBQ3BDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsbUNBQW1DO1lBQ25DLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxZQUFZLEdBQWdDLEVBQUUsQ0FBQztRQUNuRCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLG1CQUFtQixFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLElBQUEsdUJBQW9CLEVBQ2hJLE1BQU0sRUFDTixNQUFNLEVBQ04sVUFBVSxFQUNWLGNBQWMsQ0FBQyxlQUFlLENBQzlCLENBQUM7WUFDRixJQUFJLENBQUMsVUFBVSxDQUFDLE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO2dCQUMzQyxPQUFPLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxVQUFVLEVBQUUsQ0FBQztZQUNqRCxDQUFDO1lBQ0QsSUFBSSxXQUFXLEVBQUUsQ0FBQztnQkFDakIsWUFBWSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztZQUNoQyxDQUFDO1lBQ0Qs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