import { HandlerInput, ResponseBuilder, ResponseInterceptor, SkillBuilders } from "ask-sdk-core";

import { ExpressAdapter } from "./alexa-adapter/adapter";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { mongo, postgres } from "../../../data/prisma";
import { handleActionTemplateTrigger } from "../../api/ctrl-actionTemplate";
import { srvcActionTemplateReadById, srvcDeviceReadById } from "../../../data/services";
import axios from "axios";

const LogRequestInterceptor = {
	process(handlerInput: HandlerInput) {
		// Log Request
		serverLogger.info(
			`ASK Request Recieved: {SessionId: ${handlerInput.requestEnvelope.session?.sessionId}, ApplicationId: ${handlerInput.requestEnvelope.session?.application.applicationId
			}, UserId: ${handlerInput.requestEnvelope.session?.user.userId}, Request: ${JSON.stringify(handlerInput.requestEnvelope.request)}}`,
			{
				operation: 'ALEXA',
				context: { request: handlerInput.requestEnvelope }
			}
		);
	},
};
/**
 * Response Interceptor to log the response made to Alexa
 */
const LogResponseInterceptor: ResponseInterceptor = {
	process(handlerInput: HandlerInput, response) {
		serverLogger.info(`ASK Request Sent for ${handlerInput.requestEnvelope.session?.sessionId}`, {
			operation: 'ALEXA',
			context: { request: handlerInput.requestEnvelope, response }
		});
	},
};

/**
 * Handler to catch exceptions from RequestHandler
 * and respond back to Alexa
 */
const GlobalErrorHandler = {
	canHandle(handlerInput: HandlerInput, error: any) {
		// handle all type of exceptions
		// Note : To filter on certain type of exceptions use error.type property
		return true;
	},
	handle(handlerInput: HandlerInput, error: any) {
		// Log Error
		serverLogger.error(`ASK Error Occured: ${error}`);
		// Respond back to Alexa
		const speechText = "I'm sorry, I didn't catch that. Could you rephrase ?";
		return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
	},
};

// Generic function to check interface availability on calling device
function supportsInterface(handlerInput: HandlerInput, interfaceName: any) {
	const interfaces: any = (((handlerInput.requestEnvelope.context || {}).System || {}).device || {}).supportedInterfaces || {};
	return interfaces[interfaceName] !== null && interfaces[interfaceName] !== undefined;
}
// Check for AudioPlayer Interface availability on calling device
function supportsAudioPlayer(handlerInput: HandlerInput) {
	return supportsInterface(handlerInput, "AudioPlayer");
}
// Check for APL Interface availability on calling device
function supportsAPL(handlerInput: HandlerInput) {
	return supportsInterface(handlerInput, "Alexa.Presentation.APL");
}
// Check for Display Interface availability on calling device
function supportsDisplay(handlerInput: HandlerInput) {
	return supportsInterface(handlerInput, "Display");
}
/**
 * Sample LaunchRequest Handler to illustrate
 * Interface support on calling device
 */

const LaunchRequestHandler = {
	canHandle(handlerInput: HandlerInput) {
		return handlerInput.requestEnvelope.request.type === "LaunchRequest";
	},
	handle(handlerInput: HandlerInput) {
		// Typical voice response
		const speechText = `Hello from ${process.env.COMPANY_NAME}, what do you want to do?`;
		const rePromptText = "What do you want to do?";
		var builder: ResponseBuilder = handlerInput.responseBuilder.speak(speechText).reprompt(rePromptText);
		// Is the device having a screen ?
		if (supportsAPL(handlerInput)) {
			// ok, I add my APL Directive then
			builder.addDirective({
				type: "Alexa.Presentation.APL.RenderDocument",
			});
		}
		return builder.getResponse();
	},
};

const CardDebuggerResponseInterceptor = {
	process(handlerInput: any, response: any) {
		const { request } = handlerInput?.requestEnvelope;
		const { applicationId } = handlerInput?.requestEnvelope.session.application;
		// check whether card can be added
		if (response && (request.type === "LaunchRequest" || request.type === "IntentRequest")) {
			// clear previous card if any
			response.card = undefined;
			// generate new card data
			const cardTitle = `Skill ID : ${applicationId}`;
			let cardContent = `Locale : ${request.locale}\n`;
			cardContent += `Request ID : ${request.requestId}\n`;
			cardContent += `Request Type : ${request.type}\n`;
			if (request.type === "IntentRequest") {
				// add intent name
				cardContent += `Intent Name : ${request.intent.name}\n`;
				// add slots if any
				const { slots } = request.intent;
				if (slots) {
					cardContent += "Slots : \n ***************\n";
					Object.keys(slots).forEach((item) => {
						cardContent += `* Name :  ${slots[item].name}\n`;
						cardContent += `* Value : ${slots[item].value}\n`;
						cardContent += `***************\n`;
					});
				}
			}
			// set new reponse card with request information
			response.card = {
				type: "Simple",
				title: cardTitle,
				content: cardContent,
			};
		}
	},
};

