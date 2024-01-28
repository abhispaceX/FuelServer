import {
	Action,
	CommunicationPolicy,
	Component,
	ConnectionPolicy,
	Device,
	MessagingPolicy,
	Prisma,
	Session,
} from "../../../data/prisma/generated/mongoClient";
import {
	ActionSpec,
	PayloadValidation,
	extractData,
	extractDataFromObjectTemplate,
	fillPayloadTemplateValues,
	findActiveSessionsAndActions,
	isValidMessage,
	isValidParam,
	processSubscribeData,
} from ".";
import {
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcDeviceUpdate,
	srvcTransactionCreate,
	srvcVendorReadById,
} from "../../../data/services";

import axios from "axios";
import { handleVendorOAuth } from "../../event/ctrl-vendorAuth";
import { serverLogger } from "../../../middleware/logger/serverLogger";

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
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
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
		if (isPayloadValid.status) {
			const { message, globalSession, session, components, communicationPolicy } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
			let parsedMessage = JSON.parse(message);
			let response: Record<string, any> | null = null;

			let vendor = await srvcVendorReadById(communicationPolicy.vendorId);
			let vendorAuth = vendor?.VendorAuthToken ? await handleVendorOAuth(vendor, vendor.VendorAuthToken.authType) : undefined;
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
				response = await axios.post(actionSpec.topicName, parsedMessage, {
					headers: { ...defaultHeaders },
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else if (isPayloadValid.messagingPolicy.commandType === "GET") {
				response = await axios.get(actionSpec.topicName, {
					headers: defaultHeaders,
					timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
					maxRedirects: 5, // Maximum number of redirects allowed
					validateStatus: (status) => {
						return status >= 200 && status < 300; // Reject only if the status code is outside this range
					},
				});
			} else {
				throw new Error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
			}
			let transactions;
			if (response) {
				//Processing the response
				let regex = /\$\{([^}]+)\}/g;
				let newTemplateObject = isPayloadValid.messagingPolicy.confPayloadFormat
					? JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`))
					: {};
				let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, extractData);

				transactions = await createHTTPTransaction(
					action.id,
					actionSpec.topic,
					parsedMessage,
					response.data,
					isPayloadValid.messagingPolicy.id,
					components.map(e => e.id),
					device.id,
					actionSpec.options?.qos || 1,
					globalSession,
					session
				);

				if (Object.keys(extractedData).length) {
					if (!device.deviceState) {
						device.deviceState = {};
					}
					isPayloadValid.parameters.forEach((parameter) => {
						if (device.deviceState && extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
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
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		throw err;
	}
};

const createHTTPTransaction = async (
	actionId: string,
	topic: string,
	payload: Record<string, any>,
	confPayload: Record<string, any>,
	messagingPolicyId: string,
	componentIds: string[],
	deviceId: string,
	qos?: number | undefined,
	globalSession?: Session | null,
	session?: Session | null
): Promise<any> => {
	try {
		let sessionIds: any[] = [];
		if (session) {
			sessionIds.push({
				id: session.id,
			});
		}
		if (globalSession) {
			sessionIds.push({
				id: globalSession.id,
			});
		}
		const transactions: Record<string, any> = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
						Sessions: {
							connect: sessionIds,
						},
					},
				});
				const confTransaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: confPayload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
						isConfirmation: true,
						Sessions: {
							connect: sessionIds,
						},
					},
				});
				return { transaction: transaction, confTransaction: confTransaction };
			})
		);
		return { transactions };
	} catch (err) {
		throw err;
	}
};
