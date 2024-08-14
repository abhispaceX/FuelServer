import * as fs from "fs"; // Use promises interface

import {
	bleDeclaration,
	bleLoop,
	bleWifi,
	bluetoothConditionTemplate,
	bluetoothTemplate,
	bluetoothUtilsFunctionsTemplate,
	bootTemplate,
	conditionTemplate,
	otaInitializeConditionTemplate,
	otaInitializeFunctionTemplate,
	otaRequestConditionTemplate,
	otaRequestFunctionTemplate,
	otaUtilsFunctionsTemplate,
	readTemplate,
	syncConditionTemplate,
	syncTemplate,
	topicConditionTemplate,
	topicTemplate,
	writeTemplate,
} from "./ctrl-iot-template";
import {
	configHttpFileTemplate,
	configMqttFileTemplate,
	configWebSocketFileTemplate,
	mainHttpFileTemplate,
	mainMqttFileTemplate,
	mainWebSocketFileTemplate,
	mainZigbeeGatewayFileTemplate,
	utilsHttpFileTemplate,
	utilsMqttFileTemplate,
	utilsWebSocketFileTemplate,
} from "./ctrl-iot-fileTemplate";
import { mongo } from "../../core/prisma";

import Handlebars from "handlebars";
import { Upload } from "@aws-sdk/lib-storage";
import { S3 } from "@aws-sdk/client-s3";
import { Readable, Stream } from "stream";
import { fillPayloadTemplateValues } from "../api/action";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { srvcDeviceReadFirst } from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { AwsCredentialIdentity } from "@aws-sdk/types";

var archiver = require("archiver");

const caCertificate = process.env.CACERT;

let credentials: AwsCredentialIdentity | undefined;

if (process.env.NODE_ENV === "production") {
	credentials = {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
	};
}

const s3 = new S3({
	region: process.env.AWS_DEFAULT_REGION,
	credentials: credentials,
});

// Register a custom helper to output raw content
Handlebars.registerHelper("raw", function (value: string) {
	return new Handlebars.SafeString(value);
});

type handleGenerateArduinoFirmware = {
	wifiPassword?: string;
	ssid?: string;
	serverIp?: string;
	serverPort?: string;
	serverUrl?: string;
};

const bracketMatchingAlgorithm = (str: string) => {
	let stringList: string[] = [];
	let isArray = false;
	if (str.startsWith("[")) {
		isArray = true;
		str = str.slice(1, -1);
		let startIndex = 0;
		let endIndex = 0;
		let curly = 0;
		let square = 0;
		let curlyReset = false;
		while (endIndex < str.length) {
			if (str[endIndex] === "{") {
				if (curly === 0) {
					startIndex = endIndex;
				}
				curly++;
				curlyReset = true;
			} else if (str[endIndex] === "[") {
				square++;
			} else if (str[endIndex] === "}") {
				curly--;
			} else if (str[endIndex] === "]") {
				square--;
			}
			if (curly === 0 && curlyReset) {
				let slicedString = str.slice(startIndex, endIndex + 1);
				stringList.push(slicedString);
				curlyReset = false;
			}
			endIndex++;
		}
	} else {
		stringList.push(str);
	}
	return { stringList, isArray };
};

const componentTypeReturn = (input: string) => {
	if (/^@{[^?]+\.id\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.id}$/.test(input)) {
		return "ID";
	} else if (/^@{[^?]+\.pins\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.pin}$/.test(input)) {
		return "PIN";
	} else if (/^@{[^?]+\.componentNumber\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.componentNumber}$/.test(input)) {
		return "NUMBER";
	}
	return null;
};

const getComponentState = (l: string[], device: any) => {
	let componentType = componentTypeReturn(l[1]);
	let componentName: string = "";
	let componentValue: string = "";
	if (componentType) {
		componentName = l[0];
		if (l[1].includes("$")) {
			componentValue = "Variable";
		} else {
			device.components = device.Components;
			device.itemConfig = device.Item.ItemConfiguration;
			let result = fillPayloadTemplateValues(`{${l[1]}}`, device);
			componentValue = result.result;
		}
	}
	return { componentType, componentName, componentValue };
};