const SessionEndedRequestHandler = {
	canHandle(handlerInput: any) {
		return handlerInput.requestEnvelope.request.type === "SessionEndedRequest";
	},
	handle(handlerInput: any) {
		// Log the reason why the session was ended
		const reason = handlerInput.requestEnvelope.request.reason;
		serverLogger.info(`ASK Session Ended: ${reason}`);
		// Respond back to Alexa (empty response)
		return handlerInput.responseBuilder.getResponse();
	},
};

export const ControlDeviceIntentHandler = {
	canHandle(handlerInput: HandlerInput) {
		return handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ControlDevice";
	},
	async handle(handlerInput: any) {
		const { request } = handlerInput.requestEnvelope;
		const slots = request.intent.slots;

		const deviceType = slots.DeviceType.value;
		const action = slots.Action.value;
		const location = slots.Location ? slots.Location.value : "the location";

		// Constructing the speech response
		let speechText = `Attempting to ${action} the ${deviceType}`;
		if (location) {
			speechText += ` in the ${location}`;
		}
		if (
			handlerInput.requestEnvelope.session?.user.userId &&
			handlerInput.requestEnvelope.request.type === "IntentRequest" &&
			handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value &&
			handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value
		) {
			let devices: any[];
			if (handlerInput.requestEnvelope.request?.intent?.slots?.Location?.value) {
				let segments = await postgres.segment.findMany({
					where: {
						name: handlerInput.requestEnvelope.request.intent.slots.Location.value,
						Space: {
							Project: {
								Accounts: {
									some: {
										alexaUserId: handlerInput.requestEnvelope.session?.user.userId,
									},
								},
							},
						},
					},
					select: {
						id: true,
					},
				});
				let segmentIds = segments.map((segment) => segment.id);
				devices = await mongo.device.findMany({
					where: {
						segmentId: {
							in: segmentIds,
						},
						Item: {
							ActionTemplates: {
								some: {
									utterences: {
										has:
											handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
											" " +
											handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value,
									},
								},
							},
						},
					},
					include: {
						Item: {
							include: {
								ActionTemplates: {
									where: {
										utterences: {
											has:
												handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
												" " +
												handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value,
										},
									},
									select: {
										id: true,
									},
								},
							},
						},
					},
				});
			} else {
				let project = await postgres.project.findFirst({
					where: {
						Accounts: {
							some: {
								alexaUserId: handlerInput.requestEnvelope.session?.user.userId,
							},
						},
					},
					select: {
						id: true,
					},
				});
				devices = await mongo.device.findMany({
					where: {
						projectId: project?.id,
						Item: {
							ActionTemplates: {
								some: {
									utterences: {
										has:
											handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
											" " +
											handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value,
									},
								},
							},
						},
					},
					include: {
						Item: {
							include: {
								ActionTemplates: {
									where: {
										utterences: {
											has:
												handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
												" " +
												handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value,
										},
									},
									select: {
										id: true,
									},
								},
							},
						},
					},
				});
			}
			if (devices.length > 1) {
				speechText = `There many devices with same ${deviceType} device type, please confirm which device you want to ${action}.`;
				if (location) {
					speechText += ` in the ${location}`;
				}
			} else if (devices.length === 0) {
				speechText = `No devices found with ${deviceType} device type to perform ${action}.`;
				if (location) {
					speechText += ` in the ${location}`;
				}
			} else {
				let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
				let device = await srvcDeviceReadById(devices[0].id);
				let TriggeredAction = await handleActionTemplateTrigger({}, actionTemplate, device);
				console.log("Action Created Successfully");
			}
		}

		return handlerInput.responseBuilder.speak(speechText).getResponse();
	},
};

export const SetDeviceSettingsIntentHandler = {
	canHandle(handlerInput: HandlerInput): boolean {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "SetDeviceSettings"
		);
	},
	handle(handlerInput: any) {
		const { request } = handlerInput.requestEnvelope;
		const slots = request.intent.slots;
		const deviceType = slots.DeviceType.value;
		const settingValue = slots.SettingValue.value;
		const location = slots.Location ? slots.Location.value : "the location";

		let speechText = `Setting the ${deviceType} to ${settingValue}`;
		if (slots.Location) {
			speechText += ` in the ${location}`;
		}
		return handlerInput.responseBuilder.speak(speechText).getResponse();
	},
};

export const CheckDeviceStatusIntentHandler = {
	canHandle(handlerInput: HandlerInput): boolean {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "CheckDeviceStatus"
		);
	},

	handle(handlerInput: any) {
		const { request } = handlerInput.requestEnvelope;
		const slots = request.intent.slots;

		const deviceType = slots.DeviceType.value;
		const location = slots.Location ? slots.Location.value : "the location";

		let speechText = `Checking the status of the ${deviceType}`;
		if (slots.Location) {
			speechText += ` in the ${location}`;
		}

		return handlerInput.responseBuilder.speak(speechText).getResponse();
	},
};

// Define your skill's logic
const skill = SkillBuilders.custom()
	.addRequestHandlers(
		LaunchRequestHandler,
		SessionEndedRequestHandler,
		ControlDeviceIntentHandler,
		CheckDeviceStatusIntentHandler,
		SetDeviceSettingsIntentHandler
	)
	.addErrorHandlers(GlobalErrorHandler)
	.addRequestInterceptors(LogRequestInterceptor)
	.addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
	.create();

export const askAdapter = new ExpressAdapter(skill, true, true);
