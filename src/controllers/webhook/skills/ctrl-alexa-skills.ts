import { HandlerInput, ResponseBuilder, ResponseInterceptor, SkillBuilders, DefaultApiClient } from "ask-sdk-core";

import { ExpressAdapter } from "./alexa-adapter/adapter";
import { serverLogger } from "../../../middleware/logger/serverLogger";
import { mongo, postgres } from "../../../data/prisma";
import { handleActionTemplateTrigger } from "../../api/ctrl-actionTemplate";
import {
	srvcActionTemplateReadById,
	srvcDeviceReadById,
	srvcDeviceReadMany,
	srvcItemTypeReadMany,
	srvcSegmentReadMany,
} from "../../../data/services";
import { $Enums } from "../../../data/prisma/generated/mongoClient";

function sendProgressiveResponse(handlerInput: any) {
	// Send a progressive response
	try {
		const directiveServiceClient = handlerInput.serviceClientFactory.getDirectiveServiceClient();
		const requestId = handlerInput.requestEnvelope.request.requestId;
		const progressiveResponse = {
			header: {
				requestId,
			},
			directive: {
				type: "VoicePlayer.Speak",
				speech: "Please wait while I fetch the data.",
			},
		};

		directiveServiceClient.enqueue(progressiveResponse);
	} catch (err) {
		throw new Error("The skill is not allowed to send directives at the moment.");
	}
}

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
				ItemType: {
					OR: [
						{
							name: deviceType,
						},
						{
							synonyms: {
								has: deviceType,
							},
						},
					],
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
				ItemType: {
					OR: [
						{
							name: {
								equals: deviceType,
								mode: "insensitive",
							},
						},
						{
							synonyms: {
								has: deviceType,
							},
						},
					],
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
				ItemType: {
					OR: [
						{
							name: {
								equals: deviceType,
								mode: "insensitive",
							},
						},
						{
							synonyms: {
								has: deviceType,
							},
						},
					],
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

function filterDevicesByItemTypeName(devices: any[], itemTypeName: string) {
	let filteredDevices: any[] = [];
	devices.map((device) => {
		if (device.Item.ItemType.name.toLowerCase().includes(itemTypeName)) filteredDevices.push(device);
	});
	return filteredDevices;
}

function filterDevicesByDeviceName(devices: any[], deviceName: string) {
	let filteredDevices: any[] = [];
	devices.map((device) => {
		if (device.Item.ItemType.name.toLowerCase().includes(deviceName)) filteredDevices.push(device);
	});
	return filteredDevices;
}

function filterDevicesByComponentName(devices: any[], componentName: string) {
	let filteredDevices: any[] = [];
	devices.map((device) => {
		device.Components.map((component: any) => {
			if (componentName.toLowerCase().includes(component.associationType)) filteredDevices.push(device);
		});
	});
	return filteredDevices;
}

function filterDevicesByActionTemplate(devices: any[], utterence: string, actionTemplateType: $Enums.ActionTemplateType) {
	let filteredDevices: any[] = [];
	devices.map((device) => {
		device.Item.ActionTemplates.map((actionTemplate: any) => {
			if (actionTemplate.utterences.includes(utterence) && actionTemplate.actionTemplateType === actionTemplateType)
				filteredDevices.push(device);
		});
	});
	return filteredDevices;
}

async function filterDevicesBySegmentName(devices: any[], segments: any[], segmentName: string) {
	let filteredSegment: any;
	segments.map((segment) => {
		if (segment.name.toLowerCase().includes(segmentName)) filteredSegment = segment;
	});
	let filteredDevices: any[] = [];
	devices.map((device) => {
		if (device.segmentId === filteredSegment.id) filteredDevices.push(device);
	});
	return filteredDevices;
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
	async handle(handlerInput: HandlerInput) {
		// Typical voice response
		const speechText = `Hello from ${process.env.COMPANY_NAME}, what do you want to do?`;
		const rePromptText = "What do you want to do?";
		var builder: ResponseBuilder = handlerInput.responseBuilder.speak(speechText).reprompt(rePromptText);
		const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();

		let segments = await srvcSegmentReadMany({
			where: {
				Space: {
					alexaDeviceId: handlerInput.requestEnvelope.context.System.device?.deviceId,
				},
			},
			select: {
				id: true,
				name: true,
				DeviceIds: true,
			},
		});
		let segmentIds: string[] = [];
		let segmentNameEntites = segments.map((segment) => {
			segmentIds.push(segment.id);
			return { name: { value: segment.name.toLowerCase() } };
		});
		if (segmentNameEntites && segmentNameEntites.length > 0) {
			if (segmentNameEntites.length > 100) {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "Location",
							values: segmentNameEntites.splice(0, 100),
						},
					],
				});
			} else {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "Location",
							values: segmentNameEntites,
						},
					],
				});
			}
		}
		sessionAttributes.Segments = segments;

		let devices = await srvcDeviceReadMany({
			where: {
				segmentId: {
					in: segmentIds,
				},
			},
			select: {
				deviceName: true,
				Item: {
					select: {
						ItemType: {
							select: {
								name: true,
								synonyms: true,
								Parameters: {
									select: {
										name: true,
									},
								},
							},
						},
						ActionTemplates: {
							select: {
								utterences: true,
								type: true,
								componentNumbers: true,
								actionTemplateType: true,
							},
						},
					},
				},
				Components: {
					select: {
						name: true,
						componentNumber: true,
					},
				},
				segmentId: true,
			},
		});
		let itemTypeNames: string[] = [];
		let parameterNames: string[] = [];
		let itemTypeEntities: { name: { value: string; synonyms: string[] } }[] = [];
		let parameterEntities: { name: { value: string } }[] = [];
		let deviceNameEntities = devices.map((device: any) => {
			if (!itemTypeNames.includes(device?.Item?.ItemType?.name)) {
				itemTypeNames.push(device.Item.ItemType.name);
				itemTypeEntities.push({ name: { value: device.Item.ItemType.name.toLowerCase(), synonyms: device.Item.ItemType.synonyms } });
				if (device.Item.ItemType.Parameters && device.Item.ItemType.Parameters.length > 0) {
					device.Item.ItemType.Parameters.map((parameter: any) => {
						if (!parameterNames.includes(parameter.name)) {
							parameterNames.push(parameter.name);
							parameterEntities.push({ name: { value: parameter.name.toLowerCase() } });
						}
					});
				}
			}
			return { name: { value: device.deviceName.toLowerCase() } };
		});

		if (parameterEntities && parameterEntities.length > 0) {
			if (parameterEntities.length > 100) {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "SettingType",
							values: parameterEntities.splice(0, 100),
						},
					],
				});
			} else {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "SettingType",
							values: parameterEntities,
						},
					],
				});
			}
		}
		if (deviceNameEntities && deviceNameEntities.length > 0) {
			if (deviceNameEntities.length > 100) {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "DeviceName",
							values: deviceNameEntities.splice(0, 100),
						},
					],
				});
			} else {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "DeviceName",
							values: deviceNameEntities,
						},
					],
				});
			}
		}
		if (itemTypeEntities && itemTypeEntities.length > 0) {
			if (itemTypeEntities.length > 100) {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "DeviceType",
							values: itemTypeEntities.splice(0, 100),
						},
					],
				});
			} else {
				builder.addDirective({
					type: "Dialog.UpdateDynamicEntities",
					updateBehavior: "REPLACE",
					types: [
						{
							name: "DeviceType",
							values: itemTypeEntities,
						},
					],
				});
			}
		}
		sessionAttributes.Devices = devices;
		handlerInput.attributesManager.setSessionAttributes(sessionAttributes);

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
			let reprompt = false;

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes?.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes?.DeviceName;
			const controlActionType = slots?.ControlActionType?.value ? slots?.ControlActionType?.value : sessionAttributes?.ControlActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes?.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes?.SpaceType;
			const componentNumber = slots?.ComponentNumber?.value ? slots?.ComponentNumber?.value : sessionAttributes?.ComponentNumber;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;
			let devices = sessionAttributes.Devices;
			let segments = sessionAttributes.Segments;

			// sessionAttributes.Devices = devices;
			sessionAttributes.IntentType = "CONTROL";
			sessionAttributes.ControlActionType = controlActionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.DeviceName = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.SpaceType = spaceName;
			sessionAttributes.ComponentNumber = componentNumber;

			// let speechText = `Intent: ControllDeviceIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;
			let speechText = "I'm sorry, I didn't catch that. Could you rephrase ?";
			if (devices && devices.length > 0 && controlActionType) {
				devices = filterDevicesByActionTemplate(devices, controlActionType, "CONTROL");
			} else {
				if (devices.length === 0) speechText = "I'm sorry, You didn't setup any Devices.";
				else if (!controlActionType) speechText = "I'm sorry, Please provide what action do i need to provide.";
			}

			if (controlActionType && deviceType && devices.length > 0) {
				sessionAttributes.Devices = devices;
				speechText = `Attempting to ${controlActionType} the ${deviceType}`;
				devices = filterDevicesByItemTypeName(devices, deviceType);
				if (devices.length === 0) {
					devices = filterDevicesByDeviceName(devices, deviceType);
					if (devices.length === 0) {
						devices = filterDevicesByComponentName(devices, deviceType);
						if (devices.length === 0) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
						}
					}
				}
				if (devices.length === 1) {
					if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
					else if (devices[0].Item.ActionTemplates.length === 1) {
						let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
						let device = await srvcDeviceReadById(devices[0].id);
						await handleActionTemplateTrigger({}, actionTemplate, device);
						return handlerInput.responseBuilder.speak(speechText).getResponse();
					} else if (devices[0].Item.ActionTemplates.length > 1) {
						sessionAttributes.Devices = devices;
						if (componentNumber) {
							devices[0].Item.ActionTemplates.filter((actionTemplate: any) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
								let device = await srvcDeviceReadById(devices[0].id);
								await handleActionTemplateTrigger({}, actionTemplate, device);
								return handlerInput.responseBuilder.speak(speechText).getResponse();
							} else if (devices[0].Item.ActionTemplates.length > 1)
								speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
						} else {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with device component number`;
						}
					}
				} else if (devices.length > 1) {
					sessionAttributes.Devices = devices;
					if (segmentName && segments.length > 0) {
						devices = filterDevicesBySegmentName(devices, segments, segmentName);
						if (devices.length === 0) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
						} else if (devices.length === 1) {
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
								let device = await srvcDeviceReadById(devices[0].id);
								await handleActionTemplateTrigger({}, actionTemplate, device);
								return handlerInput.responseBuilder.speak(speechText).getResponse();
							} else if (devices[0].Item.ActionTemplates.length > 1) {
								sessionAttributes.Devices = devices;
								if (componentNumber) {
									devices[0].Item.ActionTemplates.filter((actionTemplate: any) =>
										actionTemplate.componentNumbers.include(componentNumber)
									); //! this is true even for [1,2,3] but component number is only 1
									if (devices[0].Item.ActionTemplates.length === 0)
										speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
									else if (devices[0].Item.ActionTemplates.length === 1) {
										let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
										let device = await srvcDeviceReadById(devices[0].id);
										await handleActionTemplateTrigger({}, actionTemplate, device);
										return handlerInput.responseBuilder.speak(speechText).getResponse();
									} else if (devices[0].Item.ActionTemplates.length > 1)
										speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
								} else {
									reprompt = true;
									handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
									speechText = `Please rephrase your command with device component number`;
								}
							}
						} else if (devices.length > 1) {
							sessionAttributes.Devices = devices;
							if (deviceName) {
								devices = filterDevicesByDeviceName(devices, deviceName);
								if (devices.length === 0) {
									reprompt = true;
									handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
									speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
								} else if (devices.length === 1) {
									if (devices[0].Item.ActionTemplates.length === 0)
										speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
									else if (devices[0].Item.ActionTemplates.length === 1) {
										let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
										let device = await srvcDeviceReadById(devices[0].id);
										await handleActionTemplateTrigger({}, actionTemplate, device);
										return handlerInput.responseBuilder.speak(speechText).getResponse();
									} else if (devices[0].Item.ActionTemplates.length > 1) {
										sessionAttributes.Devices = devices;
										if (componentNumber) {
											devices[0].Item.ActionTemplates.filter((actionTemplate: any) =>
												actionTemplate.componentNumbers.include(componentNumber)
											); //! this is true even for [1,2,3] but component number is only 1
											if (devices[0].Item.ActionTemplates.length === 0)
												speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
											else if (devices[0].Item.ActionTemplates.length === 1) {
												let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
												let device = await srvcDeviceReadById(devices[0].id);
												await handleActionTemplateTrigger({}, actionTemplate, device);
												return handlerInput.responseBuilder.speak(speechText).getResponse();
											} else if (devices[0].Item.ActionTemplates.length > 1)
												speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
										} else {
											reprompt = true;
											handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
											speechText = `Please rephrase your command with device component number`;
										}
									}
								}
							} else {
								reprompt = true;
								handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
								speechText = `Please rephrase your command with the device name`;
							}
						}
					} else {
						if (!segmentName) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with the room in which your device located`;
						} else if (segments.length > 0) speechText = `I'm sorry, You didn't setup any Rooms.`;
					}
				}
			}
			if (reprompt) return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
			else return handlerInput.responseBuilder.speak(speechText).getResponse();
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
			let reprompt = false;

			const intentType = sessionAttributes.IntentType;
			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes.DeviceName;
			const controlActionType = slots?.ControlActionType?.value ? slots?.ControlActionType?.value : sessionAttributes.ControlActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes.SpaceType;
			const componentNumber = slots?.ComponentNumber?.value ? slots?.ComponentNumber?.value : sessionAttributes.ComponentNumber;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;
			const settingValue = slots?.SettingValue?.value ? slots?.SettingValue?.value : sessionAttributes?.SettingValue;
			const settingType = slots?.SettingType?.value ? slots?.SettingType?.value : sessionAttributes?.SettingType;
			let devices = sessionAttributes.Devices;

			// sessionAttributes.Devices = devices;

			sessionAttributes.ControlActionType = controlActionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.DeviceName = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.SpaceType = spaceName;
			sessionAttributes.ComponentNumber = componentNumber;

			let speechText = `I'm sorry, I didn't catch that. Could you rephrase ?`;
			if (devices.length > 0 && controlActionType) {
				devices = filterDevicesByActionTemplate(devices, controlActionType, "CONTROL");
			} else {
				if (devices.length === 0) speechText = "I'm sorry, You didn't setup any Devices.";
				else if (!controlActionType) speechText = "I'm sorry, Please provide what action do i need to provide.";
			}

			if (deviceName && intentType) {
				speechText = `Attempting to ${controlActionType} the ${deviceType}`;
				devices = filterDevicesByDeviceName(devices, deviceName);
				if (devices.length === 0) {
					reprompt = true;
					handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
					speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
				} else if (devices.length === 1) {
					if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
					else if (devices[0].Item.ActionTemplates.length === 1) {
						if (intentType === "CONTROL") {
							let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
							let device = await srvcDeviceReadById(devices[0].id);
							await handleActionTemplateTrigger({}, actionTemplate, device);
							return handlerInput.responseBuilder.speak(speechText).getResponse();
						} else if (intentType === "SET") {
							if (settingType && settingValue) {
								let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
								let device = await srvcDeviceReadById(devices[0].id);
								await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
								return handlerInput.responseBuilder.speak(speechText).getResponse();
							} else {
								speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
							}
						}
					} else if (devices[0].Item.ActionTemplates.length > 1) {
						sessionAttributes.Devices = devices;
						if (componentNumber) {
							devices[0].Item.ActionTemplates.filter((actionTemplate: any) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								if (intentType === "CONTROL") {
									let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(devices[0].id);
									await handleActionTemplateTrigger({}, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else if (intentType === "SET") {
									if (settingType && settingValue) {
										let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
										let device = await srvcDeviceReadById(devices[0].id);
										await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
										return handlerInput.responseBuilder.speak(speechText).getResponse();
									} else {
										speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
									}
								}
							} else if (devices[0].Item.ActionTemplates.length > 1)
								speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
						} else {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with device component number`;
						}
					}
				}
			}

			if (reprompt) return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
			else return handlerInput.responseBuilder.speak(speechText).getResponse();
		} catch (err) {
			throw err;
		}
	},
};

export const ConfirmSegmentNameIntentHandler = {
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
			let reprompt = false;

			const intentType = sessionAttributes.IntentType;
			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes.DeviceName;
			const controlActionType = slots?.ControlActionType?.value ? slots?.ControlActionType?.value : sessionAttributes.ControlActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes.Location;
			const componentNumber = slots?.ComponentNumber?.value ? slots?.ComponentNumber?.value : sessionAttributes?.ComponentNumber;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes.SpaceType;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;
			const settingValue = slots?.SettingValue?.value ? slots?.SettingValue?.value : sessionAttributes?.SettingValue;
			const settingType = slots?.SettingType?.value ? slots?.SettingType?.value : sessionAttributes?.SettingType;
			let devices = sessionAttributes.Devices;
			let segments = sessionAttributes.Segments;

			// sessionAttributes.Devices = devices;
			sessionAttributes.ControlActionType = controlActionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.DeviceName = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.Location = spaceName;
			sessionAttributes.ComponentNumber = componentNumber;

			let speechText = `I'm sorry, I didn't catch that. Could you rephrase ?`;
			if (devices.length > 0 && controlActionType) {
				devices = filterDevicesByActionTemplate(devices, controlActionType, "CONTROL");
			} else {
				if (devices.length === 0) speechText = "I'm sorry, You didn't setup any Devices.";
				else if (!controlActionType) speechText = "I'm sorry, Please provide what action do i need to provide.";
			}

			if (segmentName) {
				speechText = `Attempting to ${controlActionType} the ${deviceType}`;
				devices = await filterDevicesBySegmentName(devices, segments, segmentName);
				if (devices.length === 0) {
					reprompt = true;
					handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
					speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
				}
				if (devices.length === 1) {
					if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
					else if (devices[0].Item.ActionTemplates.length === 1) {
						if (intentType === "CONTROL") {
							let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
							let device = await srvcDeviceReadById(devices[0].id);
							await handleActionTemplateTrigger({}, actionTemplate, device);
							return handlerInput.responseBuilder.speak(speechText).getResponse();
						} else if (intentType === "SET") {
							if (settingType && settingValue) {
								let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
								let device = await srvcDeviceReadById(devices[0].id);
								await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
								return handlerInput.responseBuilder.speak(speechText).getResponse();
							} else {
								speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
							}
						}
					} else if (devices[0].Item.ActionTemplates.length > 1) {
						sessionAttributes.Devices = devices;
						if (componentNumber) {
							devices[0].Item.ActionTemplates.filter((actionTemplate: any) => actionTemplate.componentNumbers.include(componentNumber));
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								if (intentType === "CONTROL") {
									let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(devices[0].id);
									await handleActionTemplateTrigger({}, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else if (intentType === "SET") {
									if (settingType && settingValue) {
										let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
										let device = await srvcDeviceReadById(devices[0].id);
										await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
										return handlerInput.responseBuilder.speak(speechText).getResponse();
									} else {
										speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
									}
								}
							} else if (devices[0].Item.ActionTemplates.length > 1)
								speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
						} else {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with the device name`;
						}
					}
				}
				if (devices.length > 1) {
					sessionAttributes.Devices = devices;
					if (deviceName) {
						devices = filterDevicesByDeviceName(devices, deviceName);
						if (devices.length === 0) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
						} else if (devices.length === 1) {
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								if (intentType === "CONTROL") {
									let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(devices[0].id);
									await handleActionTemplateTrigger({}, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else if (intentType === "SET") {
									if (settingType && settingValue) {
										let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
										let device = await srvcDeviceReadById(devices[0].id);
										await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
										return handlerInput.responseBuilder.speak(speechText).getResponse();
									} else {
										speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
									}
								}
							} else if (devices[0].Item.ActionTemplates.length > 1) {
								sessionAttributes.Devices = devices;
								if (componentNumber) {
									devices[0].Item.ActionTemplates.filter((actionTemplate: any) =>
										actionTemplate.componentNumbers.include(componentNumber)
									); //! this is true even for [1,2,3] but component number is only 1
									if (devices[0].Item.ActionTemplates.length === 0)
										speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
									else if (devices[0].Item.ActionTemplates.length === 1) {
										if (intentType === "CONTROL") {
											let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
											let device = await srvcDeviceReadById(devices[0].id);
											await handleActionTemplateTrigger({}, actionTemplate, device);
											return handlerInput.responseBuilder.speak(speechText).getResponse();
										} else if (intentType === "SET") {
											if (settingType && settingValue) {
												let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
												let device = await srvcDeviceReadById(devices[0].id);
												await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
												return handlerInput.responseBuilder.speak(speechText).getResponse();
											} else {
												speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
											}
										}
									} else if (devices[0].Item.ActionTemplates.length > 1)
										speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
								} else {
									reprompt = true;
									handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
									speechText = `Please rephrase your command with device component number`;
								}
							}
						}
					} else {
						reprompt = true;
						handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
						speechText = `Please rephrase your command with the device name`;
					}
				}
			}

			if (reprompt) return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
			else return handlerInput.responseBuilder.speak(speechText).getResponse();
		} catch (err) {
			throw err;
		}
	},
};

