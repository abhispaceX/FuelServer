import { HandlerInput, ResponseBuilder, ResponseInterceptor, SkillBuilders, DefaultApiClient } from "ask-sdk-core";

import { ExpressAdapter } from "./alexa-adapter/adapter";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { mongo, postgres } from "../../../data/prisma";
import { handleActionTemplateTrigger } from "../../api/ctrl-actionTemplate";
import {
	srvcActionTemplateReadById,
	srvcDeviceReadById,
	srvcDeviceReadMany,
	srvcSegmentReadMany,
	srvcSegmentReadManyType,
	srvcSpaceReadMany,
} from "../../../data/services";
import { ErrorCodes, ServerError } from "../../../middleware/errors/errorHandler";

async function getDevicesBySegment(
	segmentName: string,
	alexaUserId: string,
	actionType: string,
	deviceType: string,
	deviceIds: string[],
	settingValue: any,
	componentNumber: string
) {
	settingValue = settingValue ? settingValue : "";
	let segments = await srvcSegmentReadMany({
		where: {
			name: {
				equals: segmentName,
			},
			Space: {
				Project: {
					Accounts: {
						some: {
							alexaUserId: alexaUserId,
						},
					},
				},
			},
			DeviceIds: {
				hasSome: deviceIds,
			},
		},
		select: {
			name: true,
			DeviceIds: true,
			Space: true,
		},
	});
	deviceIds = [];
	segments.map((segment) => {
		for (let deviceId of segment.DeviceIds) {
			if (!deviceIds.includes(deviceId)) deviceIds.push(deviceId);
		}
	});
	let utterenceTemplates = [
		`${actionType} ${deviceType}`,
		`${actionType} ${componentNumber} ${deviceType}`,
		`${actionType} ${deviceType} ${componentNumber}`,
		`${actionType} ${deviceType} ${settingValue}`,
		`${actionType} ${componentNumber} ${deviceType} ${settingValue}`,
		`${actionType} ${deviceType} ${componentNumber} ${settingValue}`,
		actionType,
	];
	let devices = await mongo.device.findMany({
		where: {
			id: {
				in: deviceIds,
			},
			Item: {
				ActionTemplates: {
					some: {
						utterences: {
							hasSome: utterenceTemplates,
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
								hasSome: utterenceTemplates,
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
	return { devices, segments };
}

async function getDevicesBySpace(
	spaceName: string,
	segmentName: string,
	alexaUserId: string,
	actionType: string,
	deviceType: string,
	deviceIds: string[],
	settingValue: any,
	componentNumber: string
) {
	settingValue = settingValue ? settingValue : "";
	let spaces = await postgres.space.findMany({
		where: {
			name: {
				equals: spaceName,
				mode: "insensitive",
			},
			Project: {
				Accounts: {
					some: {
						alexaUserId: alexaUserId,
					},
				},
			},
			DeviceIds: {
				hasSome: deviceIds,
			},
		},
		select: {
			Segments: {
				where: {
					name: {
						equals: segmentName,
						mode: "insensitive",
					},
				},
				select: {
					DeviceIds: true,
				},
			},
		},
	});
	deviceIds = [];
	spaces.map((space) => {
		if (space.Segments && space.Segments.length > 0) {
			space.Segments.map((segment) => {
				if (segment.DeviceIds) {
					segment.DeviceIds.map((deviceId) => {
						if (!deviceIds.includes(deviceId)) deviceIds.push(deviceId);
					});
				}
			});
		}
	});
	let utterenceTemplates = [
		`${actionType} ${deviceType}`,
		`${actionType} ${componentNumber} ${deviceType}`,
		`${actionType} ${deviceType} ${componentNumber}`,
		`${actionType} ${deviceType} ${settingValue}`,
		`${actionType} ${componentNumber} ${deviceType} ${settingValue}`,
		`${actionType} ${deviceType} ${componentNumber} ${settingValue}`,
		actionType,
	];
	let devices = await mongo.device.findMany({
		where: {
			id: {
				in: deviceIds,
			},
			Item: {
				ActionTemplates: {
					some: {
						utterences: {
							hasSome: utterenceTemplates,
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
								hasSome: utterenceTemplates,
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
	return { devices, spaces };
}

async function getDevicesByUser(alexaUserId: string, actionType: string, deviceType: string, settingValue: any, componentNumber: string) {
	settingValue = settingValue ? settingValue : "";
	let project = await postgres.project.findFirst({
		where: {
			Accounts: {
				some: {
					alexaUserId: alexaUserId,
				},
			},
		},
		select: {
			id: true,
		},
	});
	let utterenceTemplates = [
		`${actionType} ${deviceType}`,
		`${actionType} ${componentNumber} ${deviceType}`,
		`${actionType} ${deviceType} ${componentNumber}`,
		`${actionType} ${deviceType} ${settingValue}`,
		`${actionType} ${componentNumber} ${deviceType} ${settingValue}`,
		`${actionType} ${deviceType} ${componentNumber} ${settingValue}`,
		actionType,
	];
	let devices = await mongo.device.findMany({
		where: {
			projectId: project?.id,
			Item: {
				ActionTemplates: {
					some: {
						utterences: {
							hasSome: utterenceTemplates,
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
								hasSome: utterenceTemplates,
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
	return { devices, project };
}

async function getDevicesByName(
	deviceName: string,
	actionType: string,
	deviceType: string,
	deviceIds: string[],
	settingValue: any,
	componentNumber: string
) {
	settingValue = settingValue ? settingValue : "";
	let utterenceTemplates = [
		`${actionType} ${deviceType}`,
		`${actionType} ${componentNumber} ${deviceType}`,
		`${actionType} ${deviceType} ${componentNumber}`,
		`${actionType} ${deviceType} ${settingValue}`,
		`${actionType} ${componentNumber} ${deviceType} ${settingValue}`,
		`${actionType} ${deviceType} ${componentNumber} ${settingValue}`,
		actionType,
	];
	let devices = await mongo.device.findMany({
		where: {
			id: {
				in: deviceIds,
			},
			deviceName: deviceName,
		},
		include: {
			Item: {
				include: {
					ActionTemplates: {
						where: {
							utterences: {
								hasSome: utterenceTemplates,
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
	return devices;
}

const LogRequestInterceptor = {
	process(handlerInput: HandlerInput) {
		// Log Request
		serverLogger.info(
			`ASK Request Recieved: {SessionId: ${handlerInput.requestEnvelope.session?.sessionId}, ApplicationId: ${
				handlerInput.requestEnvelope.session?.application.applicationId
			}, UserId: ${handlerInput.requestEnvelope.session?.user.userId}, Request: ${JSON.stringify(handlerInput.requestEnvelope.request)}}`,
			{
				operation: "ALEXA",
				context: { request: handlerInput.requestEnvelope },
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
			operation: "ALEXA",
			context: { request: handlerInput.requestEnvelope, response },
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
		try {
			const { request } = handlerInput.requestEnvelope;
			const slots = request.intent.slots;
			const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes?.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes?.DeviceName;
			const actionType = slots?.ActionType?.value ? slots?.ActionType?.value : sessionAttributes?.ActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes?.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes?.SpaceType;
			const settingValue = slots?.SettingValue?.value ? slots?.SettingValue?.value : sessionAttributes?.SettingValue;
			const componentNumber = slots?.ComponentNumber?.value ? slots?.ComponentNumber?.value : sessionAttributes?.ComponentNumber;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;

			// sessionAttributes.devices = devices;
			sessionAttributes.ActionType = actionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.ActionType = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.SpaceType = spaceName;
			sessionAttributes.SettingValue = settingValue;
			sessionAttributes.ComponentNumber = componentNumber;
			handlerInput.attributesManager.setSessionAttributes(sessionAttributes);

			// let speechText = `Intent: ControllDeviceIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;
			let speechText = "I'm sorry, I didn't catch that. Could you rephrase ?";

			if (actionType && deviceType) {
				speechText = `Attempting to ${actionType} the ${deviceType}`;
				let userDevices = await getDevicesByUser(alexaUserId, actionType, deviceType, settingValue, componentNumber);
				if (userDevices.devices.length === 0) {
					speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
				} else if (userDevices.devices.length === 1) {
					if (segmentName) speechText += ` in the ${segmentName}`;
					let actionTemplate = await srvcActionTemplateReadById(userDevices.devices[0].Item.ActionTemplates[0].id);
					let device = await srvcDeviceReadById(userDevices.devices[0].id);
					await handleActionTemplateTrigger({}, actionTemplate, device);
					return handlerInput.responseBuilder.speak(speechText).getResponse();
				} else if (userDevices.devices.length > 1) {
					if (segmentName) {
						speechText += ` in the ${segmentName}`;
						let deviceIds = userDevices.devices.map((device) => device.id);
						let segmentDevices = await getDevicesBySegment(
							segmentName,
							alexaUserId,
							actionType,
							deviceType,
							deviceIds,
							settingValue,
							componentNumber
						);
						if (segmentDevices.devices.length === 0) {
							speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
						} else if (segmentDevices.devices.length === 1) {
							let actionTemplate = await srvcActionTemplateReadById(segmentDevices.devices[0].Item.ActionTemplates[0].id);
							let device = await srvcDeviceReadById(segmentDevices.devices[0].id);
							await handleActionTemplateTrigger({}, actionTemplate, device);
							return handlerInput.responseBuilder.speak(speechText).getResponse();
						} else if (segmentDevices.devices.length > 1) {
							if (spaceName) {
								let deviceIds = segmentDevices.devices.map((device) => device.id);
								let spaceDevices = await getDevicesBySpace(
									spaceName,
									segmentName,
									alexaUserId,
									actionType,
									deviceType,
									deviceIds,
									settingValue,
									componentNumber
								);
								if (spaceDevices.devices.length === 0) {
									speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
								} else if (spaceDevices.devices.length === 1) {
									let actionTemplate = await srvcActionTemplateReadById(spaceDevices.devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(spaceDevices.devices[0].id);
									await handleActionTemplateTrigger({}, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else if (spaceDevices.devices.length > 1) {
									if (deviceName) {
										let devices = await getDevicesByName(
											deviceName,
											actionType,
											deviceType,
											deviceIds,
											settingValue,
											componentNumber
										);
										if (devices.length === 0) {
											speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
										} else if (devices.length > 0) {
											devices.map(async (e) => {
												let actionTemplate = await srvcActionTemplateReadById(e.Item.ActionTemplates[0].id);
												let device = await srvcDeviceReadById(e.id);
												await handleActionTemplateTrigger({}, actionTemplate, device);
												return handlerInput.responseBuilder.speak(speechText).getResponse();
											});
										}
									} else {
										speechText = `Many Devices found in ${spaceName}, provide Device's name.`;
									}
								}
							} else {
								speechText = `Many Devices found in ${segmentName}, provide its Space name.`;
							}
						}
					} else {
						speechText = `Many Devices found with ${deviceType} device type, provide its Location name.`;
					}
				}
			} else {
				speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
			}

			return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
		} catch (err) {
			throw err;
		}
	},
};

export const ConfirmDeviceNameIntentHandler = {
	canHandle(handlerInput: HandlerInput) {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmDeviceName"
		);
	},
	async handle(handlerInput: any) {
		try {
			const { request } = handlerInput.requestEnvelope;
			const slots = request.intent.slots;
			const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes.DeviceName;
			const actionType = slots?.ActionType?.value ? slots?.ActionType?.value : sessionAttributes.ActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes.SpaceType;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;

			// sessionAttributes.devices = devices;
			sessionAttributes.ActionType = actionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.ActionType = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.Location = spaceName;
			handlerInput.attributesManager.setSessionAttributes(sessionAttributes);

			let speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;

			// let matchedDevices = devices.filter((device: any) => {
			// 	if (device && device.deviceName && deviceName) {
			// 		return device.deviceName.toLowerCase() === deviceName.toLowerCase();
			// 	} else {
			// 		return false;
			// 	}
			// });

			// let speechText = `Attempting to ${actionType} the ${deviceType}`;
			// if (segmentName) {
			// 	speechText += ` in the ${segmentName}`;
			// }
			// if (matchedDevices) {
			// 	await Promise.allSettled(
			// 		matchedDevices.map(async (matchedDevice: any) => {
			// 			let actionTemplate = await srvcActionTemplateReadById(matchedDevice.Item.ActionTemplates[0].id);
			// 			let device = await srvcDeviceReadById(matchedDevice.id);
			// 			await handleActionTemplateTrigger({}, actionTemplate, device);
			// 			speechText = `Successfully performed ${actionType} on the ${deviceType}`;
			// 			if (segmentName) {
			// 				speechText += ` in the ${segmentName}\n`;
			// 			}
			// 		})
			// 	);
			// 	return handlerInput.responseBuilder.speak(speechText).getResponse();
			// } else {
			// 	speechText = `I couldn't find a device named ${deviceName}. Please try again.`;
			// }

			return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
		} catch (err) {
			throw err;
		}
	},
};

export const ConfirmSegmentIntentHandler = {
	canHandle(handlerInput: HandlerInput) {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmSegmentName"
		);
	},
	async handle(handlerInput: any) {
		try {
			const { request } = handlerInput.requestEnvelope;
			const slots = request.intent.slots;
			const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes.DeviceName;
			const actionType = slots?.ActionType?.value ? slots?.ActionType?.value : sessionAttributes.ActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes.SpaceType;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;

			// sessionAttributes.devices = devices;
			sessionAttributes.ActionType = actionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.ActionType = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.Location = spaceName;
			handlerInput.attributesManager.setSessionAttributes(sessionAttributes);

			// let speechText = `Intent: ConfirmSegmentIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;

			let speechText = `Attempting to ${actionType} the ${deviceType}`;

			// if (segmentName) {
			// 	speechText += ` in the ${segmentName}`;
			// }
			// if (segmentName) {
			// 	let devicesBySegment = await getDevicesBySegment(segmentName, alexaUserId, actionType, deviceType);
			// 	let segmentDevices = devicesBySegment.devices;
			// 	let segments = devicesBySegment.segments;
			// 	if (segmentDevices.length > 1) {
			// 		if (segments.length > 1) {
			// 			speechText = `There many Segments with same ${segmentName} segment name. Please confirm in which Space your device ${deviceType} is in: \n`;
			// 			for (let segment of segments) {
			// 				speechText += `${segment.Space?.name}\n`;
			// 			}
			// 		} else if (segments.length === 0) {
			// 			speechText = `I couldn't find a segemnt named ${segmentName}. Please try again.`;
			// 		} else if (segments.length === 1) {
			// 			speechText = `There are many devices with same ${deviceType} Device type. Please confirm which Device you want to ${actionType} in the ${segmentName}: \n`;
			// 			for (let device of segmentDevices) {
			// 				speechText += `${device}\n`;
			// 			}
			// 		}
			// 	} else if (segmentDevices.length === 0) {
			// 		if (segments.length === 0) {
			// 			speechText = `I couldn't find a segemnt named ${segmentName}. Please try again.`;
			// 		} else {
			// 			speechText = `No devices found with ${deviceType} device type to perform ${actionType} in the ${segmentName}`;
			// 		}
			// 	} else if (segmentDevices.length === 1) {
			// 		let actionTemplate = await srvcActionTemplateReadById(segmentDevices[0].Item.ActionTemplates[0].id);
			// 		let device = await srvcDeviceReadById(segmentDevices[0].id);
			// 		let TriggeredAction = await handleActionTemplateTrigger({}, actionTemplate, device);
			// 		return handlerInput.responseBuilder.speak(speechText).getResponse();
			// 	}
			// } else {
			// 	speechText = `I couldn't find a segemnt named ${segmentName}. Please try again.`;
			// }

			return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
		} catch (err) {
			throw err;
		}
	},
};

export const ConfirmSpaceIntentHandler = {
	canHandle(handlerInput: HandlerInput) {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmSpaceName"
		);
	},
	async handle(handlerInput: any) {
		try {
			const { request } = handlerInput.requestEnvelope;
			const slots = request.intent.slots;
			const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes.DeviceName;
			const actionType = slots?.ActionType?.value ? slots?.ActionType?.value : sessionAttributes.ActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes.SpaceType;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;

			// sessionAttributes.devices = devices;
			sessionAttributes.ActionType = actionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.ActionType = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.Location = spaceName;
			handlerInput.attributesManager.setSessionAttributes(sessionAttributes);

			let speechText = `Intent: ConfirmSpaceIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;

			// let speechText = `Attempting to ${actionType} the ${deviceType}`;
			// if (segmentName) {
			// 	speechText += ` in the ${segmentName}`;
			// }
			// if (spaceName) {
			// 	let devicesBySpace = await getDevicesBySpace(spaceName, segmentName, alexaUserId, actionType, deviceType);
			// 	let spaceDevices = devicesBySpace.devices;
			// 	let spaces = devicesBySpace.spaces;
			// 	if (spaceDevices.length > 1) {
			// 		if (spaces.length === 0) {
			// 			speechText = `I couldn't find a space named ${spaceName}. Please try again.`;
			// 		} else if (spaces.length === 1) {
			// 			speechText = `There are many devices with same ${deviceType} Device type. Please confirm which Device you want to ${actionType} in the ${segmentName}: \n`;
			// 			for (let device of spaceDevices) {
			// 				speechText += `${device}\n`;
			// 			}
			// 		}
			// 	} else if (spaceDevices.length === 0) {
			// 		if (spaces.length === 0) {
			// 			speechText = `I couldn't find a Space named ${spaceName}. Please try again.`;
			// 		} else {
			// 			speechText = `No devices found with ${deviceType} device type to perform ${actionType} in the ${spaceName}`;
			// 		}
			// 	} else if (spaceDevices.length === 1) {
			// 		let actionTemplate = await srvcActionTemplateReadById(spaceDevices[0].Item.ActionTemplates[0].id);
			// 		let device = await srvcDeviceReadById(spaceDevices[0].id);
			// 		let TriggeredAction = await handleActionTemplateTrigger({}, actionTemplate, device);
			// 		return handlerInput.responseBuilder.speak(speechText).getResponse();
			// 	}
			// }

			return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
		} catch (err) {
			throw err;
		}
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
		ConfirmDeviceNameIntentHandler,
		ConfirmSegmentIntentHandler,
		ConfirmSpaceIntentHandler,
		ControlDeviceIntentHandler,
		CheckDeviceStatusIntentHandler,
		SetDeviceSettingsIntentHandler
	)
	.withApiClient(new DefaultApiClient())
	.addErrorHandlers(GlobalErrorHandler)
	.addRequestInterceptors(LogRequestInterceptor)
	.addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
	.create();

export const askAdapter = new ExpressAdapter(skill, true, true);
