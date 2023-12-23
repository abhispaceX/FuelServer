import * as fs from "fs"; // Use promises interface

import { actionTemplate, conditionTemplate } from "./ctr-iot-template";
import { mongo, postgres } from "../../data/prisma";

import Handlebars from "handlebars";
import { Request } from "express";
import { S3 } from "aws-sdk";
import { Stream } from "stream";
import { listThingGroupsForThing } from "./ctr-iot-thing";

var archiver = require("archiver");

const caCertificate = process.env.CACERT;

// Register a custom helper to output raw content
Handlebars.registerHelper("raw", function (value: string) {
	return new Handlebars.SafeString(value);
});

const mainTemplate = `#include "utils.h"
#include <WiFiClientSecure.h>   // Library for secure Wi-Fi client
#include <PubSubClient.h>   // MQTT client library
#include <ArduinoJson.h>    // Library for JSON parsing
#include "WiFi.h"   // Wi-Fi library for ESP32

void wifi(bool status) {
    if(status) {
      delay(10);
      WiFi.mode(WIFI_STA);
      // Connect to Wi-Fi
      WiFi.begin(ssid, password);
      Serial.println("Connecting to Wi-Fi");
      while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
      }
      Serial.println("Turned on WiFi");
    }
    else {
      WiFi.disconnect(true);  // Disconnect and turn off WiFi
      Serial.println("Turned off WiFi");
    }
}

void function topicValidation(char* topic){
    {{{ TOPICCONDITION }}}
}

{{{ FUNCTIONS }}}

// Callback function to handle incoming MQTT messages
void messageHandler(char* topic, byte* payload, unsigned int length) {
    Serial.println("incoming: ");
    Serial.println(topic);
    // Convert payload byte array to a String
    String payloadString(reinterpret_cast<char*>(payload), length);

    // Find the subscribed topic in the list of subscribed topics
    auto subscribedTopic = std::find(subscribeTopics.begin(), subscribeTopics.end(), topic);

    // Static JSON documents for message parsing
    StaticJsonDocument<256> doc;    // Document for incoming MQTT message
    StaticJsonDocument<1024> pinDoc;   // Document for storing pin configurations
    deserializeJson(pinDoc, pinString); // Deserialize pin configuration JSON

    // Check if the subscribed topic is found
    if (subscribedTopic != subscribeTopics.end()) {
        bool isShadowUpdated = false;
        // Deserialize incoming MQTT message JSON
        deserializeJson(doc, payloadString);
        if(doc.containsKey("execution")){
            if(doc["execution"].containsKey("wifi") && doc["execution"]["wifi"].is<bool>()){
                bool executionWifi = doc["execution"]["wifi"].as<bool>();
                wifi(executionWifi);
            } 
            else{
                doc["execution"]["wifi"] = nullptr;
            }
            if(doc["execution"].containsKey("sync") && doc["execution"]["sync"].is<bool>()){
                if(doc["execution"]["sync"]){
                  doc["state"] = "Device is Active";
                }
                else {
                  doc["state"] = nullptr;
                }
            } 
            else{
                doc["execution"]["sync"] = nullptr;
                doc["state"] = nullptr;
            }
            // Iterate through components
            for(int index=0; index<componentLength; index++){

                //payload = {
                //   componentId: "String",
                //   execution: {
                //     parameterName: value,
                //   }
                // }
                // Check for componentId and execution in the payload
                if(doc.containsKey("componentId")){
                    String componentId = doc["componentId"];

                    // Check if componentId is in the pin configuration
                    if(componentId && strstr(componentId.c_str(), components[index])){
                        
                        topicValidation(topic);
                        JsonObject docObject = doc.as<JsonObject>();
                        updateShadow(docObject, componentId);
                        isShadowUpdated = true;
                    }
                }
                //payload = {
                //   execution: {
                //     parameterName: value,
                //   }
                // }
                // Check for execution in the payload
                else {
                    bool iskeyexists = false;
                    String componentId = components[index];
                    //for parameter name "on" we execute below condition, if parameter name is different we write seperate condition for it.
                        
                    topicValidation(topic);
                    if(iskeyexists){
                        JsonObject docObject = doc.as<JsonObject>();
                        updateShadow(docObject, componentId);
                        isShadowUpdated = true;
                    }
                }
            }
        }
        if(!isShadowUpdated){
            JsonObject docObject = doc.as<JsonObject>();
            updateShadow(docObject, "");
        }
    }
    else {
    Serial.println("Topic doesnot Subscribed");
    }
    Serial.println();
}

// Setup function
void setup() {
    initialize();   // Initialize the device
    client.setCallback(messageHandler); // Set the callback function for incoming MQTT messages
}

// Loop function
void loop() {
    client.loop();  // Continuously check for incoming MQTT messages
    delay(1000);    // Delay to avoid excessive processing
}`;

