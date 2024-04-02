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
            const { message, globalSession, session, components, communicationPolicy, transaction } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy);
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
                let confTransaction;
                if (isPayloadValid.messagingPolicy.retain) {
                    confTransaction = await (0, _1.createTransaction)(action.id, actionSpec.topic.replace("@{deviceId}", device.id), response.data, isPayloadValid.messagingPolicy.id, components.map((e) => e.id), device.id, actionSpec.options?.qos || 1, session, globalSession, true);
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
        throw err;
    }
};
exports.handleHTTPAction = handleHTTPAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1odHRwLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1odHRwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQVdBLHdCQVNXO0FBQ1gscURBQXlHO0FBRXpHLGtEQUEwQjtBQUMxQixpRUFBZ0U7QUFDaEUsMEVBQXVFO0FBRXZFOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUksTUFBTSxnQkFBZ0IsR0FBRyxLQUFLLEVBQ3BDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsbUNBQW1DO1lBQ25DLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxZQUFZLEdBQWdDLEVBQUUsQ0FBQztRQUNuRCxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUMzQixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLG1CQUFtQixFQUFFLFdBQVcsRUFBRSxHQUFHLE1BQU0sSUFBQSx1QkFBb0IsRUFDbkgsTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEVBQ1YsY0FBYyxDQUFDLGVBQWUsQ0FDOUIsQ0FBQztZQUNGLElBQUksV0FBVyxFQUFFLENBQUM7Z0JBQ2pCLFlBQVksQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUM7WUFDaEMsQ0FBQztZQUNELElBQUksYUFBYSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDeEMsSUFBSSxRQUFRLEdBQStCLElBQUksQ0FBQztZQUVoRCxJQUFJLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMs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