const getParameterState = (l: string[], messagingPolicy: any) => {
	let parameterActualName = l[1] ? l[1].slice(2, -1) : "";
	let parameterType = "";
	messagingPolicy.Parameters.map((parameter: any) => {
		if (parameter.name === parameterActualName) {
			parameterType = parameter.type;
		}
	});
	let parameterName: string = l[0];
	if (parameterType === "") {
		parameterActualName = "";
	}
	return { parameterType, parameterName, parameterActualName };
};

function parsePayload(payload: string, device: any, messagingPolicy: any) {
	let payloadformat = bracketMatchingAlgorithm(payload);
	let jsonPayload = payloadformat.stringList[0].split('"payload": ');
	if (!jsonPayload[1] && payloadformat.stringList[1]) {
		jsonPayload = payloadformat.stringList[1].split('"payload": ');
	}
	let { stringList, isArray } = bracketMatchingAlgorithm(jsonPayload[1] ? jsonPayload[1].slice(0, -1) : "");
	let inputTypes: any = [];
	for (let i of stringList) {
		let d: any = {};
		let list2 = i.split(",");
		for (let j = 0; j < list2.length; j++) {
			if (j === 0) {
				list2[j] = list2[j].trim() + "}";
			} else if (j == list2.length - 1) {
				list2[j] = "{" + list2[j].trim();
			} else {
				list2[j] = "{" + list2[j].trim() + "}";
			}
		}
		for (let j of list2) {
			let list3 = j.split(":");
			for (let k = 0; k < list3.length; k++) {
				if (k === 0) {
					list3[k] = list3[k].slice(2, -1).trim();
				} else if (k == list3.length - 1) {
					list3[k] = list3[k].slice(0, -1).trim();
				} else {
					list3[k] = list3[k].trim();
				}
			}
			if (list3[1] && list3[1].startsWith("@")) {
				let { componentType, componentName, componentValue } = getComponentState(list3, device);
				d["componentType"] = componentType;
				d["componentName"] = componentName;
				d["componentValue"] = componentValue;
			} else if (list3[1] && list3[1].startsWith("$")) {
				let { parameterType, parameterName, parameterActualName } = getParameterState(list3, messagingPolicy);
				d["parameterType"] = parameterType;
				d["parameterName"] = parameterName;
				d["parameterActualName"] = parameterActualName;
			}
		}
		inputTypes.push(d);
	}
	return { inputTypes, isArray };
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
			if (device) {
				let mainTemplate = mainMqttFileTemplate();
				let configTemplate = configMqttFileTemplate();
				let utilsTemplate = utilsMqttFileTemplate();

				if (device?.ConnectionPolicy?.communicationType === "WEBSOCKET") {
					mainTemplate = mainWebSocketFileTemplate();
					configTemplate = configWebSocketFileTemplate();
					utilsTemplate = utilsWebSocketFileTemplate();
				}

				if (device?.ConnectionPolicy?.communicationType === "HTTP") {
					mainTemplate = mainHttpFileTemplate();
					configTemplate = configHttpFileTemplate();
					utilsTemplate = utilsHttpFileTemplate();
				}

				if (device?.ConnectionPolicy?.communicationType === "ZIGBEE") {
					mainTemplate = mainZigbeeGatewayFileTemplate();
					configTemplate = ``;
					utilsTemplate = ``;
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

				let topics: Record<string, string> = {};
				let verifyTopics = ``;
				let topicFunctions = ``;
				let otaRequestFunction = "";
				let otaInitializeFunction = "";
				let syncFunction = "";
				let bootFunction = "";
				let bluetoothFunction = "";
				let otaRequestCondition = "";
				let otaInitializeCondition = "";
				let otaUtilsFunctions = "";
				let bluetoothCondition = "";
				let bluetoothUtilsFunctions = "";
				let syncCondition = "";
				let bootFunctionCall = "";
				messagingPolicies.map((messagingPolicy) => {
					let splitTopic = messagingPolicy.topic.split("/");
					let topicName: string = splitTopic.slice(3).join("");
					if (messagingPolicy.topic.includes("@{deviceId}") && messagingPolicy.commandType !== "PUBLISH") {
						topicName = topicName === "" ? "device" : topicName;
						if (device?.id) {
							if (messagingPolicy.topic.includes("@{operation.removeQuotes(@{deviceId})}")) {
								topics[topicName] = messagingPolicy.topic.replace("@{operation.removeQuotes(@{deviceId})}", device.id);
							} else {
								topics[topicName] = messagingPolicy.topic.replace("@{deviceId}", device.id);
							}
						}
					}
					if (messagingPolicy.policyType === "SYNC") {
						syncFunction = syncTemplate();
						syncCondition = syncConditionTemplate();
					} else if (messagingPolicy.policyType === "OTA") {
						otaRequestFunction = otaRequestFunctionTemplate();
						otaInitializeFunction = otaInitializeFunctionTemplate();
						otaRequestCondition = otaRequestConditionTemplate();
						otaInitializeCondition = otaInitializeConditionTemplate();
						otaUtilsFunctions = otaUtilsFunctionsTemplate();
					} else if (messagingPolicy.policyType === "BOOT") {
						bootFunction = bootTemplate();
						bootFunctionCall = `publishBoot();`;
					} else if (messagingPolicy.policyType === "BLUETOOTH") {
						bluetoothFunction = bluetoothTemplate();
						bluetoothCondition = bluetoothConditionTemplate();
						bluetoothUtilsFunctions = bluetoothUtilsFunctionsTemplate();
					} else if (topicName !== "publish") {
						let condition = "";
						verifyTopics += messagingPolicy.commandType !== "PUBLISH" ? topicConditionTemplate(topicName) : ``;
						//process payload and send object of input types(deviceId, componentId, componentNumber, pin) in below format. {compId: @{components[1].componentId},}
						//{deviceId: {deviceidName: ,deviceidValue: ,params:[{param1Name: , param1Type: }]}, componentId: {componentIdName: ,componentIdValue: ,params:[{param1Name: , param1Type: }, {param2Name: , param2Type: }]}, componentNumber: {componentNumberName: compNumber,componentNumberValue: 1,params:[{param1Name: , param1Type: }, {param2Name: , param2Type: }]}, pin: {pinName: , pinVaue: ,params:[{param1Name: , param1Type: },{param2Name: , param2Type: }]}}
						if (messagingPolicy.payloadFormat) {
							let { inputTypes, isArray } = parsePayload(messagingPolicy.payloadFormat, device, messagingPolicy);
							let index = -1;
							for (let inputType of inputTypes) {
								if (isArray) {
									index += 1;
								}
								condition += conditionTemplate(
									inputType["parameterName"],
									inputType["parameterActualName"],
									inputType["parameterType"],
									inputType["componentType"],
									inputType["componentName"],
									index
								);
							}
						}
						topicFunctions += topicTemplate(topicName, condition, messagingPolicy.topic, messagingPolicy.confPayloadFormat);
					}
					//!thingGroups can be many for a thing, what do you replace in groupName? all!
					// else if(messagingPolicy.topic.includes("@{groupName}")) {
					// 	topicName = topicName===""?"group":topicName;
					// 	topics[topicName] = messagingPolicy.topic.replace("@{groupName}", device.id);
					// }
				});

				let componentIdPin: Record<string, any> = {};
				let componentNumberPin: Record<number, any> = {};
				let devicePin: Record<string, string[]> = {};
				let pins: string[] = [];
				let writeFunctions = ``;
				let readFunctions = ``;
				let parameters: string[] = [];
				let readDeviceState = ``;
				let readComponentState = ``;
				if (device?.Item.ItemConfiguration?.ItemConfigParameters) {
					device?.Item.ItemConfiguration?.ItemConfigParameters.map((itemConfigParameter) => {
						if (itemConfigParameter.type === "COMPONENT" && itemConfigParameter.componentNumber && device?.Components) {
							componentNumberPin[`${itemConfigParameter.componentNumber}`] = {};
							componentNumberPin[`${itemConfigParameter.componentNumber}`][itemConfigParameter.Parameter.name] =
								itemConfigParameter.pins;
							device.Components.map((component) => {
								if (component.componentNumber === itemConfigParameter.componentNumber) {
									componentIdPin[component.id] = {};
									componentIdPin[component.id][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
								}
							});
							if (readComponentState === ``) {
								readComponentState = `
	StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
	deserializeJson(componentPinDoc, componentPinString);`;
							}
							readComponentState += `
		pinJsonArray = componentPinDoc[components[${itemConfigParameter.componentNumber - 1}]]["${itemConfigParameter.Parameter.name}"].as<JsonArray>();
	if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
	const int arraySize = pinJsonArray.size();
	int pins[arraySize];
	
	for (int i = 0; i < arraySize; ++i) {
	pins[i] = pinJsonArray[i].as<int>();
	}
	
	// Populate the stateDoc with the read state
	stateDoc[components[${itemConfigParameter.componentNumber - 1}]]["${itemConfigParameter.Parameter.name}"] = ${
								itemConfigParameter.Parameter.name
							}Read(pins);
	}`;
						} else if (itemConfigParameter.type === "DEVICE") {
							devicePin[itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
							if (readDeviceState === ``) {
								readDeviceState = `
	StaticJsonDocument<1024> deviceStateDoc;   // Document for storing pin configurations
	deserializeJson(deviceStateDoc, devicePinString);`;
							}
							readDeviceState += `
	deviceStateDoc["${itemConfigParameter.Parameter.name}"] = ${itemConfigParameter.Parameter.name}Read(${itemConfigParameter.pins})`; //${itemConfigParameter.pins} this needs to be c++ array
						}
						itemConfigParameter.pins.map((pin) => {
							if (!pins.includes(pin)) {
								pins.push(pin);
							}
						});
						if (!parameters.includes(itemConfigParameter.Parameter.name)) {
							let returnWriteFunction = writeTemplate(itemConfigParameter.Parameter);
							writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : "";
							let returnReadFunction = readTemplate(itemConfigParameter.Parameter);
							readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
							parameters.push(itemConfigParameter?.Parameter?.name);
						}
					});
				}
				let componentIds: string[] = [];
				device.Components.map((component) => {
					componentIds.push(component.id);
				});
				generatedConfigCode = configCompiledTemplate({
					THING_PRIVATE_KEY: device?.ConnectionPolicy?.Certificate?.privateKey,
					THING_PUBLIC_KEY: device?.ConnectionPolicy?.Certificate?.publicKey,
					THING_ROOT_CA_CERT: caCertificate,
					THING_CERTIFICATE_PEM: device?.ConnectionPolicy?.Certificate?.certificatePEM,
					ACCESS_TOKEN: device?.ConnectionPolicy?.Certificate?.accessToken,
					AWS_ENDPOINT: "a23rx5u5pkz1pd-ats.iot.ap-south-1.amazonaws.com",
					WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
					WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
					THING_ID: device.id,
					COMPONENT_COUNT: componentIds.length,
					COMPONENT_ARRAY: componentIds,
					TOPICS_STRING: JSON.stringify(topics).replace(/"/g, '\\"'),
					PIN_COUNT: pins.length,
					PIN_ARRAY: pins,
					DEVICE_PIN_STRING: JSON.stringify(devicePin).replace(/"/g, '\\"'),
					COMPONENT_PIN_STRING: JSON.stringify(componentIdPin).replace(/"/g, '\\"'),
					COMPONENT_NUMBER_PIN_STRING: JSON.stringify(componentNumberPin).replace(/"/g, '\\"'),
					SERVER_URL: data.serverUrl,
					OPEN_CURLY_BRACE: "{",
					CLOSE_CURLY_BRACE: "}",
					REOF: 'R"EOF(',
					EOF: ')EOF"',
					RKEY: 'R"KEY(',
					KEY: ')KEY"',
				});

				generatedMainCode = mainCompiledTemplate({
					OTA_REQUEST_FUNCTION: otaRequestFunction,
					OTA_INITIALIZE_FUNCTION: otaInitializeFunction,
					OTA_REQUEST_CONDITION: otaRequestCondition,
					OTA_INITIALIZE_CONDITION: otaInitializeCondition,
					SYNC_FUNCTION: syncFunction,
					SYNC_CONDITION: syncCondition,
					BOOT_FUNCTION: bootFunction,
					BOOT_FUNCTION_CALL: bootFunctionCall,
					BLUETOOTH_FUNCTION: bluetoothFunction,
					BLUETOOTH_CONDITION: bluetoothCondition,
					BLE_LOOP: bleLoop(),
					TOPIC_FUNCTIONS: topicFunctions,
					WRITE_FUNCTIONS: writeFunctions,
					READ_FUNCTIONS: readFunctions,
					DEVICE_STATE: readDeviceState,
					COMPONENT_STATE: readComponentState,
					TOPICS: verifyTopics,
					WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
					WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
					SERVER_IP: data.serverIp || "your_server_ip",
					SERVER_PORT: data.serverPort || "your_server_port",
				});

				generateUtilsCode = utilsCompiledTemplate({
					OTA_FUNCTIONS: otaUtilsFunctions,
					BLUETOOTH_FUNCTIONS: bluetoothUtilsFunctions,
					BLE_DECLARATION: bleDeclaration(),
					BLE_WIFI: bleWifi(),
				});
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
		}
	} catch (err) {
		throw new ServerError(
			`Failed to Generate Firmware.`,
			ErrorCodes.FAILED_TO_GENERATE_FIRMWARE,
			{ deviceId: deviceId, message: `Failed to Generate Firmware.` },
			err
		);
	}
};

export const downloadRecentFirmwareCode = async (deviceId: string, res: any) => {
	try {
		// Ensure that s3Bucket and s3Folder are provided in the request
		// Create a stream for the zip file
		const archive = archiver("zip");
		const zipStream = new Stream.PassThrough();

		// Set the response headers for downloading the zip file
		res.attachment(`${deviceId}_firmware.zip`);
		archive.pipe(zipStream).pipe(res);
		const bucket = "acs-iotdata";
		// List objects in the S3 folder
		const s3Objects = await s3.listObjectsV2({ Bucket: bucket, Prefix: deviceId });
		if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
			throw new ServerError("No folders found with the specified prefix.");
		}
		// Find the most recent folder
		let recentFiles: any = [];
		s3Objects.Contents.forEach((e: any) => {
			recentFiles.push(e);
			if (recentFiles.length > 3) {
				recentFiles = recentFiles.slice(1, 4);
			}
		});
		// Download and add each file to the zip stream
		await Promise.allSettled(
			recentFiles.map(async (recentFile: any) => {
				if (recentFile && recentFile.Key) {
					const getRecentFileObject = await s3.getObject({ Bucket: bucket, Key: recentFile.Key });
					const fileStream = getRecentFileObject.Body as Readable;
					archive.append(fileStream, { name: recentFile.Key });
				}
			})
		);
		archive.finalize();
	} catch (err) {
		throw new ServerError(
			`Failed to Download Firmware`,
			ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS,
			{ deviceId: deviceId, message: `Failed to Download Firmware.` },
			err
		);
	}
};

export const downloadRecentBinFirmware = async (deviceId: string, res: any) => {
	try {
		// Ensure that s3Bucket and s3Folder are provided in the request
		const bucket = "fus-device-firmware";
		// List objects in the S3 folder
		const s3Objects = await s3.listObjectsV2({ Bucket: bucket, Prefix: deviceId });
		if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
			throw new ServerError("No folders found with the specified prefix.");
		}
		let key = s3Objects.Contents[s3Objects.Contents.length - 1].Key;
		if (!key) throw new ServerError("Firmware key not available.");
		// Find the most recent folder
		const getFileObject = await s3.getObject({ Bucket: bucket, Key: key });
		const fileStream = getFileObject.Body as Readable;
		const fileMetaData = await s3.headObject({ Bucket: bucket, Key: key });
		// Set content type for the response
		res.setHeader("Content-Type", "application/octet-stream");
		// Set content disposition to attachment to force download
		res.setHeader("Content-Disposition", `attachment; filename="${key}"`);
		res.setHeader("Content-Length", fileMetaData.ContentLength);
		res.setHeader("Content-Type", fileMetaData.ContentType);

		// Pipe the S3 stream to the response object (client)
		fileStream.pipe(res);

		// Handle any errors
		fileStream.on("error", (err) => {
			throw err;
		});

		// Handle stream end
		fileStream.on("end", () => {
			serverLogger.info(`Firmware Bin Download Success: ${key}`);
		});
	} catch (err) {
		throw new ServerError(
			`Failed to Download Bin Firmware`,
			ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS,
			{ message: `Failed to Download Bin Firmware: ${err}`, deviceId: deviceId },
			err
		);
	}
};

export async function uploadFirmwareToS3(firmwares: { fileName: string; code: any }[], deviceId: string): Promise<any> {
	try {
		let now = Date.now();
		return Promise.all(
			firmwares.map(async (firmware) => {
				const firmwareKey = `${deviceId}/${now}/${firmware.fileName}`;
				// Convert the firmware code string to a Buffer
				let firmwareBuffer;
				let bucketName;
				//to upload firmare files (config.h, utils.h, main.ino)
				if (firmware.code) {
					firmwareBuffer = Buffer.from(firmware.code, "utf-8");
					bucketName = "acs-iotdata";
				}
				//to upload firmare bin files (main.ino.bin)
				else {
					firmwareBuffer = fs.createReadStream(firmware.fileName);
					bucketName = "fus-device-firmware";
				}
				// Write the firmware code to a binary (bin) file
				const params = {
					Bucket: bucketName,
					Key: firmwareKey,
					Body: firmwareBuffer,
					ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
				};
				const uploadResult = await new Upload({
					client: s3,
					params,
				}).done();
				const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
				return { fileName: firmware.fileName, url: s3ObjectUrl };
			})
		);
	} catch (err) {
		throw new ServerError(
			`Failed to Upload Firmware`,
			ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS,
			{ deviceId: deviceId, message: `Failed to Upload Firmware` },
			err
		);
	}
}

export async function uploadBinFirmwareToS3(filePath: string, deviceId: string): Promise<any> {
	try {
		const bucketName = "fus-device-firmware";
		let now = Date.now();
		let filePathVariables: string[] = filePath.split("/");
		let fileName = filePathVariables[filePathVariables.length - 1];
		if (fileName === "") {
			fileName = filePathVariables[filePathVariables.length - 2];
		}
		const firmwareKey = `${deviceId}/${now}/${fileName}`;
		// Convert the firmware code string to a Buffer
		// fs.createReadStream(filePath);
		const firmwareBuffer = fs.createReadStream(filePath);
		// Write the firmware code to a binary (bin) file
		const params = {
			Bucket: bucketName,
			Key: firmwareKey,
			Body: firmwareBuffer,
			ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
		};
		const uploadResult = await new Upload({
			client: s3,
			params,
		}).done();
		const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
		return { fileName: fileName, url: s3ObjectUrl };
	} catch (err) {
		throw new ServerError(
			`Failed to Upload Firmware`,
			ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS,
			{ message: `Failed to Upload Bin Firmware` },
			err
		);
	}
}

export async function uploadCertificatesToS3(firmwares: { fileName: string; code: any }[], deviceId: string, type: string): Promise<any> {
	try {
		let now = Date.now();
		return Promise.all(
			firmwares.map(async (firmware) => {
				if (firmware.fileName && firmware.code) {
					const firmwareKey = `${deviceId}/${type}/${firmware.fileName}`;
					const bucketName = "test-certificates-zigbee";
					// Convert the firmware code string to a Buffer
					let firmwareBuffer = Buffer.from(firmware.code, "utf-8");
					const params = {
						Bucket: bucketName,
						Key: firmwareKey,
						Body: firmwareBuffer,
						ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
					};
					const uploadResult = await new Upload({
						client: s3,
						params,
					}).done();
					const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
					return { fileName: firmware.fileName, url: s3ObjectUrl };
				} else {
					throw new ServerError("Invalid Filename or Data sent in payload.", ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS);
				}
			})
		);
	} catch (err) {
		throw new ServerError(
			`Failed to Upload Certificate`,
			ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS,
			{ deviceId, message: `Failed to Upload Certificate` },
			err
		);
	}
}

export const getFirmwareAuthToken = async (deviceId: string) => {
	try {
		// Ensure that s3Bucket and s3Folder are provided in the request
		// Configure AWS SDK
		let device: any = await srvcDeviceReadFirst({
			where: { id: deviceId },
			include: {
				ConnectionPolicy: {
					include: {
						Certificate: {
							select: {
								accessToken: true,
							},
						},
					},
				},
			},
		});
		if (!device.ConnectionPolicy.Certificate.accessToken)
			throw new ServerError("Invalid Access Token, Device does not have an Access Token Available.");
		return device?.ConnectionPolicy?.Certificate?.accessToken;
	} catch (err) {
		throw new ServerError(
			`Could not Retrieve Firmware Auth Token`,
			ErrorCodes.DOCUMENT_NOT_FOUND,
			{ deviceId, message: `Could not Retrieve Firmware Auth Token` },
			err
		);
	}
};
