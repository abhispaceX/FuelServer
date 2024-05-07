"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.devAskAdapter = exports.askAdapter = exports.CheckDeviceStatusIntentHandler = exports.SetDeviceSettingsIntentHandler = exports.ControlDeviceIntentHandler = void 0;
const ExpressAdapterDev = __importStar(require("ask-sdk-express-adapter"));
const ask_sdk_core_1 = require("ask-sdk-core");
const index_1 = require("./alexa/index");
const serverLogger_1 = require("../logger/serverLogger");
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
        const speechText = `Hello from ${process.env.COMPANY_NAME}`;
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
exports.askAdapter = new index_1.ExpressAdapter(skill, false, false);
exports.devAskAdapter = new ExpressAdapterDev.ExpressAdapter(skill, false, false);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXctYWxleGEtaW50ZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL21pZGRsZXdhcmUvaW50ZW50cy9tdy1hbGV4YS1pbnRlbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSwyRUFBNkQ7QUFFN0QsK0NBQWlHO0FBRWpHLHlDQUErQztBQUMvQyx5REFBc0Q7QUFFdEQsTUFBTSxxQkFBcUIsR0FBRztJQUM3QixPQUFPLENBQUMsWUFBMEI7UUFDakMsY0FBYztRQUNkLDJCQUFZLENBQUMsSUFBSSxDQUNoQixxQ0FBcUMsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsU0FBUyxvQkFDbkYsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsV0FBVyxDQUFDLGFBQ25ELGFBQWEsWUFBWSxDQUFDLGVBQWUsQ0FBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLE1BQU0sY0FBYyxJQUFJLENBQUMsU0FBUyxDQUFDLFlBQVksQ0FBQyxlQUFlLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFDbkksWUFBWSxDQUFDLGVBQWUsQ0FDNUIsQ0FBQztJQUNILENBQUM7Q0FDRCxDQUFDO0FBQ0Y7O0dBRUc7QUFDSCxNQUFNLHNCQUFzQixHQUF3QjtJQUNuRCxPQUFPLENBQUMsWUFBMEIsRUFBRSxRQUFRO1FBQzNDLDJCQUFZLENBQUMsSUFBSSxDQUFDLHdCQUF3QixZQUFZLENBQUMsZUFBZSxDQUFDLE9BQU8sRUFBRSxTQUFTLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztJQUN4RyxDQUFDO0NBQ0QsQ0FBQztBQUVGOzs7R0FHRztBQUNILE1BQU0sa0JBQWtCLEdBQUc7SUFDMUIsU0FBUyxDQUFDLFlBQTBCLEVBQUUsS0FBVTtRQUMvQyxnQ0FBZ0M7UUFDaEMseUVBQXlFO1FBQ3pFLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztJQUNELE1BQU0sQ0FBQyxZQUEwQixFQUFFLEtBQVU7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