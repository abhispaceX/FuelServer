"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ask_sdk_core_1 = require("ask-sdk-core");
const adapter_1 = require("./alexa-adapter/adapter");
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const LogRequestInterceptor = {
    process(handlerInput) {
        // Log Request
        serverLogger_1.serverLogger.info(`ASK Request Recieved: {SessionId: ${handlerInput.requestEnvelope.session?.sessionId}, ApplicationId: ${handlerInput.requestEnvelope.session?.application.applicationId}, UserId: ${handlerInput.requestEnvelope.session?.user.userId}, Request: ${JSON.stringify(handlerInput.requestEnvelope.request)}}`, handlerInput.requestEnvelope);
    },
};
/**
 * Response Interceptor to log the response made to Alexa
 */
const LogResponseInterceptor = {
    process(handlerInput, response) {
        serverLogger_1.serverLogger.info(`ASK Request Sent for ${handlerInput.requestEnvelope.session?.sessionId}`, response);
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
    handle(handlerInput) {
        const { request } = handlerInput.requestEnvelope;
        const slots = request.intent.slots;
        const deviceType = slots.DeviceType.value;
        const action = slots.Action.value;
        const location = slots.Location ? slots.Location.value : "the location";
        // Constructing the speech response
        let speechText = `Attempting to ${action} the ${deviceType}`;
        if (slots.Location) {
            speechText += ` in the ${location}`;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hbGV4YS1za2lsbHMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9za2lsbHMvY3RybC1hbGV4YS1za2lsbHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0NBQWlHO0FBRWpHLHFEQUF5RDtBQUN6RCwwRUFBdUU7QUFFdkUsTUFBTSxxQkFBcUIsR0FBRztJQUM3QixPQUFPLENBQUMsWUFBMEI7UUFDakMsY0FBYztRQUNkLDJCQUFZLENBQUMsSUFBSSxDQUNoQixxQ0FBcUMsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsU0FBUyxvQkFDbkYsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsV0FBVyxDQUFDLGFBQ25ELGFBQWEsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLE1BQU0sY0FBYyxJQUFJLENBQUMsU0FBUyxDQUFDLFlBQVksQ0FBQyxlQUFlLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFDbkksWUFBWSxDQUFDLGVBQWUsQ0FDNUIsQ0FBQztJQUNILENBQUM7Q0FDRCxDQUFDO0FBQ0Y7O0dBRUc7QUFDSCxNQUFNLHNCQUFzQixHQUF3QjtJQUNuRCxPQUFPLENBQUMsWUFBMEIsRUFBRSxRQUFRO1FBQzNDLDJCQUFZLENBQUMsSUFBSSxDQUFDLHdCQUF3QixZQUFZLENBQUMsZUFBZSxDQUFDLE9BQU8sRUFBRSxTQUFTLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztJQUN4RyxDQUFDO0NBQ0QsQ0FBQztBQUVGOzs7R0FHRztBQUNILE1BQU0sa0JBQWtCLEdBQUc7SUFDMUIsU0FBUyxDQUFDLFlBQTBCLEVBQUUsS0FBVTtRQUMvQyxnQ0FBZ0M7UUFDaEMseUVBQXlFO1FBQ3pFLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztJQUNELE1BQU0sQ0FBQyxZQUEwQixFQUFFLEtBQVU7UUFDNUMsWUFBWTtRQUNaLDJCQUFZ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