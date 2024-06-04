"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const adapter_1 = require("./alexa-adapter/adapter");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const prisma_1 = require("../../../data/prisma");
const ctrl_actionTemplate_1 = require("../../api/ctrl-actionTemplate");
const services_1 = require("../../../data/services");
const LogRequestInterceptor = {
    process(handlerInput) {
        // Log Request
        serverLogger_1.serverLogger.info(`ASK Request Recieved: {SessionId: ${handlerInput.requestEnvelope.session?.sessionId}, ApplicationId: ${handlerInput.requestEnvelope.session?.application.applicationId}, UserId: ${handlerInput.requestEnvelope.session?.user.userId}, Request: ${JSON.stringify(handlerInput.requestEnvelope.request)}}`, {
            operation: 'ALEXA',
            context: { request: handlerInput.requestEnvelope }
        });
    },
};
/**
 * Response Interceptor to log the response made to Alexa
 */
const LogResponseInterceptor = {
    process(handlerInput, response) {
        serverLogger_1.serverLogger.info(`ASK Request Sent for ${handlerInput.requestEnvelope.session?.sessionId}`, {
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
        if (handlerInput.requestEnvelope.session?.user.userId &&
            handlerInput.requestEnvelope.request.type === "IntentRequest" &&
            handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value &&
            handlerInput.requestEnvelope.request?.intent?.slots?.DeviceType?.value) {
            let devices;
            if (handlerInput.requestEnvelope.request?.intent?.slots?.Location?.value) {
                let segments = await prisma_1.postgres.segment.findMany({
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
                devices = await prisma_1.mongo.device.findMany({
                    where: {
                        id: {
                            in: segmentIds
                        },
                        Item: {
                            ActionTemplates: {
                                some: {
                                    utterences: {
                                        has: handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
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
                                            has: handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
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
            else {
                let project = await prisma_1.postgres.project.findFirst({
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
                devices = await prisma_1.mongo.device.findMany({
                    where: {
                        projectId: project?.id,
                        Item: {
                            ActionTemplates: {
                                some: {
                                    utterences: {
                                        has: handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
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
                                            has: handlerInput.requestEnvelope.request?.intent?.slots?.Action?.value +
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
            }
            else if (devices.length === 0) {
                speechText = `No devices found with ${deviceType} device type to perform ${action}.`;
                if (location) {
                    speechText += ` in the ${location}`;
                }
            }
            else {
                let actionTemplate = await (0, services_1.srvcActionTemplateReadById)(devices[0].Item.ActionTemplates[0].id);
                let device = await (0, services_1.srvcDeviceReadById)(devices[0].id);
                let TriggeredAction = await (0, ctrl_actionTemplate_1.handleActionTemplateTrigger)({}, actionTemplate, device);
                console.log("Action Created Successfully");
            }
        }
        return handlerInput.responseBuilder.speak(speechText).getResponse();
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
    .addRequestHandlers(LaunchRequestHandler, SessionEndedRequestHandler, exports.ControlDeviceIntentHandler, exports.CheckDeviceStatusIntentHandler, exports.SetDeviceSettingsIntentHandler)
    .addErrorHandlers(GlobalErrorHandler)
    .addRequestInterceptors(LogRequestInterceptor)
    .addResponseInterceptors(CardDebuggerResponseInterceptor, LogResponseInterceptor)
    .create();
exports.askAdapter = new adapter_1.ExpressAdapter(skill, true, true);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hbGV4YS1za2lsbHMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvY3RybC1hbGV4YS1za2lsbHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0NBQWlHO0FBRWpHLHFEQUF5RDtBQUN6RCwwRUFBdUU7QUFDdkUsaURBQXVEO0FBQ3ZELHVFQUE0RTtBQUM1RSxxREFBd0Y7QUFHeEYsTUFBTSxxQkFBcUIsR0FBRztJQUM3QixPQUFPLENBQUMsWUFBMEI7UUFDakMsY0FBYztRQUNkLDJCQUFZLENBQUMsSUFBSSxDQUNoQixxQ0FBcUMsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsU0FBUyxvQkFBb0IsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsV0FBVyxDQUFDLGFBQzFKLGFBQWEsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLE1BQU0sY0FBYyxJQUFJLENBQUMsU0FBUyxDQUFDLFlBQVksQ0FBQyxlQUFlLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFDbkk7WUFDQyxTQUFTLEVBQUUsT0FBTztZQUNsQixPQUFPLEVBQUUsRUFBRSxPQUFPLEVBQUUsWUFBWSxDQUFDLGVBQWUsRUFBRTtTQUNsRCxDQUNELENBQUM7SUFDSCxDQUFDO0NBQ0QsQ0FBQztBQUNGOztHQUVHO0FBQ0gsTUFBTSxzQkFBc0IsR0FBd0I7SUFDbkQsT0FBTyxDQUFDLFlBQTBCLEVBQUUsUUFBUTtRQUMzQywyQkFBWSxDQUFDLElBQUksQ0FBQyx3QkFBd0IsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsU0FBUyxFQUFFLEVBQUU7WUFDNUYsU0FBUyxFQUFFLE9BQU87WUFDbEIsT0FBTyxFQUFFLEVBQUUsT0FBTyxFQUFFLFlBQVksQ0FBQyxlQUFlLEVBQUUsUUFBUSxFQUFFO1NBQzVELENBQUMsQ0FBQztJQUNKLENBQUM7Q0FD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