const configTemplate = `#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"

const char* ssid = "{{WIFI_SSID}}";
const char* password = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const char* thingGroup = "{{THING_ITEM_GROUP_NAME}}";
const char* projectGroup = "{{THING_PROJECT_GROUP_NAME}}";
const char* thingType = "{{THING_ITEMTYPE_GROUP_NAME}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const int topicLength = {{TOPIC_COUNT}};
const char* topics[topicLength] = {{ OPEN_CURLY_BRACE }}{{#each TOPIC_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const int pinLength = {{PIN_COUNT}};
const int   pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String pinString = "{{{PIN_STRING}}}";
std::vector<std::string> subscribeTopics;

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};
`;

const utilsTemplate = `#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <ArduinoOTA.h>
#include <pgmspace.h>
#include <vector>
#include "WiFi.h"
#include "HardwareSerial.h"
#include "config.h"

WiFiClientSecure net;
PubSubClient client(net);

void initialize() {
  //need to mention in form/db
  Serial.begin(115200);

  for(int i=0; i<pinLength; i++){
    pinMode(pins[i], OUTPUT);
  }

  
  delay(10);
  WiFi.mode(WIFI_STA);
  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.println("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  net.setCACert(rootCACertificate);
  net.setCertificate(clientCertificate);
  net.setPrivateKey(clientPrivateKey);
  client.setServer(mqtt_server, 8883); // AWS IoT Core MQTT broker port is 8883

  // Loop until we're reconnected
  Serial.println("Connecting to AWS IOT");
  while (!client.connect(thingId)) {
    Serial.print(".");
    delay(100);
  }
  if (!client.connected()) {
    Serial.println("AWS IoT Timeout!");
    return;
  }

  for(int i=0; i<topicLength; i++){
    client.subscribe(topics[i]);
    subscribeTopics.push_back(topics[i]);
  }

  Serial.println("AWS IoT Connected!");

}

void updateShadow(JsonObject& state, String componentId) {
    // Construct shadow update payload
    StaticJsonDocument<256> doc;
    doc["state"]["reported"] = state;
    if(componentId.isEmpty()){
        doc["state"]["reported"]["componentId"] = nullptr;
    }
    else{
        doc["state"]["reported"]["componentId"] = componentId;
    }

    doc["shadowMismatchCount"] = nullptr;

    String payload;
    serializeJson(doc, payload);
    
    // Publish to shadow update topic
    String updateTopic = "$aws/things/" + String(thingId) + "/shadow/update";
    client.publish(updateTopic.c_str(), payload.c_str());
    Serial.println(payload.c_str());
    Serial.println("Shadow Updated");
}

void otaSetup() {
  ArduinoOTA.setHostname(thingId);
  ArduinoOTA.onStart([]() {
    Serial.println("OTA Start");
  });
  ArduinoOTA.onEnd([]() {
    Serial.println("OTA End");
  });
  ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
    Serial.printf("OTA Progress: %u%%", (progress / (total / 100)));
  });
  ArduinoOTA.onError([](ota_error_t error) {
    Serial.printf("OTA Error[%u]: ", error);
    if (error == OTA_AUTH_ERROR) Serial.println("Auth Failed");
    else if (error == OTA_BEGIN_ERROR) Serial.println("Begin Failed");
    else if (error == OTA_CONNECT_ERROR) Serial.println("Connect Failed");
    else if (error == OTA_RECEIVE_ERROR) Serial.println("Receive Failed");
    else if (error == OTA_END_ERROR) Serial.println("End Failed");
  });
  ArduinoOTA.begin();
}

void otaConnectionHandler() {
  ArduinoOTA.handle();
}`;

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

		if (req.body.deviceId) {
			let device = await mongo.device.findUnique({
				where: {
					id: req.body.deviceId,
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
									ComponentConfigurations: {
										include: {
											ComponentConfigParameters: {
												include: {
													Parameter: true,
												},
											},
										},
									},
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

			let functions = ``;
			let topicCondition = `temp`;
			let topicFunction = ``;
			let topicArray: string[] = [];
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
					} else if (parameter.type == "STRING" || parameter.type == "STRING_ARRAY") {
						parameterType = "string";
					} else if (parameter.type == "JSON") {
						parameterType = "json";
					}
					let returnCondition = conditionTemplate(parameter, parameterType);
					condition += returnCondition != undefined ? returnCondition : "";
				}
				topicCondition +=
					topicArray.length === 0
						? `if (topic == "${topicArray[topicArray.length - 1]}"){
                    ${condition}
                }`
						: `else if (topic == "${topicArray[topicArray.length - 1]}"){
                    ${condition}
                }`;
				if (messagingPolicy.topic.includes("{deviceId}")) {
					topicArray.push(messagingPolicy.topic.replace("{deviceId}", device?.id || ""));
				} else if (messagingPolicy.topic.includes("{groupName}") && device?.id) {
					let thingGroups = await listThingGroupsForThing(device?.id);
					if (thingGroups.thingGroups) {
						thingGroups.thingGroups.forEach((thingGroup) => {
							topicArray.push(messagingPolicy.topic.replace("{groupName}", thingGroup.groupName || ""));
						});
					}
				} else {
					topicArray.push(messagingPolicy.topic);
				}
			}

			let vendor = await postgres.vendor.findUnique({
				where: {
					id: device?.Item?.vendorId,
				},
				include: {
					Organization: true,
				},
			});

			let componentArray: string[] = [];
			if (device?.Components) {
				for (let component of device.Components) {
					componentArray.push(component?.id);
				}
			}

			let pinArray: string[] = [];
			let pinObject: any = {};
			let parameter: string[] = [];
			if (device?.Item?.ItemConfiguration.ComponentConfigurations) {
				let index = -1;
				device?.Item?.ItemConfiguration.ComponentConfigurations.forEach((componentConfiguration) => {
					index += 1;
					let componentId = componentArray[index];
					pinObject[componentId] = {};
					componentConfiguration.ComponentConfigParameters.forEach((componentConfigPrameter) => {
						if (!parameter.includes(componentConfigPrameter.Parameter.name)) {
							let returnFunction = actionTemplate(componentConfigPrameter.Parameter);
							functions += returnFunction != undefined ? returnFunction : "";
							parameter.push(componentConfigPrameter.Parameter.name);
						}
						pinObject[componentId][componentConfigPrameter.Parameter.name] = componentConfigPrameter.pin;
						componentConfigPrameter.pin.forEach((pin) => {
							pinArray.push(pin);
						});
					});
				});
			}

			if (!device?.Item?.ItemType) {
				throw new Error("Item doesn't have Item type for item: " + device?.Item?.id);
			}

			generatedConfigCode = configCompiledTemplate({
				THING_PRIVATE_KEY: device?.ConnectionPolicy?.Certificate?.privateKey,
				THING_PUBLIC_KEY: device?.ConnectionPolicy?.Certificate?.publicKey,
				THING_CLIENT_CERT: device?.ConnectionPolicy?.Certificate?.certificateId,
				THING_ROOT_CA_CERT: caCertificate,
				THING_CERTIFICATE_PEM: device?.ConnectionPolicy?.Certificate?.certificatePEM,
				THING_CERTIFICATE_ARN: device?.ConnectionPolicy?.Certificate?.certificateARN,
				AWS_ENDPOINT: "a23rx5u5pkz1pd-ats.iot.ap-south-1.amazonaws.com",
				WIFI_PASSWORD: req.body.wifiPassword || "Demo_Password",
				WIFI_SSID: req.body.ssid || "Demo_Wifi_SSID",
				THING_ITEM_GROUP_NAME: `Item-${vendor?.Organization?.name}-${vendor?.name}-${device.Item.name}`,
				THING_TYPE_NAME: device.Item.ItemType.name,
				THING_ITEMTYPE_GROUP_NAME: `ItemType-${vendor?.Organization?.name}-${vendor?.name}-${device.Item.ItemType.name}`,
				THING_PROJECT_GROUP_NAME: `Project-${vendor?.Organization?.name}-${device?.projectId}`,
				THING_ID: device.id,
				THING_NAME: device.deviceName,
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
				TOPICCONDITION: topicCondition,
				FUNCTIONS: functions,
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
		await uploadFirmwareToS3(firmwareList, req.body.deviceId);
		// Create a zip archive
		// const archive = archiver('zip');

		// const output = fs.createWriteStream(`./firmwareFiles.zip`);

		// archive.pipe(output);

		// // Add files to the zip archive
		// archive.file(configFileName, { name: 'config.h' });
		// archive.file(mainFileName, { name: 'main.ino' });
		// archive.file(utilsFileName, { name: 'utils.h' });

		// // Finalize the archive and close the output stream
		// await archive.finalize();
		// output.end();

		// console.log('Files saved and zip created successfully.');

		// return {"configFileName": configFileName, "mainFileName": mainFileName};
	} catch (error) {
		console.error("An error occurred:", error);
		throw error;
	}
};

export const downloadRecentFirmware = async (deviceId, res) => {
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
		const bucket = "DeviceFirmware";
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
	const bucketName = "DeviceFirmware";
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
