"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleHTTPAction = void 0;
const _1 = require(".");
const services_1 = require("../../../core/services");
const wavefuel_utils_1 = require("wavefuel-utils");
const axios_1 = __importDefault(require("axios"));
const ctrl_vendorAuth_1 = require("../../event/ctrl-vendorAuth");
const serverLogger_1 = require("../../../core/utils/logger/serverLogger");
const errorHandler_1 = require("../../../core/utils/errors/errorHandler");
const crypto_1 = __importDefault(require("crypto"));
const qs = __importStar(require("qs"));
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
        let vendor = await (0, services_1.srvcVendorReadById)(device.Item.vendorId);
        let vendorAuthToken = vendor?.VendorAuthToken?.id ? await (0, services_1.srvcVendorAuthTokenReadById)(vendor?.VendorAuthToken?.id) : undefined;
        let vendorAuth = vendorAuthToken ? await (0, ctrl_vendorAuth_1.handleVendorOAuth)(vendor, vendorAuthToken.authType) : undefined;
        let transactions = [];
        if (isPayloadValid.status) {
            // const messagingPolicy = await srvcMessagingPolicyReadById(isPayloadValid.messagingPolicy.id)
            const { message, globalSession, session, components, communicationPolicy, transaction, confMessage } = await (0, _1.processSubscribeData)(device, action, actionSpec, isPayloadValid.messagingPolicy, vendor, vendorAuthToken);
            if (!actionSpec.options?.isForwardPayload) {
                return { transaction, confMessage, actionSpec };
            }
            if (isPayloadValid.messagingPolicy &&
                !isPayloadValid.messagingPolicy.isTopicUnique &&
                isPayloadValid.messagingPolicy.payloadCentricTopic) {
                actionSpec.topicName = isPayloadValid.messagingPolicy.payloadCentricTopic;
            }
            if (transaction) {
                transactions.push(transaction);
            }
            let parsedMessage = message && message !== "" ? JSON.parse(message) : message;
            let response = null;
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
            let headerFillData = {
                messagingPolicy: {
                    commandType: isPayloadValid.messagingPolicy?.commandType,
                    accessToken: isPayloadValid.messagingPolicy?.accessToken,
                    messageType: isPayloadValid.messagingPolicy?.messageType,
                    policyType: isPayloadValid.messagingPolicy?.policyType,
                },
                vendor: {
                    clientId: vendorAuthToken?.clientId,
                    clientSecret: vendorAuthToken?.clientSecret,
                    authorizationUrl: vendorAuthToken?.authorizationUrl,
                    redirectUri: vendorAuthToken?.redirectUri,
                    tokenUrl: vendorAuthToken?.tokenUrl,
                    apiToken: vendorAuthToken?.apiToken,
                    accessToken: vendorAuthToken?.accessToken,
                    refreshToken: vendorAuthToken?.refreshToken,
                    expiresOn: vendorAuthToken?.expiresOn,
                },
                deviceId: device.id,
                device: {
                    id: device.id,
                    deviceName: device.deviceName,
                    serialNumber: device.serialNumber,
                    foreignId: device.foreignId,
                    gatewayForeignId: device.gatewayForeignId,
                    itemId: device.itemId,
                    projectId: device.projectId,
                    segmentId: device.segmentId,
                },
                parsePayload: parsedMessage,
                generator: {
                    ISOtimestamp: new Date().toISOString(),
                    timestamp: Date.now(),
                    stringTimestamp: Date.now().toString(),
                    md5: (string) => {
                        if (typeof string !== "string")
                            return null;
                        else
                            return crypto_1.default.createHash("md5").update(string).digest("hex").toString();
                    },
                    base64: (string) => {
                        return Buffer.from(string).toString("base64");
                    },
                    sha256: (string) => {
                        if (typeof string !== "string")
                            return null;
                        else
                            return crypto_1.default.createHash("sha256").update(string).digest("hex");
                    },
                    sha256Hmac: (string, secret) => {
                        if (typeof string !== "string" || typeof secret !== "string")
                            return null;
                        else
                            return crypto_1.default.createHmac("sha256", secret).update(string, "utf8").digest("hex");
                    },
                    decodeURIComponent: (string) => {
                        if (typeof string !== "string")
                            return null;
                        else
                            return decodeURIComponent(string);
                    },
                    rsaEncrypt: wavefuel_utils_1.crypto.rsaPublicEncrypt,
                    rsaDecrypt: wavefuel_utils_1.crypto.rsaPrivateDecrypt,
                },
                operation: {
                    ...wavefuel_utils_1.math,
                    ...wavefuel_utils_1.string.string,
                    ...wavefuel_utils_1.array,
                    return1: (...args) => {
                        return 1;
                    },
                    concat: (concatKey, ...args) => {
                        let result = args
                            .map((arg) => {
                            if (typeof arg === "number") {
                                return arg.toString();
                            }
                            else if (typeof arg === "string") {
                                return arg;
                            }
                            else {
                                return JSON.stringify(arg);
                            }
                        })
                            .join(concatKey);
                        return result;
                    },
                    removeQuotes: (string) => {
                        return string;
                    },
                    addQuotes: (string) => {
                        return `\"${string}\"`;
                    },
                    queryParse: (query) => {
                        return qs.parse(query);
                    },
                    queryStringify: (query) => {
                        return qs.stringify(query);
                    },
                    jsonStringify: (object) => {
                        return JSON.stringify(object);
                    },
                    jsonParse: (string) => {
                        return JSON.parse(string);
                    },
                },
                tuya: {
                    sortQuery: (path, query) => {
                        const [uri, pathQuery] = path.split("?");
                        query = query ? query : {};
                        const queryMerged = Object.assign(query, qs.parse(pathQuery));
                        const sortedQuery = {};
                        Object.keys(queryMerged)
                            .sort()
                            .forEach((i) => (sortedQuery[i] = query[i]));
                        const querystring = decodeURIComponent(qs.stringify(sortedQuery));
                        const url = querystring ? `${uri}?${querystring}` : uri;
                        return url;
                    },
                    sign: (clientId, timestamp, method, payload, path, clientSecret, accessToken, query) => {
                        const [uri, pathQuery] = path.split("?");
                        if (!query)
                            query = {};
                        const queryMerged = Object.assign(query, qs.parse(pathQuery));
                        const sortedQuery = {};
                        Object.keys(queryMerged)
                            .sort()
                            .forEach((i) => (sortedQuery[i] = query[i]));
                        const querystring = decodeURIComponent(qs.stringify(sortedQuery));
                        const url = querystring ? `${uri}?${querystring}` : uri;
                        const stringifiedPayload = payload ? (typeof payload === "string" ? payload : JSON.stringify(payload)) : "";
                        const contentHash = crypto_1.default.createHash("sha256").update(stringifiedPayload).digest("hex");
                        const stringToSign = [method, contentHash, "", url].join("\n");
                        const signStr = accessToken ? clientId + accessToken + timestamp + stringToSign : clientId + timestamp + stringToSign;
                        const sign = crypto_1.default.createHmac("sha256", clientSecret).update(signStr, "utf8").digest("hex").toUpperCase();
                        return sign;
                    },
                },
            };
            let messagingPolicyHeaderData = isPayloadValid.messagingPolicy?.headers ? isPayloadValid.messagingPolicy?.headers : "{}";
            let result = (0, _1.fillPayloadTemplateValues)(messagingPolicyHeaderData, headerFillData, actionSpec.payload).result;
            let messagingPolicyHeaders = JSON.parse(result);
            let url = (0, _1.fillPayloadTemplateValues)(actionSpec.topicName, headerFillData, actionSpec.payload).result;
            parsedMessage =
                parsedMessage !== "" && (typeof parsedMessage === "object" || typeof parsedMessage === "string") ? parsedMessage : undefined;
            // Sending HTTP request
            if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "POST") {
                serverLogger_1.serverLogger.info(`HTTP POST Request sent to ${device.id} to the URL: ${url}, with the payload: ${JSON.stringify(message)}.`);
                response = await axios_1.default.post(url, parsedMessage, {
                    headers: { ...messagingPolicyHeaders, ...defaultHeaders },
                    data: parsedMessage,
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "GET") {
                serverLogger_1.serverLogger.info(`HTTP GET Request sent to ${device.id} to the URL: ${url}.`);
                response = await axios_1.default.get(url, {
                    headers: { ...messagingPolicyHeaders, ...defaultHeaders },
                    data: parsedMessage,
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else {
                throw new errorHandler_1.ServerError("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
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
            throw new errorHandler_1.ServerError(`Invalid Payload, Review the Request Body.`);
        }
    }
    catch (err) {
        throw err;
    }
};
exports.handleHTTPAction = handleHTTPAction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1odHRwLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9hY3Rpb24vY3RybC1odHRwLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQ0Esd0JBVVc7QUFDWCxxREFTZ0M7QUFFaEMsbURBQWtIO0FBRWxILGtEQUEwQjtBQUMxQixpRUFBZ0U7QUFDaEUsMEVBQXVFO0FBQ3ZFLDBFQUFtRjtBQUVuRixvREFBNEI7QUFDNUIsdUNBQXlCO0FBRXpCOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBRUksTUFBTSxnQkFBZ0IsR0FBRyxLQUFLLEVBQ3BDLE1BS0MsRUFDRCxVQUFzQixFQUN0QixNQUFjLEVBQ2IsRUFBRTtJQUNILElBQUksQ0FBQztRQUNKLE1BQU0sY0FBYyxHQUFzQixNQUFNLElBQUEsaUJBQWMsRUFBQyxNQUFNLEVBQUU7WUFDdEUsbUNBQW1DO1lBQ25DLEtBQUssRUFBRSxVQUFVLENBQUMsYUFBYTtZQUMvQixPQUFPLEVBQUUsVUFBVSxDQUFDLE9BQU87U0FDM0IsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDNUQsSUFBSSxlQUFlLEdBQUcsTUFBTSxFQUFFLGVBQWUsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLE1BQU0sSUFBQSxzQ0FBMkIsRUFBQyxNQUFNLEVBQUUsZUFBZSxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxTQUFTLENBQUM7UUFDL0gsSUFBSSxVQUFVLEdBQUcsZUFBZSxDQUFDLENBQUMsQ0FBQyxNQUFNLElBQUEsbUNBQWlCLEVBQUMsTUFBTSxFQUFFLGVBQWUsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUFDO1FBQ3pHLElBQUksWUFBWSxHQUFnQyxFQUFFLENBQUM7UUFDbkQsSUFBSSxjQUFjLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDM0IsK0ZBQStGO1lBQy9GLE1BQU0sRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsbUJBQW1CLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxHQUFHLE1BQU0sSUFBQSx1QkFBb0IsRUFDaEksTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEVBQ1YsY0FBYyxDQUFDLGVBQWUsRUFDOUIsTUFBTSxFQUNOLGVBQWUsQ0FDZixDQUFDO1lBQ0YsSUFBSSxDQUFDLFVBQVUsQ0FBQyxPQUFPLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQztnQkFDM0MsT0FBTyxFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsVUFBVSxFQUFFLENBQUM7WUFDakQsQ0FBQztZQUNELElBQ0MsY0FBYyxDQUFDLGVBQWU7Z0JBQzlCLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxhQUFhO2dCQUM3QyxjQUFjLENBQUMsZUFBZSxDQUFDLG1CQUFtQixFQUNqRCxDQUFDO2dCQUNGLFVBQVUsQ0FBQyxTQUFTLEdBQUcsY0FBYyxDQUFDLGVBQWUsQ0FBQyxtQkFBbUIsQ0FBQztZQUMzRSxDQUFDO1lBQ0QsSUFBSSxXQUFXLEVBQUUsQ0FBQztnQkFDakIsWUFBWSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztZQUNoQyxDQUFDO1lBQ0QsSUFBSSxhQUFhLEdBQUcsT0FBTyxJQUFJLE9BQU8sS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQztZQUM5RSxJQUFJLFFBQVEsR0FBK0IsSUFBSSxDQUFDO1lBRWhELE1BQU0sY0FBYyxHQUFHO2dCQUN0QixjQUFjLEVBQUUsa0JBQWtCO2dCQUNsQyxNQUFNLEVBQUUsa0JBQWtCO2dCQUMxQixrQkFBa0IsRUFBRSxnQkFBZ0IsRUFBRSx5QkFBeUI7Z0JBQy9ELGlCQUFpQixFQUFFLDRCQUE0QixFQUFFLCtCQUErQjtnQkFDaEYsd0JBQXdCLEVBQUUsU0FBUyxFQUFFLHFGQUFxRjtnQkFDMUgsaUJBQWlCLEVBQUUsTUFBTSxFQUFFLDZCQUE2QjtnQkFDeEQsa0JBQWtCLEVBQUUsZUFBZSxFQUFFLGtDQUFrQztnQkFDdkUsMkJBQTJCLEVBQUUsOENBQThDLEVBQUUseUNBQXlDO2dCQUN0SCx5QkFBeUIsRUFBRSxvQkFBb0IsRUFBRSx5Q0FBeUM7Z0JBQzFGLGdCQUFnQixFQUFFLHNEQUFzRCxFQUFFLHVDQUF1QztnQkFDakgsYUFBYSxFQUFFLFVBQVUsRUFBRSxXQUFXLENBQUMsQ0FBQyxDQUFDLFNBQVMsR0FBRyxVQUFVLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxTQUFTO2FBQ3ZGLENBQUM7WUFDRixJQUFJLGNBQWMsR0FBRztnQkFDcEIsZUFBZSxFQUFFO29CQUNoQixXQUFXLEVBQUUsY0FBYyxDQUFDLGVBQWUsRUFBRSxXQUFXO29CQUN4RCxXQUFXLEVBQUUsY0FBYyxDQUFDLGVBQWUsRUFBRSxXQUFXO29CQUN4RCxXQUFXLEVBQUUsY0FBYyxDQUFDLGVBQWUsRUFBRSxXQUFXO29CQUN4RCxVQUFVLEVBQUUsY0FBYyxDQUFDLGVBQWUsRUFBRSxVQUFVO2lCQUN0RDtnQkFDRCxNQUFNLEVBQUU7b0JBQ1AsUUFBUSxFQUFFLGVBQWUsRUFBRSxRQUFRO29CQUNuQyxZQUFZLEVBQUUsZUFBZSxFQUFFLFlBQVk7b0JBQzNDLGdCQUFnQixFQUFFLGVBQWUsRUFBRSxnQkFBZ0I7b0JBQ25ELFdBQVcsRUFBRSxlQUFlLEVBQUUsV0FBVztvQkFDekMsUUFBUSxFQUFFLGVBQWUsRUFBRSxRQUFRO29CQUNuQyxRQUFRLEVBQUUsZUFBZSxFQUFFLFFBQVE7b0JBQ25DLFdBQVcsRUFBRSxlQUFlLEVBQUUsV0FBVztvQkFDekMsWUFBWSxFQUFFLGVBQWUsRUFBRSxZQUFZO29CQUMzQyxTQUFTLEVBQUUsZUFBZSxFQUFFLFNBQVM7aUJBQ3JDO2dCQUNELFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtnQkFDbkIsTUFBTSxFQUFFO29CQUNQLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRTtvQkFDYixVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7b0JBQzdCLFlBQVksRUFBRSxNQUFNLENBQUMsWUFBWTtvQkFDakMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxTQUFTO29CQUMzQixnQkFBZ0IsRUFBRSxNQUFNLENBQUMsZ0JBQWdCO29CQUN6QyxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU07b0JBQ3JCLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUztvQkFDM0IsU0FBUyxFQUFFLE1BQU0sQ0FBQyxTQUFTO2lCQUMzQjtnQkFDRCxZQUFZLEVBQUUsYUFBYTtnQkFDM0IsU0FBUyxFQUFFO29CQUNWLFlBQVksRUFBRSxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRTtvQkFDdEMsU0FBUyxFQUFFLElBQUksQ0FBQyxHQUFHLEVBQUU7b0JBQ3JCLGVBQWUsRUFBRSxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsUUFBUSxFQUFFO29CQUN0QyxHQUFHLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTt3QkFDdkIsSUFBSSxPQUFPLE1BQU0sS0FBSyxRQUFROzRCQUFFLE9BQU8sSUFBSSxDQUFDOzs0QkFDdkMsT0FBTyxnQkFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDO29CQUM5RSxDQUFDO29CQUNELE1BQU0sRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUMxQixPQUFPLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxDQUFDO29CQUMvQyxDQUFDO29CQUNELE1BQU0sRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUMxQixJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7NEJBQUUsT0FBTyxJQUFJLENBQUM7OzRCQUN2QyxPQUFPLGdCQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUM7b0JBQ3RFLENBQUM7b0JBQ0QsVUFBVSxFQUFFLENBQUMsTUFBYyxFQUFFLE1BQWMsRUFBRSxFQUFFO3dCQUM5QyxJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVEsSUFBSSxPQUFPLE1BQU0sS0FBSyxRQUFROzRCQUFFLE9BQU8sSUFBSSxDQUFDOzs0QkFDckUsT0FBTyxnQkFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLEVBQUUsTUFBTSxDQUFDLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRSxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUM7b0JBQ3RGLENBQUM7b0JBQ0Qsa0JBQWtCLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTt3QkFDdEMsSUFBSSxPQUFPLE1BQU0sS0FBSyxRQUFROzRCQUFFLE9BQU8sSUFBSSxDQUFDOzs0QkFDdkMsT0FBTyxrQkFBa0IsQ0FBQyxNQUFNLENBQUMsQ0FBQztvQkFDeEMsQ0FBQztvQkFDRCxVQUFVLEVBQUUsdUJBQVEsQ0FBQyxnQkFBZ0I7b0JBQ3JDLFVBQVUsRUFBRSx1QkFBUSxDQUFDLGlCQUFpQjtpQkFDdEM7Z0JBQ0QsU0FBUyxFQUFFO29CQUNWLEdBQUcscUJBQU07b0JBQ1QsR0FBRyx1QkFBUSxDQUFDLE1BQU07b0JBQ2xCLEdBQUcsc0JBQU87b0JBQ1YsT0FBTyxFQUFFLENBQUMsR0FBRyxJQUFXLEVBQUUsRUFBRTt3QkFDM0IsT0FBTyxDQUFDLENBQUM7b0JBQ1YsQ0FBQztvQkFDRCxNQUFNLEVBQUUsQ0FBQyxTQUFrQixFQUFFLEdBQUcsSUFBVyxFQUFFLEVBQUU7d0JBQzlDLElBQUksTUFBTSxHQUFHLElBQUk7NkJBQ2YsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7NEJBQ1osSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztnQ0FDN0IsT0FBTyxHQUFHLENBQUMsUUFBUSxFQUFFLENBQUM7NEJBQ3ZCLENBQUM7aUNBQU0sSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztnQ0FDcEMsT0FBTyxHQUFHLENBQUM7NEJBQ1osQ0FBQztpQ0FBTSxDQUFDO2dDQUNQLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsQ0FBQzs0QkFDNUIsQ0FBQzt3QkFDRixDQUFDLENBQUM7NkJBQ0QsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO3dCQUNsQixPQUFPLE1BQU0sQ0FBQztvQkFDZixDQUFDO29CQUNELFlBQVksRUFBRSxDQUFDLE1BQVcsRUFBRSxFQUFFO3dCQUM3QixPQUFPLE1BQU0sQ0FBQztvQkFDZixDQUFDO29CQUNELFNBQVMsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUM3QixPQUFPLEtBQUssTUFBTSxJQUFJLENBQUM7b0JBQ3hCLENBQUM7b0JBQ0QsVUFBVSxFQUFFLENBQUMsS0FBYSxFQUFFLEVBQUU7d0JBQzdCLE9BQU8sRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDeEIsQ0FBQztvQkFDRCxjQUFjLEVBQUUsQ0FBQyxLQUE4QixFQUFFLEVBQUU7d0JBQ2xELE9BQU8sRUFBRSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDNUIsQ0FBQztvQkFDRCxhQUFhLEVBQUUsQ0FBQyxNQUEyQixFQUFFLEVBQUU7d0JBQzlDLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUMsQ0FBQztvQkFDL0IsQ0FBQztvQkFDRCxTQUFTLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTt3QkFDN0IsT0FBTyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO29CQUMzQixDQUFDO2lCQUNEO2dCQUNELElBQUksRUFBRTtvQkFDTCxTQUFTLEVBQUUsQ0FBQyxJQUFZLEVBQUUsS0FBMkIsRUFBRSxFQUFFO3dCQUN4RCxNQUFNLENBQUMsR0FBRyxFQUFFLFNBQVMsQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7d0JBQ3pDLEtBQUssR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUMzQixNQUFNLFdBQVcsR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUM7d0JBQzlELE1BQU0sV0FBVyxHQUE0QixFQUFFLENBQUM7d0JBQ2hELE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDOzZCQUN0QixJQUFJLEVBQUU7NkJBQ04sT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO3dCQUM5QyxNQUFNLFdBQVcsR0FBRyxrQkFBa0IsQ0FBQyxFQUFFLENBQUMsU0FBUyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7d0JBQ2xFLE1BQU0sR0FBRyxHQUFHLFdBQVcsQ0FBQyxDQUFDLENBQUMsR0FBRyxHQUFHLElBQUksV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQzt3QkFDeEQsT0FBTyxHQUFHLENBQUM7b0JBQ1osQ0FBQztvQkFDRCxJQUFJLEVBQUUsQ0FDTCxRQUFnQixFQUNoQixTQUFpQixFQUNqQixNQUFjLEVBQ2QsT0FBNkMsRUFDN0MsSUFBWSxFQUNaLFlBQW9CLEVBQ3BCLFdBQW9CLEVBQ3BCLEtBQTJCLEVBQzFCLEVBQUU7d0JBQ0gsTUFBTSxDQUFDLEdBQUcsRUFBRSxTQUFTLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO3dCQUN6QyxJQUFJLENBQUMsS0FBSzs0QkFBRSxLQUFLLEdBQUcsRUFBRSxDQUFDO3dCQUN2QixNQUFNLFdBQVcsR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUM7d0JBQzlELE1BQU0sV0FBVyxHQUE0QixFQUFFLENBQUM7d0JBQ2hELE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDOzZCQUN0QixJQUFJLEVBQUU7NkJBQ04sT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO3dCQUU5QyxNQUFNLFdBQVcsR0FBRyxrQkFBa0IsQ0FBQyxFQUFFLENBQUMsU0FBUyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7d0JBQ2xFLE1BQU0sR0FBRyxHQUFHLFdBQVcsQ0FBQyxDQUFDLENBQUMsR0FBRyxHQUFHLElBQUksV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQzt3QkFDeEQsTUFBTSxrQkFBa0IsR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxPQUFPLEtBQUssUUFBUSxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUM1RyxNQUFNLFdBQVcsR0FBRyxnQkFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQyxNQUFNLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUM7d0JBQ3pGLE1BQU0sWUFBWSxHQUFHLENBQUMsTUFBTSxFQUFFLFdBQVcsRUFBRSxFQUFFLEVBQUUsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO3dCQUMvRCxNQUFNLE9BQU8sR0FBRyxXQUFXLENBQUMsQ0FBQyxDQUFDLFFBQVEsR0FBRyxXQUFXLEdBQUcsU0FBUyxHQUFHLFlBQVksQ0FBQyxDQUFDLENBQUMsUUFBUSxHQUFHLFNBQVMsR0FBRyxZQUFZLENBQUM7d0JBQ3RILE1BQU0sSUFBSSxHQUFHLGdCQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQyxXQUFXLEVBQUUsQ0FBQzt3QkFDM0csT0FBTyxJQUFJLENBQUM7b0JBQ2IsQ0FBQztpQkFDRDthQUNELENBQUM7WUFDRixJQUFJLHlCQUF5QixHQUFXLGNBQWMsQ0FBQyxlQUFlLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFjLENBQUMsZUFBZSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ2pJLElBQUksTUFBTSxHQUFHLElBQUEsNEJBQXlCLEVBQUMseUJBQXlCLEVBQUUsY0FBYyxFQUFFLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDN0csSUFBSSxzQkFBc0IsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ2hELElBQUksR0FBRyxHQUFHLElBQUEsNEJBQXlCLEVBQUMsVUFBVSxDQUFDLFNBQVMsRUFBRSxjQUFjLEVBQUUsVUFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sQ0FBQztZQUNyRyxhQUFhO2dCQUNaLGFBQWEsS0FBSyxFQUFFLElBQUksQ0FBQyxPQUFPLGFBQWEsS0FBSyxRQUFRLElBQUksT0FBTyxhQUFhLEtBQUssUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUFDO1lBQzlILHVCQUF1QjtZQUN2QixJQUFJLGNBQWMsQ0FBQyxlQUFlLElBQUksY0FBYyxDQUFDLGVBQWUsQ0FBQyxXQUFXLEtBQUssTUFBTSxFQUFFLENBQUM7Z0JBQzdGLDJCQUFZLENBQUMsSUFBSSxDQUFDLDZCQUE2QixNQUFNLENBQUMsRUFBRSxnQkFBZ0IsR0FBRyx1QkFBdUIsSUFBSSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQzlILFFBQVEsR0FBRyxNQUFNLGVBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxFQUFFLGFBQWEsRUFBRTtvQkFDL0MsT0FBTyxFQUFFLEVBQUUsR0FBRyxzQkFBc0IsRUFBRSxHQUFHLGNBQWMsRUFBRTtvQkFDekQsSUFBSSxFQUFFLGFBQWE7b0JBQ25CLE9BQU8sRUFBRSxJQUFJLEVBQUUsZ0RBQWdEO29CQUMvRCxZQUFZLEVBQUUsQ0FBQyxFQUFFLHNDQUFzQztvQkFDdkQsY0FBYyxFQUFFLENBQUMsTUFBTSxFQUFFLEVBQUU7d0JBQzFCLE9BQU8sTUFBTSxJQUFJLEdBQUcsSUFBSSxNQUFNLEdBQUcsR0FBRyxDQUFDLENBQUMsdURBQXVEO29CQUM5RixDQUFDO2lCQUNELENBQUMsQ0FBQztZQUNKLENBQUM7aUJBQU0sSUFBSSxjQUFjLENBQUMsZUFBZSxJQUFJLGNBQWMsQ0FBQyxlQUFlLENBQUMsV0FBVyxLQUFLLEtBQUssRUFBRSxDQUFDO2dCQUNuRywyQkFBWSxDQUFDLElBQUksQ0FBQyw0QkFBNEIsTUFBTSxDQUFDLEVBQUUsZ0JBQWdCLEdBQUcsR0FBRyxDQUFDLENBQUM7Z0JBQy9FLFFBQVEsR0FBRyxNQUFNLGVBQUssQ0FBQyxHQUFHLENBQUMsR0FBRyxFQUFFO29CQUMvQixPQUFPLEVBQUUsRUFBRSxHQUFHLHNCQUFzQixFQUFFLEdBQUcsY0FBYyxFQUFFO29CQUN6RCxJQUFJLEVBQUUsYUFBYTtvQkFDbkIsT0FBTyxFQUFFLElBQUksRUFBRSxnREFBZ0Q7b0JBQy9ELFlBQVksRUFBRSxDQUFDLEVBQUUsc0NBQXNDO29CQUN2RCxjQUFjLEVBQUUsQ0FBQyxNQUFNLEVBQUUsRUFBRTt3QkFDMUIsT0FBTyxNQUFNLElBQUksR0FBRyxJQUFJLE1BQU0sR0FBRyxHQUFHLENBQUMsQ0FBQyx1REFBdUQ7b0JBQzlGLENBQUM7aUJBQ0QsQ0FBQyxDQUFDO1lBQ0osQ0FBQztpQkFBTSxDQUFDO2dCQUNQLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDRFQUE0RSxDQUFDLENBQUM7WUFDckcsQ0FBQztZQUNELElBQUksUUFBUSxFQUFFLENBQUM7Z0JBQ2QseUJBQXlCO2dCQUN6QiwyQkFBWSxDQUFDLElBQUksQ0FBQyw0QkFBNEIsTUFBTSxDQUFDLEVBQUUsa0JBQWtCLFVBQVUsQ0FBQyxTQUFTLG9CQUFvQixRQUFRLENBQUMsSUFBSSxHQUFHLENBQUMsQ0FBQztnQkFDbkksSUFBSSxLQUFLLEdBQUcsZ0JBQWdCLENBQUM7Z0JBQzdCLElBQUksaUJBQWlCLEdBQUcsY0FBYyxDQUFDLGVBQWUsQ0FBQyxpQkFBaUI7b0JBQ3ZFLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsaUJBQWlCLENBQUMsT0FBTyxDQUFDLEtBQUssRUFBRSxDQUFDLEtBQUssRUFBRSxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztvQkFDN0csQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDTixJQUFJLGFBQWEsR0FBK0IsSUFBQSxnQ0FBNkIsRUFBQyxpQkFBaUIsRUFBRSxRQUFRLENBQUMsSUFBSSxFQUFFLEtBQUssRUFBRSxjQUFXLENBQUMsQ0FBQztnQkFDcEksTUFBTSxJQUFJLEdBQXdCO29CQUNqQywrREFBK0Q7b0JBQy9ELE1BQU0sRUFBRSxNQUFNO29CQUNkLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtvQkFDbkIsU0FBUyxFQUFFO3dCQUNWLFlBQVksRUFBRSxDQUFDLE1BQVcsRUFBRSxFQUFFOzRCQUM3QixPQUFPLE1BQU0sQ0FBQzt3QkFDZixDQUFDO3FCQUNEO2lCQUNELENBQUM7Z0JBQ0YsSUFBSSxlQUFlLENBQUM7Z0JBQ3BCLElBQUksY0FBYyxDQUFDLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQztvQkFDM0MsZUFBZSxHQUFHLE1BQU0sSUFBQSxvQkFBaUIsRUFDeEMsTUFBTSxDQUFDLEVBQUUsRUFDVCxJQUFBLDRCQUF5QixFQUFDLFVBQVUsQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsTUFBTSxFQUFFLGtCQUFrQjtvQkFDNUUsUUFBUSxDQUFDLElBQUksRUFDYixjQUFjLENBQUMsZUFBZSxDQUFDLEVBQUUsRUFDakMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxFQUMzQixNQUFNLENBQUMsRUFBRSxFQUNULFVBQVUsQ0FBQyxPQUFPLEVBQUUsR0FBRyxJQUFJLENBQUMsRUFDNUIsT0FBTyxFQUNQLGFBQWEsRUFDYixJQUFJLENBQ0osQ0FBQztvQkFDRixZQUFZLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDO2dCQUNwQyxDQUFDO2dCQUVELElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztvQkFDdkMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLEVBQUUsQ0FBQzt3QkFDekIsTUFBTSxDQUFDLFdBQVcsR0FBRyxFQUFFLENBQUM7b0JBQ3pCLENBQUM7b0JBQ0QsY0FBYyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQyxTQUFTLEVBQUUsRUFBRTt3QkFDL0MsSUFDQyxNQUFNLENBQUMsV0FBVzs0QkFDbEIsYUFBYSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUM7NEJBQzdCLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUTs0QkFDcEIsSUFBQSxlQUFZLEVBQUMsU0FBUyxFQUFFLGFBQWEsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFDeEQsQ0FBQzs0QkFDRCxNQUFNLENBQUMsV0FBbUMsQ0FBQyxhQUFhLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsYUFBYSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQzt3QkFDbEgsQ0FBQztvQkFDRixDQUFDLENBQUMsQ0FBQztvQkFFSCxNQUFNLElBQUEsMkJBQWdCLEVBQUM7d0JBQ3RCLEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUU7eUJBQ2I7d0JBQ0QsSUFBSSxFQUFFOzRCQUNMLFdBQVcsRUFBRTtnQ0FDWixHQUFJLE1BQU0sQ0FBQyxXQUFtQzs2QkFDOUM7eUJBQ0Q7cUJBQ0QsQ0FBQyxDQUFDO2dCQUNKLENBQUM7WUFDRixDQUFDO1lBQ0QsT0FBTztnQkFDTixZQUFZO2dCQUNaLGVBQWUsRUFBRSxFQUFFLEdBQUcsRUFBRSxVQUFVLENBQUMsU0FBUyxFQUFFLE9BQU8sRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFLFFBQVEsRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUU7Z0JBQ25ILFVBQVU7YUFDVixDQUFDO1FBQ0gsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksMEJBQVcsQ0FBQywyQ0FBMkMsQ0FBQyxDQUFDO1FBQ3BFLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FBQztBQTlTVyxRQUFBLGdCQUFnQixvQkE4UzNCIn0=