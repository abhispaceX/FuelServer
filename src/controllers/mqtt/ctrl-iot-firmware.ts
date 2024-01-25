import * as fs from "fs"; // Use promises interface

import { bootTemplate, componentReadFunction, conditionTemplate, deviceReadFunction, lockTemplate, otaInitializeTemplate, otaRequestTemplate, readTemplate, syncTemplate, topicConditionTemplate, topicTemplate, writeTemplate } from "./ctrl-iot-template";
import { configMqttFileTemplate, configWebSocketFileTemplate, mainMqttFileTemplate, mainWebSocketFileTemplate, utilsMqttFileTemplate, utilsWebSocketFileTemplate } from "./ctrl-iot-fileTemplate";
import { mongo, postgres } from "../../data/prisma";

import Handlebars from "handlebars";
import { S3 } from "aws-sdk";
import { Stream } from "stream";
import { listThingGroupsForThing } from "./ctrl-iot-thing";

var archiver = require("archiver");

const caCertificate = process.env.CACERT;

// Register a custom helper to output raw content
Handlebars.registerHelper("raw", function (value: string) {
	return new Handlebars.SafeString(value);
});

type handleGenerateArduinoFirmware = {
	wifiPassword?: string;
	ssid?: string;
};

type handleCompiledTemplate = {
	privateKey: string;
	certification: string;
	caCertificate: string;
	awsEndPoint: string;
	wifiPassword: string;
	ssid: string;
	thingGroupName: string;
	thingTypeName: string;
	thingId: string;
}


/**
 * Generates an Arduino IoT sketch code based on the provided request data.
 *
 * @async
 * @function
 * @name generateInoFile
 * @param {Request} req - The Express request object containing information to generate the Arduino code.
 * @returns {Promise<string>} - Creates a file with Arduino IoT sketch code saves it and returns the file name.
 * @throws {Error} Throws an error if there's an issue generating the code.
 *   Example: `Error: Unable to generate Arduino code.`
 */
