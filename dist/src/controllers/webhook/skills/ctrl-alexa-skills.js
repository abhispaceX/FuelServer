"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ConfirmSpaceIntentHandler = exports.ConfirmSegmentIntentHandler = exports.ConfirmDeviceNameIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const adapter_1 = require("./alexa-adapter/adapter");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const prisma_1 = require("../../../data/prisma");
const ctrl_actionTemplate_1 = require("../../api/ctrl-actionTemplate");
const services_1 = require("../../../data/services");
async function getDevicesBySegment(segmentName, alexaUserId, actionType, deviceType, deviceIds, settingValue, componentNumber) {
    settingValue = settingValue ? settingValue : "";
    let segments = await (0, services_1.srvcSegmentReadMany)({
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
            if (!deviceIds.includes(deviceId))
                deviceIds.push(deviceId);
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
    let devices = await prisma_1.mongo.device.findMany({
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
async function getDevicesBySpace(spaceName, segmentName, alexaUserId, actionType, deviceType, deviceIds, settingValue, componentNumber) {
    settingValue = settingValue ? settingValue : "";
    let spaces = await prisma_1.postgres.space.findMany({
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
                        if (!deviceIds.includes(deviceId))
                            deviceIds.push(deviceId);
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
    let devices = await prisma_1.mongo.device.findMany({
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
async function getDevicesByUser(alexaUserId, actionType, deviceType, settingValue, componentNumber) {
    settingValue = settingValue ? settingValue : "";
    let project = await prisma_1.postgres.project.findFirst({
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
    let devices = await prisma_1.mongo.device.findMany({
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
async function getDevicesByName(deviceName, actionType, deviceType, deviceIds, settingValue, componentNumber) {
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
    let devices = await prisma_1.mongo.device.findMany({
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
    process(handlerInput) {
        // Log Request
        serverLogger_1.serverLogger.info(`ASK Request Recieved: {SessionId: ${handlerInput.requestEnvelope.session?.sessionId}, ApplicationId: ${handlerInput.requestEnvelope.session?.application.applicationId}, UserId: ${handlerInput.requestEnvelope.session?.user.userId}, Request: ${JSON.stringify(handlerInput.requestEnvelope.request)}}`, {
            operation: "ALEXA",
            context: { request: handlerInput.requestEnvelope },
        });
    },
};
/**
 * Response Interceptor to log the response made to Alexa
 */
const LogResponseInterceptor = {
    process(handlerInput, response) {
        serverLogger_1.serverLogger.info(`ASK Request Sent for ${handlerInput.requestEnvelope.session?.sessionId}`, {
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
    canHandle(handlerInput, error) {
        // handle all type of exceptions
        // Note : To filter on certain type of exceptions use error.type property
        return true;
    },
    handle(handlerInput, error) {
        // Log Error
        serverLogger_1.serverLogger.error(`ASK Error Occured: ${error}`);
        // Respond back to Alexa
        const speechText = "I'm sorry, I didn't catch that. Could you rephrase ?";
        return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
    },
};
// Generic function to check interface availability on calling device
function supportsInterface(handlerInput, interfaceName) {
    const interfaces = (((handlerInput.requestEnvelope.context || {}).System || {}).device || {}).supportedInterfaces || {};
    return interfaces[interfaceName] !== null && interfaces[interfaceName] !== undefined;
}
// Check for AudioPlayer Interface availability on calling device
function supportsAudioPlayer(handlerInput) {
    return supportsInterface(handlerInput, "AudioPlayer");
}
// Check for APL Interface availability on calling device
function supportsAPL(handlerInput) {
    return supportsInterface(handlerInput, "Alexa.Presentation.APL");
}
// Check for Display Interface availability on calling device
function supportsDisplay(handlerInput) {
    return supportsInterface(handlerInput, "Display");
}
/**
 * Sample LaunchRequest Handler to illustrate
 * Interface support on calling device
 */
const LaunchRequestHandler = {
    canHandle(handlerInput) {
        return handlerInput.requestEnvelope.request.type === "LaunchRequest";
    },
    handle(handlerInput) {
        // Typical voice response
        const speechText = `Hello from ${process.env.COMPANY_NAME}, what do you want to do?`;
        const rePromptText = "What do you want to do?";
        var builder = handlerInput.responseBuilder.speak(speechText).reprompt(rePromptText);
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
    process(handlerInput, response) {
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
    canHandle(handlerInput) {
        return handlerInput.requestEnvelope.request.type === "SessionEndedRequest";
    },
    handle(handlerInput) {
        // Log the reason why the session was ended
        const reason = handlerInput.requestEnvelope.request.reason;
        serverLogger_1.serverLogger.info(`ASK Session Ended: ${reason}`);
        // Respond back to Alexa (empty response)
        return handlerInput.responseBuilder.getResponse();
    },
};
exports.ControlDeviceIntentHandler = {
    canHandle(handlerInput) {
        return handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ControlDevice";
    },
    async handle(handlerInput) {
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
                }
                else if (userDevices.devices.length === 1) {
                    if (segmentName)
                        speechText += ` in the ${segmentName}`;
                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(userDevices.devices[0].Item.ActionTemplates[0].id);
                    let device = await (0, services_1.srvcDeviceReadById)(userDevices.devices[0].id);
                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                }
                else if (userDevices.devices.length > 1) {
                    if (segmentName) {
                        speechText += ` in the ${segmentName}`;
                        let deviceIds = userDevices.devices.map((device) => device.id);
                        let segmentDevices = await getDevicesBySegment(segmentName, alexaUserId, actionType, deviceType, deviceIds, settingValue, componentNumber);
                        if (segmentDevices.devices.length === 0) {
                            speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
                        }
                        else if (segmentDevices.devices.length === 1) {
                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(segmentDevices.devices[0].Item.ActionTemplates[0].id);
                            let device = await (0, services_1.srvcDeviceReadById)(segmentDevices.devices[0].id);
                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                        }
                        else if (segmentDevices.devices.length > 1) {
                            if (spaceName) {
                                let deviceIds = segmentDevices.devices.map((device) => device.id);
                                let spaceDevices = await getDevicesBySpace(spaceName, segmentName, alexaUserId, actionType, deviceType, deviceIds, settingValue, componentNumber);
                                if (spaceDevices.devices.length === 0) {
                                    speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
                                }
                                else if (spaceDevices.devices.length === 1) {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(spaceDevices.devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(spaceDevices.devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else if (spaceDevices.devices.length > 1) {
                                    if (deviceName) {
                                        let devices = await getDevicesByName(deviceName, actionType, deviceType, deviceIds, settingValue, componentNumber);
                                        if (devices.length === 0) {
                                            speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
                                        }
                                        else if (devices.length > 0) {
                                            devices.map(async (e) => {
                                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(e.Item.ActionTemplates[0].id);
                                                let device = await (0, services_1.srvcDeviceReadById)(e.id);
                                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                                            });
                                        }
                                    }
                                    else {
                                        speechText = `Many Devices found in ${spaceName}, provide Device's name.`;
                                    }
                                }
                            }
                            else {
                                speechText = `Many Devices found in ${segmentName}, provide its Space name.`;
                            }
                        }
                    }
                    else {
                        speechText = `Many Devices found with ${deviceType} device type, provide its Location name.`;
                    }
                }
            }
            else {
                speechText = `Intent: ConfirmDeviceNameIntent \nActionType: ${actionType} \nDeviceType: ${deviceType} \nDeviceName: ${deviceName} \nLocation: ${segmentName} \nSpaceType: ${spaceName} \nSettingValue: ${settingValue}`;
            }
            return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
        }
        catch (err) {
            throw err;
        }
    },
};
exports.ConfirmDeviceNameIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmDeviceName");
    },
    async handle(handlerInput) {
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
        }
        catch (err) {
            throw err;
        }
    },
};
exports.ConfirmSegmentIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmSegmentName");
    },
    async handle(handlerInput) {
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
        }
        catch (err) {
            throw err;
        }
    },
};
exports.ConfirmSpaceIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmSpaceName");
    },
    async handle(handlerInput) {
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
        }
        catch (err) {
            throw err;
        }
    },
};
exports.SetDeviceSettingsIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "SetDeviceSettings");
    },
    handle(handlerInput) {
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
exports.CheckDeviceStatusIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "CheckDeviceStatus");
    },
    handle(handlerInput) {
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
const skill = ask_sdk_core_1.SkillBuilders.custom()
    .addRequestHandlers(LaunchRequestHandler, SessionEndedRequestHandler, exports.ConfirmDeviceNameIntentHandler, exports.ConfirmSegmentIntentHandler, exports.ConfirmSpaceIntentHandler, exports.ControlDeviceIntentHandler, exports.CheckDeviceStatusIntentHandler, exports.SetDeviceSettingsIntentHandler)
    .withApiClient(new ask_sdk_core_1.DefaultApiClient())
    .addErrorHandlers(GlobalErrorHandler)
    .addRequestInterceptors(LogRequestInterceptor)
    .addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
    .create();
exports.askAdapter = new adapter_1.ExpressAdapter(skill, true, true);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hbGV4YS1za2lsbHMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvY3RybC1hbGV4YS1za2lsbHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0NBQW1IO0FBRW5ILHFEQUF5RDtBQUN6RCwwRUFBdUU7QUFDdkUsaURBQXVEO0FBQ3ZELHVFQUE0RTtBQUM1RSxxREFPZ0M7QUFHaEMsS0FBSyxVQUFVLG1CQUFtQixDQUNqQyxXQUFtQixFQUNuQixXQUFtQixFQUNuQixVQUFrQixFQUNsQixVQUFrQixFQUNsQixTQUFtQixFQUNuQixZQUFpQixFQUNqQixlQUF1QjtJQUV2QixZQUFZLEdBQUcsWUFBWSxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztJQUNoRCxJQUFJLFFBQVEsR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUM7UUFDeEMsS0FBSyxFQUFFO1lBQ04sSUFBSSxFQUFFO2dCQUNMLE1BQU0sRUFBRSxXQUFXO2FBQ25CO1lBQ0QsS0FBSyxFQUFFO2dCQUNOLE9BQU8sRUFBRTtvQkFDUixRQUFRLEVBQUU7d0JBQ1QsSUFBSSxFQUFFOzRCQUNMLFdBQVcsRUFBRSxXQUFXO3lCQUN4QjtxQkFDRDtpQkFDRDthQUNEO1lBQ0QsU0FBUyxFQUFFO2dCQUNWLE9BQU8sRUFBRSxTQUFTO2FBQ2xCO1NBQ0Q7UUFDRCxNQUFNLEVBQUU7WUFDUCxJQUFJLEVBQUUsSUFBSTtZQUNWLFNBQVMsRUFBRSxJQUFJO1lBQ2YsS0FBSyxFQUFFLElBQUk7U0FDWDtLQUNELENBQUMsQ0FBQztJQUNILFNBQVMsR0FBRyxFQUFFLENBQUM7SUFDZixRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7UUFDeEIsS0FBSyxJQUFJLFFBQVEsSUFBSSxPQUFPLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDeEMsSUFBSSxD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