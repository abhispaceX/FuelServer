import { Action, CommunicationPolicy, Device } from "../../../core/prisma/generated/mongoClient";
import {
	ActionSpec,
	PayloadValidation,
	createTransaction,
	extractData,
	extractDataFromObjectTemplate,
	fillPayloadTemplateValues,
	isValidMessage,
	isValidParam,
	processSubscribeData,
} from ".";
import {
	ComponentRelation,
	ConnectionPolicyRelation,
	ItemRelation,
	MessagingPolicyRelation,
	srvcDeviceUpdate,
	srvcTransactionCreateType,
	srvcVendorAuthTokenReadById,
	srvcVendorReadById,
} from "../../../core/services";

import { array as wfArray, math as wfMath, string as wfString, crypto as wfCrypto, string } from "wavefuel-utils";

import axios from "axios";
import { handleVendorOAuth } from "../../event/ctrl-vendorAuth";
import { serverLogger } from "../../../core/utils/logger/serverLogger";
import { ServerError, handleError } from "../../../core/utils/errors/errorHandler";

import crypto from "crypto";
import * as qs from "qs";
import { String } from "aws-sdk/clients/cloudhsm";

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

export const handleHTTPAction = async (
	device: Device & {
		Components?: ComponentRelation[];
		ConnectionPolicy?: ConnectionPolicyRelation | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicyRelation[] };
		Item: ItemRelation;
	},
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			// Validate the payload to be sent!
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		let vendor = await srvcVendorReadById(device.Item.vendorId);
		let vendorAuthToken = vendor?.VendorAuthToken?.id ? await srvcVendorAuthTokenReadById(vendor?.VendorAuthToken?.id) : undefined;
		let vendorAuth = vendorAuthToken ? await handleVendorOAuth(vendor, vendorAuthToken.authType) : undefined;
		let transactions: srvcTransactionCreateType[] = [];
		if (isPayloadValid.status) {
			// const messagingPolicy = await srvcMessagingPolicyReadById(isPayloadValid.messagingPolicy.id)
			const { message, globalSession, session, components, communicationPolicy, transaction, confMessage } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy,
				vendor,
				vendorAuthToken
			);
			if (!actionSpec.options?.isForwardPayload) {
				return { transaction, confMessage, actionSpec };
			}
			if (
				isPayloadValid.messagingPolicy &&
				!isPayloadValid.messagingPolicy.isTopicUnique &&
				isPayloadValid.messagingPolicy.payloadCentricTopic
			) {
				actionSpec.topicName = isPayloadValid.messagingPolicy.payloadCentricTopic;
			}
			if (transaction) {
				transactions.push(transaction);
			}
			let parsedMessage = message && message !== "" ? JSON.parse(message) : message;
			let response: Record<string, any> | null = null;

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
					md5: (string: string) => {
						if (typeof string !== "string") return null;
						else return crypto.createHash("md5").update(string).digest("hex").toString();
					},
					base64: (string: string) => {
						return Buffer.from(string).toString("base64");
					},
					sha256: (string: string) => {
						if (typeof string !== "string") return null;
						else return crypto.createHash("sha256").update(string).digest("hex");
					},
					sha256Hmac: (string: string, secret: string) => {
						if (typeof string !== "string" || typeof secret !== "string") return null;
						else return crypto.createHmac("sha256", secret).update(string, "utf8").digest("hex");
					},
					decodeURIComponent: (string: string) => {
						if (typeof string !== "string") return null;
						else return decodeURIComponent(string);
					},
					rsaEncrypt: wfCrypto.rsaPublicEncrypt,
					rsaDecrypt: wfCrypto.rsaPrivateDecrypt,
				},
				operation: {
					...wfMath,
					...wfString.string,
					...wfArray,
					return1: (...args: any[]) => {
						return 1;
					},
					concat: (concatKey?: string, ...args: any[]) => {
						let result = args
							.map((arg) => {
								if (typeof arg === "number") {
									return arg.toString();
								} else if (typeof arg === "string") {
									return arg;
								} else {
									return JSON.stringify(arg);
								}
							})
							.join(concatKey);
						return result;
					},
					removeQuotes: (string: any) => {
						return string;
					},
					addQuotes: (string: string) => {
						return `\"${string}\"`;
					},
					queryParse: (query: string) => {
						return qs.parse(query);
					},
					queryStringify: (query: { [k: string]: string }) => {
						return qs.stringify(query);
					},
					jsonStringify: (object: Record<string, any>) => {
						return JSON.stringify(object);
					},
					jsonParse: (string: string) => {
						return JSON.parse(string);
					},
				},
				tuya: {
					sortQuery: (path: string, query: { [k: string]: any }) => {
						const [uri, pathQuery] = path.split("?");
						query = query ? query : {};
						const queryMerged = Object.assign(query, qs.parse(pathQuery));
						const sortedQuery: { [k: string]: string } = {};
						Object.keys(queryMerged)
							.sort()
							.forEach((i) => (sortedQuery[i] = query[i]));
						const querystring = decodeURIComponent(qs.stringify(sortedQuery));
						const url = querystring ? `${uri}?${querystring}` : uri;
						return url;
					},
					sign: (
						clientId: string,
						timestamp: string,
						method: string,
						payload: Record<string, any> | any[] | String,
						path: string,
						clientSecret: string,
						accessToken?: string,
						query?: Record<string, any>
					) => {
						const [uri, pathQuery] = path.split("?");
						if (!query) query = {};
						const queryMerged = Object.assign(query, qs.parse(pathQuery));
						const sortedQuery: { [k: string]: string } = {};
						Object.keys(queryMerged)
							.sort()
							.forEach((i) => (sortedQuery[i] = query[i]));

						const querystring = decodeURIComponent(qs.stringify(sortedQuery));
						const url = querystring ? `${uri}?${querystring}` : uri;
						const stringifiedPayload = payload ? (typeof payload === "string" ? payload : JSON.stringify(payload)) : "";
						const contentHash = crypto.createHash("sha256").update(stringifiedPayload).digest("hex");
						const stringToSign = [method, contentHash, "", url].join("\n");
						const signStr = accessToken ? clientId + accessToken + timestamp + stringToSign : clientId + timestamp + stringToSign;
						const sign = crypto.createHmac("sha256", clientSecret).update(signStr, "utf8").digest("hex").toUpperCase();
						return sign;
					},
				},
			};
			let messagingPolicyHeaderData: string = isPayloadValid.messagingPolicy?.headers ? isPayloadValid.messagingPolicy?.headers : "{}";
			let result = fillPayloadTemplateValues(messagingPolicyHeaderData, headerFillData, actionSpec.payload).result;
			let messagingPolicyHeaders = JSON.parse(result);
			let url = fillPayloadTemplateValues(actionSpec.topicName, headerFillData, actionSpec.payload).result;
			parsedMessage =
				parsedMessage !== "" && (typeof parsedMessage === "object" || typeof parsedMessage === "string") ? parsedMessage : undefined;
			// Sending HTTP request
			if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "POST") {
				serverLogger.info(`HTTP POST Request sent to ${device.id} to the URL: ${url}, with the payload: ${JSON.stringify(message)}.`);
				response = await axios.post(url, parsedMessage, {
					headers: { ...messagingPolicyHeaders, ...defaultHeaders },
					data: parsedMessage,
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "GET") {
				serverLogger.info(`HTTP GET Request sent to ${device.id} to the URL: ${url}.`);
				response = await axios.get(url, {
					headers: { ...messagingPolicyHeaders, ...defaultHeaders },
					data: parsedMessage,
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else {
				throw new ServerError("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
			}
			if (response) {
				//Processing the response
				serverLogger.info(`HTTP Response recievd to ${device.id} from the URL: ${actionSpec.topicName}, with the data: ${response.data}.`);
				let regex = /\$\{([^}]+)\}/g;
				let newTemplateObject = isPayloadValid.messagingPolicy.confPayloadFormat
					? JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`))
					: {};
				let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, extractData);
				const data: Record<string, any> = {
					// Data to be used for replacing values in the payload template
					device: device,
					deviceId: device.id,
					operation: {
						removeQuotes: (string: any) => {
							return string;
						},
					},
				};
				let confTransaction;
				if (isPayloadValid.messagingPolicy.retain) {
					confTransaction = await createTransaction(
						action.id,
						fillPayloadTemplateValues(actionSpec.topic, data).result, //actionspec.topic
						response.data,
						isPayloadValid.messagingPolicy.id,
						components.map((e) => e.id),
						device.id,
						actionSpec.options?.qos || 1,
						session,
						globalSession,
						true
					);
					transactions.push(confTransaction);
				}

				if (Object.keys(extractedData).length) {
					if (!device.deviceState) {
						device.deviceState = {};
					}
					isPayloadValid.parameters.forEach((parameter) => {
						if (
							device.deviceState &&
							extractedData[parameter.name] &&
							device.Item.isSecure &&
							isValidParam(parameter, extractedData[parameter.name][1])
						) {
							(device.deviceState as Record<string, any>)[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
						}
					});

					await srvcDeviceUpdate({
						where: {
							id: device.id,
						},
						data: {
							deviceState: {
								...(device.deviceState as Record<string, any>),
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
		} else {
			throw new ServerError(`Invalid Payload, Review the Request Body.`);
		}
	} catch (err) {
		throw err;
	}
};