export const SetDeviceSettingsIntentHandler = {
	canHandle(handlerInput: HandlerInput) {
		return (
			handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "SetDeviceSettings"
		);
	},
	async handle(handlerInput: any) {
		try {
			const { request } = handlerInput.requestEnvelope;
			const slots = request.intent.slots;
			const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();
			let reprompt = false;

			const deviceType = slots?.DeviceType?.value ? slots?.DeviceType?.value : sessionAttributes?.DeviceType;
			const deviceName = slots?.DeviceName?.value ? slots?.DeviceName?.value : sessionAttributes?.DeviceName;
			const setActionType = slots?.SetActionType?.value ? slots?.SetActionType?.value : sessionAttributes?.SetActionType;
			const segmentName = slots?.Location?.value ? slots?.Location?.value : sessionAttributes?.Location;
			const spaceName = slots?.SpaceType?.value ? slots?.SpaceType?.value : sessionAttributes?.SpaceType;
			const settingValue = slots?.SettingValue?.value ? slots?.SettingValue?.value : sessionAttributes?.SettingValue;
			const settingType = slots?.SettingType?.value ? slots?.SettingType?.value : sessionAttributes?.SettingType;
			const componentNumber = slots?.ComponentNumber?.value ? slots?.ComponentNumber?.value : sessionAttributes?.ComponentNumber;
			const alexaUserId = handlerInput?.requestEnvelope?.session?.user?.userId;
			let devices = sessionAttributes.Devices;
			let segments = sessionAttributes.Segments;

			// sessionAttributes.Devices = devices;
			sessionAttributes.IntentType = "SET";
			sessionAttributes.SetActionType = setActionType;
			sessionAttributes.DeviceType = deviceType;
			sessionAttributes.DeviceName = deviceName;
			sessionAttributes.Location = segmentName;
			sessionAttributes.SpaceType = spaceName;
			sessionAttributes.SettingType = settingType;
			sessionAttributes.SettingValue = settingValue;
			sessionAttributes.ComponentNumber = componentNumber;

			// let speechText = `Intent: ControllDeviceIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName}`;
			let speechText = "I'm sorry, I didn't catch that. Could you rephrase ?";
			if (devices.length > 0 && setActionType) {
				devices = filterDevicesByActionTemplate(devices, setActionType, "SET");
			} else {
				if (devices.length === 0) speechText = "I'm sorry, You didn't setup any Devices.";
				else if (!setActionType) speechText = "I'm sorry, Please provide what action do i need to provide.";
			}

			if (setActionType && deviceType && devices.length > 0) {
				sessionAttributes.Devices = devices;
				speechText = `Attempting to ${setActionType} the ${deviceType}`;
				devices = filterDevicesByItemTypeName(devices, deviceType);
				if (devices.length === 0) {
					devices = filterDevicesByDeviceName(devices, deviceType);
					if (devices.length === 0) {
						devices = filterDevicesByComponentName(devices, deviceType);
						if (devices.length === 0) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
						}
					}
				}
				if (devices.length === 1) {
					if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
					else if (devices[0].Item.ActionTemplates.length === 1) {
						if (settingType && settingValue) {
							let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
							let device = await srvcDeviceReadById(devices[0].id);
							await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
							return handlerInput.responseBuilder.speak(speechText).getResponse();
						} else {
							speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
						}
					} else if (devices[0].Item.ActionTemplates.length > 1) {
						sessionAttributes.Devices = devices;
						if (componentNumber) {
							devices[0].Item.ActionTemplates.filter((actionTemplate: any) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								if (settingType && settingValue) {
									let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(devices[0].id);
									await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else {
									speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
								}
							} else if (devices[0].Item.ActionTemplates.length > 1) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
						} else {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with device component number`;
						}
					}
				} else if (devices.length > 1) {
					sessionAttributes.Devices = devices;
					if (segmentName && segments.length > 0) {
						devices = filterDevicesBySegmentName(devices, segments, segmentName);
						if (devices.length === 0) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
						} else if (devices.length === 1) {
							if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
							else if (devices[0].Item.ActionTemplates.length === 1) {
								if (settingType && settingValue) {
									let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
									let device = await srvcDeviceReadById(devices[0].id);
									await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
									return handlerInput.responseBuilder.speak(speechText).getResponse();
								} else {
									speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
								}
							} else if (devices[0].Item.ActionTemplates.length > 1) {
								sessionAttributes.Devices = devices;
								if (componentNumber) {
									devices[0].Item.ActionTemplates.filter((actionTemplate: any) =>
										actionTemplate.componentNumbers.include(componentNumber)
									); //! this is true even for [1,2,3] but component number is only 1
									if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
									else if (devices[0].Item.ActionTemplates.length === 1) {
										if (settingType && settingValue) {
											let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
											let device = await srvcDeviceReadById(devices[0].id);
											await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
											return handlerInput.responseBuilder.speak(speechText).getResponse();
										} else {
											speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
										}
									} else if (devices[0].Item.ActionTemplates.length > 1)
										speechText = `Cannot perform ${setActionType} on ${deviceType}`;
								} else {
									reprompt = true;
									handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
									speechText = `Please rephrase your command with device component number`;
								}
							}
						} else if (devices.length > 1) {
							sessionAttributes.Devices = devices;
							if (deviceName) {
								devices = filterDevicesByDeviceName(devices, deviceName);
								if (devices.length === 0) {
									reprompt = true;
									handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
									speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
								} else if (devices.length === 1) {
									if (devices[0].Item.ActionTemplates.length === 0) speechText = `Cannot perform ${setActionType} on ${deviceType}`;
									else if (devices[0].Item.ActionTemplates.length === 1) {
										if (settingType && settingValue) {
											let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
											let device = await srvcDeviceReadById(devices[0].id);
											await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
											return handlerInput.responseBuilder.speak(speechText).getResponse();
										} else {
											speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
										}
									} else if (devices[0].Item.ActionTemplates.length > 1) {
										sessionAttributes.Devices = devices;
										if (componentNumber) {
											devices[0].Item.ActionTemplates.filter((actionTemplate: any) =>
												actionTemplate.componentNumbers.include(componentNumber)
											); //! this is true even for [1,2,3] but component number is only 1
											if (devices[0].Item.ActionTemplates.length === 0)
												speechText = `Cannot perform ${setActionType} on ${deviceType}`;
											else if (devices[0].Item.ActionTemplates.length === 1) {
												if (settingType && settingValue) {
													let actionTemplate = await srvcActionTemplateReadById(devices[0].Item.ActionTemplates[0].id);
													let device = await srvcDeviceReadById(devices[0].id);
													await handleActionTemplateTrigger({ settingType: settingValue }, actionTemplate, device);
													return handlerInput.responseBuilder.speak(speechText).getResponse();
												} else {
													speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
												}
											} else if (devices[0].Item.ActionTemplates.length > 1)
												speechText = `Cannot perform ${setActionType} on ${deviceType}`;
										} else {
											reprompt = true;
											handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
											speechText = `Please rephrase your command with device component number`;
										}
									}
								}
							} else {
								reprompt = true;
								handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
								speechText = `Please rephrase your command with the device name`;
							}
						}
					} else {
						if (!segmentName) {
							reprompt = true;
							handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
							speechText = `Please rephrase your command with the room in which your device located`;
						} else if (segments.length > 0) speechText = `I'm sorry, You didn't setup any Rooms.`;
					}
				}
			}
			if (reprompt) return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
			else return handlerInput.responseBuilder.speak(speechText).getResponse();
		} catch (err) {
			throw err;
		}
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
		ConfirmDeviceNameIntentHandler,
		ConfirmSegmentNameIntentHandler,
		SetDeviceSettingsIntentHandler,
		CheckDeviceStatusIntentHandler
	)
	.withApiClient(new DefaultApiClient())
	.addErrorHandlers(GlobalErrorHandler)
	.addRequestInterceptors(LogRequestInterceptor)
	.addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
	.create();

export const askAdapter = new ExpressAdapter(skill, true, true);
