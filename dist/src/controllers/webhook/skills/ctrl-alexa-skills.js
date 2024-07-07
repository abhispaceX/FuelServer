"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ConfirmSegmentNameIntentHandler = exports.ConfirmDeviceNameIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const adapter_1 = require("./alexa-adapter/adapter");
const serverLogger_1 = require("../../../core/utils/logger/serverLogger");
const prisma_1 = require("../../../core/prisma");
const ctrl_actionTemplate_1 = require("../../api/ctrl-actionTemplate");
const services_1 = require("../../../core/services");
function sendProgressiveResponse(handlerInput) {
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
    }
    catch (err) {
        throw new Error("The skill is not allowed to send directives at the moment.");
    }
}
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
function filterDevicesByItemTypeName(devices, itemTypeName) {
    let filteredDevices = [];
    devices.map((device) => {
        if (device.Item.ItemType.name.toLowerCase().includes(itemTypeName))
            filteredDevices.push(device);
    });
    return filteredDevices;
}
function filterDevicesByDeviceName(devices, deviceName) {
    let filteredDevices = [];
    devices.map((device) => {
        if (device.Item.ItemType.name.toLowerCase().includes(deviceName))
            filteredDevices.push(device);
    });
    return filteredDevices;
}
function filterDevicesByComponentName(devices, componentName) {
    let filteredDevices = [];
    devices.map((device) => {
        device.Components.map((component) => {
            if (componentName.toLowerCase().includes(component.associationType))
                filteredDevices.push(device);
        });
    });
    return filteredDevices;
}
function filterDevicesByActionTemplate(devices, utterence, actionTemplateType) {
    let filteredDevices = [];
    devices.map((device) => {
        device.Item.ActionTemplates.map((actionTemplate) => {
            if (actionTemplate.utterences.includes(utterence) && actionTemplate.actionTemplateType === actionTemplateType)
                filteredDevices.push(device);
        });
    });
    return filteredDevices;
}
async function filterDevicesBySegmentName(devices, segments, segmentName) {
    let filteredSegment;
    segments.map((segment) => {
        if (segment.name.toLowerCase().includes(segmentName))
            filteredSegment = segment;
    });
    let filteredDevices = [];
    devices.map((device) => {
        if (device.segmentId === filteredSegment.id)
            filteredDevices.push(device);
    });
    return filteredDevices;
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
    async handle(handlerInput) {
        // Typical voice response
        const speechText = `Hello from ${process.env.ORGANIZATION_NAME}, what do you want to do?`;
        const rePromptText = "What do you want to do?";
        var builder = handlerInput.responseBuilder.speak(speechText).reprompt(rePromptText);
        const sessionAttributes = handlerInput.attributesManager.getSessionAttributes();
        let segments = await (0, services_1.srvcSegmentReadMany)({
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
        let segmentIds = [];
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
            }
            else {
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
        let devices = await (0, services_1.srvcDeviceReadMany)({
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
        let itemTypeNames = [];
        let parameterNames = [];
        let itemTypeEntities = [];
        let parameterEntities = [];
        let deviceNameEntities = devices.map((device) => {
            if (!itemTypeNames.includes(device?.Item?.ItemType?.name)) {
                itemTypeNames.push(device.Item.ItemType.name);
                itemTypeEntities.push({ name: { value: device.Item.ItemType.name.toLowerCase(), synonyms: device.Item.ItemType.synonyms } });
                if (device.Item.ItemType.Parameters && device.Item.ItemType.Parameters.length > 0) {
                    device.Item.ItemType.Parameters.map((parameter) => {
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
            }
            else {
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
            }
            else {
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
            }
            else {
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
            }
            else {
                if (devices.length === 0)
                    speechText = "I'm sorry, You didn't setup any Devices.";
                else if (!controlActionType)
                    speechText = "I'm sorry, Please provide what action do i need to provide.";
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
                    if (devices[0].Item.ActionTemplates.length === 0)
                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                    else if (devices[0].Item.ActionTemplates.length === 1) {
                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                    }
                    else if (devices[0].Item.ActionTemplates.length > 1) {
                        sessionAttributes.Devices = devices;
                        if (componentNumber) {
                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                        }
                        else {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `Please rephrase your command with device component number`;
                        }
                    }
                }
                else if (devices.length > 1) {
                    sessionAttributes.Devices = devices;
                    if (segmentName && segments.length > 0) {
                        devices = filterDevicesBySegmentName(devices, segments, segmentName);
                        if (devices.length === 0) {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
                        }
                        else if (devices.length === 1) {
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1) {
                                sessionAttributes.Devices = devices;
                                if (componentNumber) {
                                    devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                                    if (devices[0].Item.ActionTemplates.length === 0)
                                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                    else if (devices[0].Item.ActionTemplates.length === 1) {
                                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                                    }
                                    else if (devices[0].Item.ActionTemplates.length > 1)
                                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                }
                                else {
                                    reprompt = true;
                                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                    speechText = `Please rephrase your command with device component number`;
                                }
                            }
                        }
                        else if (devices.length > 1) {
                            sessionAttributes.Devices = devices;
                            if (deviceName) {
                                devices = filterDevicesByDeviceName(devices, deviceName);
                                if (devices.length === 0) {
                                    reprompt = true;
                                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                    speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
                                }
                                else if (devices.length === 1) {
                                    if (devices[0].Item.ActionTemplates.length === 0)
                                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                    else if (devices[0].Item.ActionTemplates.length === 1) {
                                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                                    }
                                    else if (devices[0].Item.ActionTemplates.length > 1) {
                                        sessionAttributes.Devices = devices;
                                        if (componentNumber) {
                                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                                            if (devices[0].Item.ActionTemplates.length === 0)
                                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                                            }
                                            else if (devices[0].Item.ActionTemplates.length > 1)
                                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                        }
                                        else {
                                            reprompt = true;
                                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                            speechText = `Please rephrase your command with device component number`;
                                        }
                                    }
                                }
                            }
                            else {
                                reprompt = true;
                                handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                speechText = `Please rephrase your command with the device name`;
                            }
                        }
                    }
                    else {
                        if (!segmentName) {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `Please rephrase your command with the room in which your device located`;
                        }
                        else if (segments.length > 0)
                            speechText = `I'm sorry, You didn't setup any Rooms.`;
                    }
                }
            }
            if (reprompt)
                return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
            else
                return handlerInput.responseBuilder.speak(speechText).getResponse();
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
            }
            else {
                if (devices.length === 0)
                    speechText = "I'm sorry, You didn't setup any Devices.";
                else if (!controlActionType)
                    speechText = "I'm sorry, Please provide what action do i need to provide.";
            }
            if (deviceName && intentType) {
                speechText = `Attempting to ${controlActionType} the ${deviceType}`;
                devices = filterDevicesByDeviceName(devices, deviceName);
                if (devices.length === 0) {
                    reprompt = true;
                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                    speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
                }
                else if (devices.length === 1) {
                    if (devices[0].Item.ActionTemplates.length === 0)
                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                    else if (devices[0].Item.ActionTemplates.length === 1) {
                        if (intentType === "CONTROL") {
                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                        }
                        else if (intentType === "SET") {
                            if (settingType && settingValue) {
                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                            }
                            else {
                                speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                            }
                        }
                    }
                    else if (devices[0].Item.ActionTemplates.length > 1) {
                        sessionAttributes.Devices = devices;
                        if (componentNumber) {
                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                if (intentType === "CONTROL") {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else if (intentType === "SET") {
                                    if (settingType && settingValue) {
                                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                                    }
                                    else {
                                        speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                    }
                                }
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                        }
                        else {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `Please rephrase your command with device component number`;
                        }
                    }
                }
            }
            if (reprompt)
                return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
            else
                return handlerInput.responseBuilder.speak(speechText).getResponse();
        }
        catch (err) {
            throw err;
        }
    },
};
exports.ConfirmSegmentNameIntentHandler = {
    canHandle(handlerInput) {
        return (handlerInput.requestEnvelope.request.type === "IntentRequest" && handlerInput.requestEnvelope.request.intent.name === "ConfirmSegmentName");
    },
    async handle(handlerInput) {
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
            }
            else {
                if (devices.length === 0)
                    speechText = "I'm sorry, You didn't setup any Devices.";
                else if (!controlActionType)
                    speechText = "I'm sorry, Please provide what action do i need to provide.";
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
                    if (devices[0].Item.ActionTemplates.length === 0)
                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                    else if (devices[0].Item.ActionTemplates.length === 1) {
                        if (intentType === "CONTROL") {
                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                        }
                        else if (intentType === "SET") {
                            if (settingType && settingValue) {
                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                            }
                            else {
                                speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                            }
                        }
                    }
                    else if (devices[0].Item.ActionTemplates.length > 1) {
                        sessionAttributes.Devices = devices;
                        if (componentNumber) {
                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber));
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                if (intentType === "CONTROL") {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else if (intentType === "SET") {
                                    if (settingType && settingValue) {
                                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                                    }
                                    else {
                                        speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                    }
                                }
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                        }
                        else {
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
                        }
                        else if (devices.length === 1) {
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                if (intentType === "CONTROL") {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else if (intentType === "SET") {
                                    if (settingType && settingValue) {
                                        let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                        let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                        await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                        return handlerInput.responseBuilder.speak(speechText).getResponse();
                                    }
                                    else {
                                        speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                    }
                                }
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1) {
                                sessionAttributes.Devices = devices;
                                if (componentNumber) {
                                    devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                                    if (devices[0].Item.ActionTemplates.length === 0)
                                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                    else if (devices[0].Item.ActionTemplates.length === 1) {
                                        if (intentType === "CONTROL") {
                                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                                        }
                                        else if (intentType === "SET") {
                                            if (settingType && settingValue) {
                                                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                                await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                                return handlerInput.responseBuilder.speak(speechText).getResponse();
                                            }
                                            else {
                                                speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                            }
                                        }
                                    }
                                    else if (devices[0].Item.ActionTemplates.length > 1)
                                        speechText = `Cannot perform ${controlActionType} on ${deviceType}`;
                                }
                                else {
                                    reprompt = true;
                                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                    speechText = `Please rephrase your command with device component number`;
                                }
                            }
                        }
                    }
                    else {
                        reprompt = true;
                        handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                        speechText = `Please rephrase your command with the device name`;
                    }
                }
            }
            if (reprompt)
                return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
            else
                return handlerInput.responseBuilder.speak(speechText).getResponse();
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
    async handle(handlerInput) {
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
            }
            else {
                if (devices.length === 0)
                    speechText = "I'm sorry, You didn't setup any Devices.";
                else if (!setActionType)
                    speechText = "I'm sorry, Please provide what action do i need to provide.";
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
                    if (devices[0].Item.ActionTemplates.length === 0)
                        speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                    else if (devices[0].Item.ActionTemplates.length === 1) {
                        if (settingType && settingValue) {
                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                        }
                        else {
                            speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                        }
                    }
                    else if (devices[0].Item.ActionTemplates.length > 1) {
                        sessionAttributes.Devices = devices;
                        if (componentNumber) {
                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                if (settingType && settingValue) {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else {
                                    speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                }
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1)
                                speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                        }
                        else {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `Please rephrase your command with device component number`;
                        }
                    }
                }
                else if (devices.length > 1) {
                    sessionAttributes.Devices = devices;
                    if (segmentName && segments.length > 0) {
                        devices = filterDevicesBySegmentName(devices, segments, segmentName);
                        if (devices.length === 0) {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
                        }
                        else if (devices.length === 1) {
                            if (devices[0].Item.ActionTemplates.length === 0)
                                speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                if (settingType && settingValue) {
                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                }
                                else {
                                    speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                }
                            }
                            else if (devices[0].Item.ActionTemplates.length > 1) {
                                sessionAttributes.Devices = devices;
                                if (componentNumber) {
                                    devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                                    if (devices[0].Item.ActionTemplates.length === 0)
                                        speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                                    else if (devices[0].Item.ActionTemplates.length === 1) {
                                        if (settingType && settingValue) {
                                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                                        }
                                        else {
                                            speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                        }
                                    }
                                    else if (devices[0].Item.ActionTemplates.length > 1)
                                        speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                                }
                                else {
                                    reprompt = true;
                                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                    speechText = `Please rephrase your command with device component number`;
                                }
                            }
                        }
                        else if (devices.length > 1) {
                            sessionAttributes.Devices = devices;
                            if (deviceName) {
                                devices = filterDevicesByDeviceName(devices, deviceName);
                                if (devices.length === 0) {
                                    reprompt = true;
                                    handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                    speechText = `I'm sorry, I didn't found any Device. Could you rephrase ?`;
                                }
                                else if (devices.length === 1) {
                                    if (devices[0].Item.ActionTemplates.length === 0)
                                        speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                                    else if (devices[0].Item.ActionTemplates.length === 1) {
                                        if (settingType && settingValue) {
                                            let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                            let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                            await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                            return handlerInput.responseBuilder.speak(speechText).getResponse();
                                        }
                                        else {
                                            speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                        }
                                    }
                                    else if (devices[0].Item.ActionTemplates.length > 1) {
                                        sessionAttributes.Devices = devices;
                                        if (componentNumber) {
                                            devices[0].Item.ActionTemplates.filter((actionTemplate) => actionTemplate.componentNumbers.include(componentNumber)); //! this is true even for [1,2,3] but component number is only 1
                                            if (devices[0].Item.ActionTemplates.length === 0)
                                                speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                                            else if (devices[0].Item.ActionTemplates.length === 1) {
                                                if (settingType && settingValue) {
                                                    let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                                                    let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                                                    await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({ settingType: settingValue }, actionTemplate, device);
                                                    return handlerInput.responseBuilder.speak(speechText).getResponse();
                                                }
                                                else {
                                                    speechText = "I'm sorry, I didn't catch the values. Could you rephrase ?";
                                                }
                                            }
                                            else if (devices[0].Item.ActionTemplates.length > 1)
                                                speechText = `Cannot perform ${setActionType} on ${deviceType}`;
                                        }
                                        else {
                                            reprompt = true;
                                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                            speechText = `Please rephrase your command with device component number`;
                                        }
                                    }
                                }
                            }
                            else {
                                reprompt = true;
                                handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                                speechText = `Please rephrase your command with the device name`;
                            }
                        }
                    }
                    else {
                        if (!segmentName) {
                            reprompt = true;
                            handlerInput.attributesManager.setSessionAttributes(sessionAttributes);
                            speechText = `Please rephrase your command with the room in which your device located`;
                        }
                        else if (segments.length > 0)
                            speechText = `I'm sorry, You didn't setup any Rooms.`;
                    }
                }
            }
            if (reprompt)
                return handlerInput.responseBuilder.speak(speechText).reprompt(speechText).getResponse();
            else
                return handlerInput.responseBuilder.speak(speechText).getResponse();
        }
        catch (err) {
            throw err;
        }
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
    .addRequestHandlers(LaunchRequestHandler, SessionEndedRequestHandler, exports.ControlDeviceIntentHandler, exports.ConfirmDeviceNameIntentHandler, exports.ConfirmSegmentNameIntentHandler, exports.SetDeviceSettingsIntentHandler, exports.CheckDeviceStatusIntentHandler)
    .withApiClient(new ask_sdk_core_1.DefaultApiClient())
    .addErrorHandlers(GlobalErrorHandler)
    .addRequestInterceptors(LogRequestInterceptor)
    .addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
    .create();
exports.askAdapter = new adapter_1.ExpressAdapter(skill, true, true);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hbGV4YS1za2lsbHMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvY3RybC1hbGV4YS1za2lsbHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0NBQW1IO0FBRW5ILHFEQUF5RDtBQUN6RCwwRUFBdUU7QUFDdkUsaURBQXVEO0FBQ3ZELHVFQUE0RTtBQUM1RSxxREFNZ0M7QUFHaEMsU0FBUyx1QkFBdUIsQ0FBQyxZQUFpQjtJQUNqRCw4QkFBOEI7SUFDOUIsSUFBSSxDQUFDO1FBQ0osTUFBTSxzQkFBc0IsR0FBRyxZQUFZLENBQUMsb0JBQW9CLENBQUMseUJBQXlCLEVBQUUsQ0FBQztRQUM3RixNQUFNLFNBQVMsR0FBRyxZQUFZLENBQUMsZUFBZSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUM7UUFDakUsTUFBTSxtQkFBbUIsR0FBRztZQUMzQixNQUFNLEVBQUU7Z0JBQ1AsU0FBUzthQUNUO1lBQ0QsU0FBUyxFQUFFO2dCQUNWLElBQUksRUFBRSxtQkFBbUI7Z0JBQ3pCLE1BQU0sRUFBRSxxQ0FBcUM7YUFDN0M7U0FDRCxDQUFDO1FBRUYsc0JBQXNCLENBQUMsT0FBTyxDQUFDLG1CQUFtQixDQUFDLENBQUM7SUFDckQsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLElBQUksS0FBSyxDQUFDLDREQUE0RCxDQUFDLENBQUM7SUFDL0UsQ0FBQztBQUNGLENBQUM7QUFFRCxLQUFLLFVBQVUsbUJBQW1CLENBQ2pDLFdBQW1CLEVBQ25CLFdBQW1CLEVBQ25CLFVBQWtCLEVBQ2xCLFVBQWtCLEVBQ2xCLFNBQW1CLEVBQ25CLFlBQWlCLEVBQ2pCLGVBQXVCO0lBRXZCLFlBQVksR0FBRyxZQUFZLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO0lBQ2hELElBQUksUUFBUSxHQUFHLE1BQU0sSUFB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