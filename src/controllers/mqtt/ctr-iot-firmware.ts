import * as fs from "fs"; // Use promises interface

import { writeTemplate, conditionTemplate, topicTemplate, otaTemplate, syncTemplate, getPinsTemplate, bootTemplate, lockTemplate, readTemplate } from "./ctr-iot-template";
import { mongo, postgres } from "../../data/prisma";

import Handlebars from "handlebars";
import { Request } from "express";
import { S3 } from "aws-sdk";
import { Stream } from "stream";
import { listThingGroupsForThing } from "./ctr-iot-thing";
import { configFileTemplate, mainFileTemplate, utilsFileTemplate } from "./ctr-iot-fileTemplate";

var archiver = require("archiver");

const caCertificate = process.env.CACERT;

// Register a custom helper to output raw content
Handlebars.registerHelper("raw", function (value: string) {
	return new Handlebars.SafeString(value);
});

const mainTemplate = mainFileTemplate();

const configTemplate = configFileTemplate();

const utilsTemplate = utilsFileTemplate();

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
export const generateArduinoFirmware = async (req: Request) => {
	try {
		let generatedConfigCode, generatedMainCode, generateUtilsCode;
		const configCompiledTemplate = Handlebars.compile(configTemplate);
		const mainCompiledTemplate = Handlebars.compile(mainTemplate);
		const utilsCompiledTemplate = Handlebars.compile(utilsTemplate);

		if (req.params.deviceId) {
			let device = await mongo.device.findUnique({
				where: {
					id: req.params.deviceId,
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

			let messagingPolicies = await mongo.messagingPolicy.findMany({
				where: {
					communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
				},
				select: {
					topic: true,
					Parameters: true,
				},
			});

			let topicFunction = ``;
			let topicArray: any = {};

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
				if (messagingPolicy.topic.includes("{deviceId}")) {
					topicName = splitTopic[3]===""?"device":splitTopic[3];
					topicArray[topicName] = messagingPolicy.topic.replace("{deviceId}", device?.id || "");
				} else if (messagingPolicy.topic.includes("{groupName}") && device?.id) {
					let thingGroups = await listThingGroupsForThing(device?.id);
					if (thingGroups.thingGroups) {
						thingGroups.thingGroups.forEach((thingGroup) => {
							topicName = splitTopic[3]===""?thingGroup.groupName||"":splitTopic[3];
							topicArray[topicName] = messagingPolicy.topic.replace("{groupName}", thingGroup.groupName || "");
						});
					}
				} else {
					topicName = splitTopic[3]===""?"device":splitTopic[3];
					topicArray[topicName] = messagingPolicy.topic;
				}
				topicFunction += topicTemplate(topicName, condition)
			}

			let componentArray: string[] = [];
			if (device?.Components) {
				for (let component of device.Components) {
					componentArray.push(component?.id);
				}
			}

			let writeFunctions = ``;
			let readFunctions = ``;
			let componentCheck = ``
			let pinArray: string[] = [];
			let pinObject: any = {};
			let parameter: string[] = [];
			if (device?.Item?.ItemConfiguration.ItemConfigParameters) {
				device?.Item?.ItemConfiguration.ItemConfigParameters.forEach((itemConfigParameter) => {
					let paramRead = ``;
					if(itemConfigParameter.type === "COMPONENT"){
						let componentId = componentArray[itemConfigParameter.componentNumber || 0];
						pinObject[componentId] = {};
						let returnWriteFunction = writeTemplate(itemConfigParameter.Parameter);
						writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : ""
						let returnReadFunction = readTemplate(itemConfigParameter.Parameter);
						readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
					}
					else {}
					// componentConfiguration.ComponentConfigParameters.forEach((componentConfigPrameter) => {
					// 	if (!parameter.includes(componentConfigPrameter.Parameter.name)) {
					// 		let returnWriteFunction = writeTemplate(componentConfigPrameter.Parameter);
					// 		let returnReadFunction = writeTemplate(componentConfigPrameter.Parameter);
					// 		paramRead += paramReadFunction(componentConfigPrameter.Parameter.name);
					// 		writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : "";
					// 		readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
					// 		parameter.push(componentConfigPrameter.Parameter.name);
					// 	}
					// 	pinObject[componentId][componentConfigPrameter.Parameter.name] = componentConfigPrameter.pin;
					// 	componentConfigPrameter.pin.forEach((pin) => {
					// 		pinArray.push(pin);
					// 	});
					// });
					componentCheck += `
	if(componentId==components[index]) {
		${paramRead}
	}`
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
				WIFI_PASSWORD: req.body.wifiPassword || "Demo_Password",
				WIFI_SSID: req.body.ssid || "Demo_Wifi_SSID",
				THING_ID: device.id,
				COMPONENT_COUNT: device.Item.ItemConfiguration.componentCount,
				COMPONENT_ARRAY: componentArray,
				TOPIC_COUNT: topicArray.length,
				TOPIC_ARRAY: topicArray,
				PIN_COUNT: pinArray.length,
				PIN_ARRAY: pinArray,
				PIN_STRING: JSON.stringify(pinObject).replace(/"/g, '\\"'),
				OPEN_CURLY_BRACE: "{",
				CLOSE_CURLY_BRACE: "}",
				REOF: 'R"EOF(',
				EOF: ')EOF"',
				RKEY: 'R"KEY(',
				KEY: ')KEY"',
			});

			generatedMainCode = mainCompiledTemplate({
				OTA_FUNCTION: otaTemplate(),
				SYNC_FUNCTION: syncTemplate(),
				BOOT_FUNCTION: bootTemplate(),
				LOCK_FUNCTION: lockTemplate(),
				TOPIC_FUNCTIONS: topicFunction,
				WRITE_FUNCTIONS: writeFunctions,
				READ_FUNCTIONS: readFunctions,
				PIN_FUNCTION: getPinsTemplate(),
				COMPONENT_CHECK: componentCheck,
				TOPICS: topicFunction,
			});

			generateUtilsCode = utilsCompiledTemplate({});
		} else {
			generatedConfigCode = configCompiledTemplate({
				THING_PRIVATE_KEY: req.body.privateKey,
				THING_CERTIFICATE_PEM: req.body.certification,
				THING_ROOT_CA_CERT: req.body.caCertificate,
				AWS_ENDPOINT: req.body.awsEndPoint,
				WIFI_PASSWORD: req.body.wifiPassword,
				WIFI_SSID: req.body.ssid,
				THING_GROUP_NAME: req.body.thingGroupName,
				THING_TYPE_NAME: req.body.thingTypeName,
				THING_ID: req.body.thingId,
			});
			generatedMainCode = mainCompiledTemplate({});
			generateUtilsCode = utilsCompiledTemplate({});
		}
		const configFileName = "./firmwareCode/config.h";
		const mainFileName = "./firmwareCode/main.ino";
		const utilsFileName = "./firmwareCode/utils.h";
		let firmwareList = [
			{ fileName: configFileName, code: generatedConfigCode },
			{ fileName: mainFileName, code: generatedMainCode },
			{ fileName: utilsFileName, code: generateUtilsCode },
		];
		await uploadFirmwareToS3(firmwareList, req.params.deviceId);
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
		const recentFile = s3Objects.Contents?.reduce((prev, current) => {
			let prevTime = prev?.LastModified || 0;
			let currentTime = current?.LastModified || 0;
			return prevTime > currentTime ? prev : current;
		});
		// Download and add each file to the zip stream
		// let folders = s3Objects.Contents?.map((e, i) => {return {key: e.Key, lastModified: e.LastModified?.getTime()}})
		// let mostRecentFolder =
		if (recentFile && recentFile.Key) {
			const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
			archive.append(fileStream, { name: recentFile.Key });
		}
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