export const generateArduinoFirmware = async (data: handleGenerateArduinoFirmware, deviceId: string) => {
	try {
		if (deviceId) {
			let device = await mongo.device.findUnique({
				where: {
					id: deviceId,
				},
				include: {
					ConnectionPolicy: {
						include: {
							Certificate: true,
						},
					},
					Item: {
						include: {
							ItemType: true,
							ItemConfiguration: {
								select: {
									componentCount: true,
									ItemConfigParameters: {
										include: {
											Parameter: true,
										},
									},
								},
							},
						},
					},
					Components: true,
				},
			});

			let mainTemplate = mainMqttFileTemplate();
			let configTemplate = configMqttFileTemplate();
			let utilsTemplate = utilsMqttFileTemplate();

			if(device?.ConnectionPolicy?.communicationType === "WEBSOCKET") {
				mainTemplate = mainWebSocketFileTemplate();
				configTemplate = configWebSocketFileTemplate();
				utilsTemplate = utilsWebSocketFileTemplate();
			}

			let generatedConfigCode, generatedMainCode, generateUtilsCode;
			const configCompiledTemplate = Handlebars.compile(configTemplate);
			const mainCompiledTemplate = Handlebars.compile(mainTemplate);
			const utilsCompiledTemplate = Handlebars.compile(utilsTemplate);

			let messagingPolicies = await mongo.messagingPolicy.findMany({
				where: {
					communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
				},
				include: {
					Parameters: true,
				},
			});

			let topicFunction = ``;
			let topicCondition = ``;
			let topicObject: any = {};
			let topicPublish = ``;

			for (let messagingPolicy of messagingPolicies) {
				let condition = ``;
				for (let parameter of messagingPolicy.Parameters) {
					let parameterType = "";
					if (parameter.type == "BOOLEAN") {
						parameterType = "bool";
					} else if (parameter.type == "INTEGER" || parameter.type == "INTEGER_RANGE") {
						parameterType = "int";
					} else if (parameter.type == "FLOAT" || parameter.type == "FLOAT_RANGE") {
						parameterType = "float";
					} else if (parameter.type == "STRING" || parameter.type == "ARRAY") {
						parameterType = "string";
					} else if (parameter.type == "JSON") {
						parameterType = "JsonObject";
					}
					let returnCondition = conditionTemplate(parameter, parameterType);
					condition += returnCondition != undefined ? returnCondition : "";
				}
				let splitTopic = messagingPolicy.topic.split("/");
				splitTopic[3] = splitTopic.slice(3).join("");
				let topicName: string = "";
				if (messagingPolicy.topic.includes("@{deviceId}")) {
					topicName = splitTopic[3]===""?"device":splitTopic[3];
					if(messagingPolicy.commandType !== "PUBLISH") {
						topicObject[topicName] = messagingPolicy.topic.replace("@{deviceId}", device?.id || "");
						if(topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
							topicCondition += topicConditionTemplate(topicName);
						}
					}
					else {
						topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic.replace("@{deviceId}", device?.id || "")}"`;
					}
				} else if (messagingPolicy.topic.includes("@{groupName}") && device?.id) {
					let thingGroups = await listThingGroupsForThing(device?.id);
					if (thingGroups.thingGroups) {
						thingGroups.thingGroups.forEach((thingGroup) => {
							topicName = splitTopic[3]===""?thingGroup.groupName||"":splitTopic[3];
							if(messagingPolicy.commandType !== "PUBLISH") {
								topicObject[topicName] = messagingPolicy.topic.replace("@{groupName}", thingGroup.groupName || "");
								if(topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
									topicCondition += topicConditionTemplate(topicName);
								}
							}
							else {
								topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic.replace("@{groupName}", thingGroup.groupName || "")}"`;
							}
						});
					}
				} else {
					topicName = splitTopic[3]===""?"device":splitTopic[3];
					if(messagingPolicy.commandType !== "PUBLISH") {
						topicObject[topicName] = messagingPolicy.topic;
						if(topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
							topicCondition += topicConditionTemplate(topicName);
						}
					}
					else {
						topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic}"`;
					}
				}
				if(topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot" && topicName !== "lock") {
					topicFunction += topicTemplate(topicName, condition)
				}
			}

			let componentArray: string[] = [];
			if (device?.Components) {
				for (let component of device.Components) {
					componentArray.push(component?.id);
				}
			}

			let writeFunctions = ``;
			let readFunctions = ``;
			let pinArray: string[] = [];
			let componentPinObject: any = {};
			let devicePinObject: any = {};
			let deviceState = ``;
			let componentState = ``;
			if (device?.Item?.ItemConfiguration?.ItemConfigParameters) {
				device?.Item?.ItemConfiguration.ItemConfigParameters.forEach((itemConfigParameter) => {
					if(itemConfigParameter.type === "COMPONENT" && itemConfigParameter.componentNumber){
						let componentId = componentArray[itemConfigParameter.componentNumber-1 || 0];
						if(!componentPinObject[componentId]) componentPinObject[componentId] = {};
						componentPinObject[componentId][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
						componentState += componentReadFunction(itemConfigParameter.Parameter.name, (itemConfigParameter.componentNumber)-1);
					}
					else {
						devicePinObject[itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
						deviceState += deviceReadFunction(itemConfigParameter.Parameter.name);
					}
					itemConfigParameter.pins.map((pin) => {
						if(!pinArray.includes(pin)) {
							pinArray.push(pin);
						}
					})
					let returnWriteFunction = writeTemplate(itemConfigParameter.Parameter);
					writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : ""
					let returnReadFunction = readTemplate(itemConfigParameter.Parameter);
					readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
				});
			}

			if (!device?.Item?.ItemType) {
				throw new Error("Item doesn't have Item type for item: " + device?.Item?.id);
			}

			generatedConfigCode = configCompiledTemplate({
				THING_PRIVATE_KEY: device?.ConnectionPolicy?.Certificate?.privateKey,
				THING_PUBLIC_KEY: device?.ConnectionPolicy?.Certificate?.publicKey,
				THING_ROOT_CA_CERT: caCertificate,
				THING_CERTIFICATE_PEM: device?.ConnectionPolicy?.Certificate?.certificatePEM,
				AWS_ENDPOINT: "a23rx5u5pkz1pd-ats.iot.ap-south-1.amazonaws.com",
				WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
				WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
				THING_ID: device.id,
				COMPONENT_COUNT: componentArray.length,
				COMPONENT_ARRAY: componentArray,
				TOPICS_STRING: JSON.stringify(topicObject).replace(/"/g, '\\"'),
				PIN_COUNT: pinArray.length,
				PIN_ARRAY: pinArray,
				DEVICE_PIN_STRING: JSON.stringify(devicePinObject).replace(/"/g, '\\"'),
				COMPONENT_PIN_STRING: JSON.stringify(componentPinObject).replace(/"/g, '\\"'),
				TOPICS_PUBLISH: topicPublish,
				OPEN_CURLY_BRACE: "{",
				CLOSE_CURLY_BRACE: "}",
				REOF: 'R"EOF(',
				EOF: ')EOF"',
				RKEY: 'R"KEY(',
				KEY: ')KEY"',
			});

			generatedMainCode = mainCompiledTemplate({
				OTA_REQUEST_FUNCTION: otaRequestTemplate(),
				OTA_INITIALIZE_FUNCTION: otaInitializeTemplate(),
				SYNC_FUNCTION: syncTemplate(),
				BOOT_FUNCTION: bootTemplate(),
				LOCK_FUNCTION: lockTemplate(),
				TOPIC_FUNCTIONS: topicFunction,
				WRITE_FUNCTIONS: writeFunctions,
				READ_FUNCTIONS: readFunctions,
				DEVICE_STATE: deviceState,
				COMPONENT_STATE: componentState,
				TOPICS: topicCondition,
			});

			generateUtilsCode = utilsCompiledTemplate({});
			const configFileName = "./firmwareCode/config.h";
			const mainFileName = "./firmwareCode/main.ino";
			const utilsFileName = "./firmwareCode/utils.h";
			let firmwareList = [
				{ fileName: configFileName, code: generatedConfigCode },
				{ fileName: mainFileName, code: generatedMainCode },
				{ fileName: utilsFileName, code: generateUtilsCode },
			];
			await uploadFirmwareToS3(firmwareList, deviceId);
		}
	} catch (error) {
		console.error("An error occurred:", error);
		throw error;
	}
};

export const downloadRecentFirmware = async (deviceId: string, res: any) => {
	try {
		// Ensure that s3Bucket and s3Folder are provided in the request
		// Configure AWS SDK
		const s3 = new S3({ region: "ap-south-1" });

		// Create a stream for the zip file
		const archive = archiver("zip");
		const zipStream = new Stream.PassThrough();

		// Set the response headers for downloading the zip file
		res.attachment(`${deviceId}_firmware.zip`);
		archive.pipe(zipStream).pipe(res);
		const bucket = "acs-iotdata";
		// List objects in the S3 folder
		const s3Objects = await s3.listObjectsV2({ Bucket: bucket, Prefix: deviceId }).promise();
		if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
			throw new Error("No folders found with the specified prefix.");
		}
		// Find the most recent folder
		let recentFiles: any = [];
		s3Objects.Contents.forEach((e: any) => {
			recentFiles.push(e);
			if(recentFiles.length>3) {
				recentFiles = recentFiles.slice(1,4)
			}
		})
		// Download and add each file to the zip stream
		// let folders = s3Objects.Contents?.map((e, i) => {return {key: e.Key, lastModified: e.LastModified?.getTime()}})
		// let mostRecentFolder =
		recentFiles.map((recentFile: any) => {
			if (recentFile && recentFile.Key) {
				const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
				archive.append(fileStream, { name: recentFile.Key });
			}
		})
		// Finalize the zip file
		archive.finalize();
	} catch (err) {
		throw res.status(400).json({ error: err, data: null });
	}
};

export async function uploadFirmwareToS3(firmwares: { fileName: string; code: any }[], deviceId: string): Promise<any> {
	const s3 = new S3({ region: "ap-south-1" });
	const bucketName = "acs-iotdata";
	let now = Date.now();
	return Promise.all(
		firmwares.map(async (firmware) => {
			const firmwareKey = `${deviceId}/${now}/${firmware.fileName}`;
			// Convert the firmware code string to a Buffer
			const firmwareBuffer = Buffer.from(firmware.code, "utf-8");
			// Write the firmware code to a binary (bin) file
			const params = {
				Bucket: bucketName,
				Key: firmwareKey,
				Body: firmwareBuffer,
				ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
			};
			const uploadResult = await s3.upload(params).promise();
			const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
			return { fileName: firmware.fileName, url: s3ObjectUrl };
		})
	);
}

export async function uploadBinFirmwareToS3(fileName: string, deviceId: string): Promise<any> {
	const s3 = new S3({ region: "ap-south-1" });
	const bucketName = "fus-device-firmware";
	let now = Date.now();
	const firmwareKey = `${deviceId}/${now}/${fileName}`;
	// Convert the firmware code string to a Buffer
	fs.createReadStream(fileName);
	const firmwareBuffer = fs.createReadStream(fileName);
	// Write the firmware code to a binary (bin) file
	const params = {
		Bucket: bucketName,
		Key: firmwareKey,
		Body: firmwareBuffer,
		ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
	};
	const uploadResult = await s3.upload(params).promise();
	const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
	return { fileName: fileName, url: s3ObjectUrl };
}