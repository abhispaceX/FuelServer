import { Action, CommunicationPolicy, Component, ConnectionPolicy, Device, MessagingPolicy, Prisma, Session } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, extractData, extractDataFromObjectTemplate, fillPayloadTemplateValues, findActiveSessionsAndActions, isValidMessage, isValidParam } from ".";
import { srvcCommunicationPolicyReadById, srvcCommunicationPolicyReadByIdType, srvcDeviceUpdate, srvcTransactionCreate, srvcVendorReadById } from "../../../data/services";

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
		if (isPayloadValid.status && isPayloadValid.messagingPolicy.payloadFormat && isPayloadValid.messagingPolicy.confPayloadFormat) {
			let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
				device!.ConnectionPolicy!.communicationPolicyId
			))!;
			const deviceRegex = /\@\{([^}]+)\}/g;
			const paramRegex = /\$\{([^}]+)\}/g;
			const data: Record<string, any> = {
				// Data to be used for replacing values in the payload template
				device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
				action: { id: action.id, actionType: action.actionType, status: action.status },
				actionSpec: { topic: actionSpec.topic },
				deviceId: device.id,
				componentIds: device.Components?.map((e) => e.id),
				topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
				state: device.deviceState,
				now: Date.now(),
			};

			let uniqueKey = null;

			// Processes the message being sent. Add the messageId to the message being sent change.
			isPayloadValid.messagingPolicy.payloadFormat = isPayloadValid.messagingPolicy.payloadFormat!.replace(
				/\@{sessionId(?:\.\w+)*}/g,
				(matched: string) => {
					let requestedValue;
					let p1 = matched.trim().slice(2, -1);
					let values = p1.split(".");
					let firstValue = values[0];
					requestedValue = data[values[0]];
					if (!requestedValue) {
						return "null";
					}
					values.shift();
					for (let i of values) {
						if (requestedValue[i]) {
							requestedValue = requestedValue[i];
						} else {
							return "null";
						}
					}
					if (firstValue === "sessionId") {
						uniqueKey = requestedValue;
					}
					if (typeof requestedValue === "object") requestedValue = JSON.stringify(requestedValue);
					else if (typeof requestedValue === "string") requestedValue = `"${requestedValue}"`;
					return requestedValue;
				}
			);

			if (uniqueKey || uniqueKey === 0) {
				data["sessionId"] = uniqueKey;
			}

			// Preparing to send http request
			let body = fillPayloadTemplateValues(isPayloadValid.messagingPolicy.payloadFormat, actionSpec.payload, paramRegex).result; // Filling the payload data
			body = fillPayloadTemplateValues(body, data, deviceRegex).result;

			if (communicationPolicy.messageStructure && communicationPolicy.messageStructure !== "@{payload}") {
				let communicationPolicyPayloadData = {
					topic: actionSpec.topicName,
					body: body,
				};
				body = fillPayloadTemplateValues(communicationPolicy.messageStructure, communicationPolicyPayloadData, paramRegex).result;
			}
			body = JSON.parse(body);

			let response: Record<string, any> | null = null;

			let vendor = await srvcVendorReadById(communicationPolicy.vendorId);

			let vendorAuth = await handleVendorOAuth(vendor, "OAUTH2");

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
				response = await axios.post(actionSpec.topicName, JSON.parse(body), {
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
				let componentList: string[] = [];
				if (false) { // actionSpec.componentId && typeof actionSpec.componentId === "string" //! Change this component later.
					// componentList = [actionSpec.componentId];
				} else if (device.Components && device.Components.length > 0) {
					componentList = device?.Components?.map((e) => {
						return e.id;
					});
				}
				let component = null; //await srvcComponentReadById(actionSpec.componentId!);

				//Processing the response
				let regex = /\$\{([^}]+)\}/g;
				let newTemplateObject = JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`));
				let extractedData: Record<string, [any, any]> = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, extractData);
				let extractedSearchableData: Record<string, [any, any]> = extractDataFromObjectTemplate(
					newTemplateObject,
					response.data,
					/\@\{([^}]+)\}/g,
					extractData
				);

				if (!uniqueKey) {
					uniqueKey = extractedSearchableData["sessionId"] ? extractedSearchableData["sessionId"][1] : null;
				}

				let resp = await findActiveSessionsAndActions(isPayloadValid.messagingPolicy, device, uniqueKey, component, action);
				let globalSession = resp.globalSession;
				action = resp.modAction || action;
				let session = resp.session;
				let sessionConfig = resp.sessionConfig;

				transactions = await createHTTPTransaction(
					action.id,
					actionSpec.topic,
					actionSpec.payload,
					response.data,
					isPayloadValid.messagingPolicy.id,
					componentList,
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
