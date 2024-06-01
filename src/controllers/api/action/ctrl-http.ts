import {
	Action,
	CommunicationPolicy,
	Device,
} from "../../../data/prisma/generated/mongoClient";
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
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation, MessagingPolicyRelation, srvcDeviceUpdate, srvcTransactionCreateType, srvcVendorAuthTokenReadById, srvcVendorReadById } from "../../../data/services";

import axios from "axios";
import { handleVendorOAuth } from "../../event/ctrl-vendorAuth";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { ServerError, handleError } from "../../../middleware/errors/errorHandler";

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
		let transactions: srvcTransactionCreateType[] = [];
		if (isPayloadValid.status) {
			// const messagingPolicy = await srvcMessagingPolicyReadById(isPayloadValid.messagingPolicy.id)
			const { message, globalSession, session, components, communicationPolicy, transaction, confMessage } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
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
			let response: Record<string, any> | null = null;

			let vendor = await srvcVendorReadById(communicationPolicy.vendorId);
			let vendorAuthToken = vendor?.VendorAuthToken?.id ? await srvcVendorAuthTokenReadById(vendor?.VendorAuthToken?.id) : undefined;
			let vendorAuth = vendorAuthToken ? await handleVendorOAuth(vendor, vendorAuthToken.authType) : undefined;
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
				serverLogger.info(`HTTP POST Request sent to ${device.id} to the URL: ${actionSpec.topicName}, with the payload: ${message}.`);
				response = await axios.post(actionSpec.topicName, parsedMessage, {
					headers: { ...defaultHeaders },
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else if (isPayloadValid.messagingPolicy && isPayloadValid.messagingPolicy.commandType === "GET") {
				serverLogger.info(`HTTP GET Request sent to ${device.id} to the URL: ${actionSpec.topicName}.`);
				response = await axios.get(actionSpec.topicName, {
					headers: defaultHeaders,
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else {
				serverLogger.error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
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
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new ServerError(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		handleError({err, shouldThrow: true});
		//! Unreachable - But required because typescript is dumb.
		throw err;
	}
};
