"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ConfirmSegmentNameIntentHandler = exports.ConfirmDeviceNameIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const adapter_1 = require("./alexa-adapter/adapter");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const prisma_1 = require("../../../data/prisma");
const ctrl_actionTemplate_1 = require("../../api/ctrl-actionTemplate");
const services_1 = require("../../../data/services");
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
        const speechText = `Hello from ${process.env.COMPANY_NAME}, what do you want to do?`;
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