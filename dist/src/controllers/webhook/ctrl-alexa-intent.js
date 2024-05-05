"use strict";
// import { SmapiClientBuilder, StandardSmapiClientBuilder } from "ask-smapi-sdk";
// import { Request } from "express";
// import { serverLogger } from "../../middleware/logger/serverLogger";
// // Amazon Developer Credentials
// const clientId: string = "your-amazon-client-id";
// const clientSecret: string = "your-amazon-client-secret";
// const accessToken: string = "your-vendor-id";
// // Skill and Model Info
// const skillId: string = "your-skill-id";
// const stage: string = "development";
// const locale: string = "en-US";
// // Initialize SMAPI Client
// const smapiClient = new SmapiClientBuilder()
// 	.withAccessTokenConfig({
//         accessToken: accessToken,
//         clientId: clientId,
//         clientSecret: clientSecret,
//     })
// 	.client();
// async function updateInteractionModel(obj: any): Promise<void> {
//     try {
//         let model = await smapiClient.getInteractionModelV1(skillId, stage, locale);
//         // Assuming model has a types array and we want to add a new type
//         if(!model.interactionModel.languageModel.types) throw new Error('Could not find an interaction model, with this skillId.')
// 		model.interactionModel.languageModel.types.push({
//             name: "LIST_OF_COLORS",
//             values: [
//                 { name: { value: "red", synonyms: ["crimson", "cherry"] } },
//                 { name: { value: "blue", synonyms: ["azure", "cobalt"] } }
//             ]
//         });
//         await smapiClient.updateInteractionModelCatalogV1(cata);
//         console.log("Interaction model updated successfully.");
//     } catch (error) {
//         console.error("Error updating interaction model:", error);
//     }
// }
// async function updateInteractionModel() {
//     try {
//         // 1. Get the current skill package
//         const exportResponse = await smapiClient.createExportRequestForSkillV1(skillId, stage);
//         const exportId = exportResponse;
//         await smapiClient.waitForExportRequestStatusV1(skillId, exportId);
//         const downloadResponse = await smapiClient.getExportResponseV1(skillId, exportId);
//         // 2. Download the skill package (assuming the URL and method to handle download is known)
//         const skillPackage = downloadResponse.downloadUrl; // Use this URL to download the package
//         // Modify the skill package (you would extract, modify, and repackage it here)
//         // 3. Upload the updated skill package
//         const importResponse = await smapiClient.createImportRequestForSkillPackageV1(skillId, {
//             vendorId,
//             location: skillPackage // This should be the URL to the updated package hosted by you
//         });
//         console.log('Import initiated, response:', importResponse);
//     } catch (error) {
//         console.error('Failed to update interaction model:', error);
//     }
// }
// async function getInteractionModel(): Promise<any> {
//     try {
//         const response = await smapiClient.getInteractionModelV1(skillId, stage, locale);
//         console.log("Interaction model fetched successfully.");
//         console.log(JSON.stringify(response, null, 2));
//         return response; // Return the model for further processing if needed
//     } catch (error) {
//         console.error("Error fetching interaction model:", error);
//         throw error;
//     }
// }
// async function deletePartOfInteractionModel(): Promise<void> {
//     try {
//         let model = await smapiClient.getInteractionModelV1(skillId, stage, locale);
//         // Assume we want to remove a type named "LIST_OF_COLORS"
//         model.interactionModel.languageModel.types = model.interactionModel.languageModel.types.filter(type => type.name !== "LIST_OF_COLORS");
//         await smapiClient.updateInteractionModelV1(skillId, stage, locale, model);
//         console.log("Part of the interaction model deleted successfully.");
//     } catch (error) {
//         console.error("Error deleting part of the interaction model:", error);
//     }
// }
// // Refresh Device Type Values in the Alexa Model
// export async function refreshDeviceTypeValues(): Promise<void> {
// 	const currentModel: InteractionModelData = await getInteractionModel();
// 	const newDeviceTypes: DeviceType[] = await fetchDeviceTypesFromDatabase();
// 	let deviceTypeSlot = currentModel.interactionModel.languageModel.types.find((type) => type.name === "DeviceType");
// 	if (deviceTypeSlot) {
// 		deviceTypeSlot.values = newDeviceTypes.map((device) => ({
// 			id: device.id.toString(),
// 			name: {
// 				value: device.name,
// 				synonyms: device.synonyms,
// 			},
// 		}));
// 		await updateInteractionModel(currentModel);
// 	} else {
// 		throw new Error("DeviceType slot not found in the interaction model.");
// 	}
// }
// export const handleAlexaResponse = (req: Request) => {
// 	const intentName = req.body.request.intent.name;
// 	const device = req.body.request.intent.slots.Device.value; // Assume a slot named 'Device'
// 	serverLogger.info(intentName);
// 	return sendAlexaResponse(`Turning on the ${device}`);
// };
// function handleTurnOnDevice(req, res) {
// 	const device = req.body.request.intent.slots.Device.value; // Assume a slot named 'Device'
// 	console.log(`Turning on ${device}`);
// 	// Logic to turn on the device through your IoT middleware
// 	// For example, send a message to your MQTT broker here
// 	// Respond to Alexa
// 	sendAlexaResponse(`Turning on the ${device}`);
// }
// function handleTurnOffDevice(req, res) {
// 	const device = req.body.request.intent.slots.Device.value; // Assume a slot named 'Device'
// 	console.log(`Turning off ${device}`);
// 	// Logic to turn off the device through your IoT middleware
// 	// For example, send a message to your MQTT broker here
// 	// Respond to Alexa
// 	sendAlexaResponse(`Turning off the ${device}`);
// }
// function handleUnknownIntent() {
// 	sendAlexaResponse("I'm sorry, I didn't understand that command.");
// }
// function sendAlexaResponse(speechText) {
// 	const response = {
// 		version: "1.0",
// 		response: {
// 			outputSpeech: {
// 				type: "PlainText",
// 				text: speechText,
// 			},
// 			shouldEndSession: true,
// 		},
// 	};
// }
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hbGV4YS1pbnRlbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvd2ViaG9vay9jdHJsLWFsZXhhLWludGVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUEsa0ZBQWtGO0FBRWxGLHFDQUFxQztBQUNyQyx1RUFBdUU7QUFFdkUsa0NBQWtDO0FBQ2xDLG9EQUFvRDtBQUNwRCw0REFBNEQ7QUFDNUQsZ0RBQWdEO0FBRWhELDBCQUEwQjtBQUMxQiwyQ0FBMkM7QUFDM0MsdUNBQXVDO0FBQ3ZDLGtDQUFrQztBQUVsQyw2QkFBNkI7QUFDN0IsK0NBQStDO0FBQy9DLDRCQUE0QjtBQUM1QixvQ0FBb0M7QUFDcEMsOEJBQThCO0FBQzlCLHNDQUFzQztBQUN0QyxTQUFTO0FBQ1QsY0FBYztBQUVkLG1FQUFtRTtBQUNuRSxZQUFZO0FBQ1osdUZBQXVGO0FBQ3ZGLDRFQUE0RTtBQUM1RSxxSUFBcUk7QUFDckksc0RBQXNEO0FBQ3RELHNDQUFzQztBQUN0Qyx3QkFBd0I7QUFDeEIsK0VBQStFO0FBQy9FLDZFQUE2RTtBQUM3RSxnQkFBZ0I7QUFDaEIsY0FBYztBQUNkLG1FQUFtRTtBQUNuRSxrRUFBa0U7QUFDbEUsd0JBQXdCO0FBQ3hCLHFFQUFxRTtBQUNyRSxRQUFRO0FBQ1IsSUFBSTtBQUVKLDRDQUE0QztBQUM1QyxZQUFZO0FBQ1osOENBQThDO0FBQzlDLGtHQUFrRztBQUNsRywyQ0FBMkM7QUFDM0MsNkVBQTZFO0FBQzdFLDZGQUE2RjtBQUU3RixxR0FBcUc7QUFDckcscUdBQXFHO0FBRXJHLHlGQUF5RjtBQUV6RixpREFBaUQ7QUFDakQsbUdBQW1HO0FBQ25HLHdCQUF3QjtBQUN4QixvR0FBb0c7QUFDcEcsY0FBYztBQUNkLHNFQUFzRTtBQUN0RSx3QkFBd0I7QUFDeEIsdUVBQXVFO0FBQ3ZFLFFBQVE7QUFDUixJQUFJO0FBRUosdURBQXVEO0FBQ3ZELFlBQVk7QUFDWiw0RkFBNEY7QUFDNUYsa0VBQWtFO0FBQ2xFLDBEQUEwRDtBQUMxRCxnRkFBZ0Y7QUFDaEYsd0JBQXdCO0FBQ3hCLHFFQUFxRTtBQUNyRSx1QkFBdUI7QUFDdkIsUUFBUTtBQUNSLElBQUk7QUFHSixpRUFBaUU7QUFDakUsWUFBWTtBQUNaLHVGQUF1RjtBQUN2RixvRUFBb0U7QUFDcEUsa0pBQWtKO0FBQ2xKLHFGQUFxRjtBQUNyRiw4RUFBOEU7QUFDOUUsd0JBQXdCO0FBQ3hCLGlGQUFpRjtBQUNqRixRQUFRO0FBQ1IsSUFBSTtBQUdKLG1EQUFtRDtBQUNuRCxtRUFBbUU7QUFDbkUsMkVBQTJFO0FBQzNFLDhFQUE4RTtBQUU5RSxzSEFBc0g7QUFDdEgseUJBQXlCO0FBQ3pCLDhEQUE4RDtBQUM5RCwrQkFBK0I7QUFDL0IsYUFBYTtBQUNiLDBCQUEwQjtBQUMxQixpQ0FBaUM7QUFDakMsUUFBUTtBQUNSLFNBQVM7QUFFVCxnREFBZ0Q7QUFDaEQsWUFBWTtBQUNaLDRFQUE0RTtBQUM1RSxLQUFLO0FBQ0wsSUFBSTtBQUVKLHlEQUF5RDtBQUN6RCxvREFBb0Q7QUFDcEQsOEZBQThGO0FBQzlGLGtDQUFrQztBQUNsQyx5REFBeUQ7QUFDekQsS0FBSztBQUVMLDBDQUEwQztBQUMxQyw4RkFBOEY7QUFDOUYsd0NBQXdDO0FBRXhDLDhEQUE4RDtBQUM5RCwyREFBMkQ7QUFFM0QsdUJBQXVCO0FBQ3ZCLGtEQUFrRDtBQUNsRCxJQUFJO0FBRUosMkNBQTJDO0FBQzNDLDhGQUE4RjtBQUM5Rix5Q0FBeUM7QUFFekMsK0RBQStEO0FBQy9ELDJEQUEyRDtBQUUzRCx1QkFBdUI7QUFDdkIsbURBQW1EO0FBQ25ELElBQUk7QUFFSixtQ0FBbUM7QUFDbkMsc0VBQXNFO0FBQ3RFLElBQUk7QUFFSiwyQ0FBMkM7QUFDM0Msc0JBQXNCO0FBQ3RCLG9CQUFvQjtBQUNwQixnQkFBZ0I7QUFDaEIscUJBQXFCO0FBQ3JCLHlCQUF5QjtBQUN6Qix3QkFBd0I7QUFDeEIsUUFBUTtBQUNSLDZCQUE2QjtBQUM3QixPQUFPO0FBQ1AsTUFBTTtBQUNOLElBQUkifQ==