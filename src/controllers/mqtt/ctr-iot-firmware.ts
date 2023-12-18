import * as fs from 'fs'; // Use promises interface

import { actionTemplate, conditionTemplate } from "./ctr-iot-template"
import { mongo, postgres } from "../../data/prisma";

import Handlebars from "handlebars";
import { Request } from "express";
import { listThingGroupsForThing } from "./ctr-iot-thing";

var archiver = require('archiver');

const caCertificate = 
`-----BEGIN CERTIFICATE-----
MIIDQTCCAimgAwIBAgITBmyfz5m/jAo54vB4ikPmljZbyjANBgkqhkiG9w0BAQsF
ADA5MQswCQYDVQQGEwJVUzEPMA0GA1UEChMGQW1hem9uMRkwFwYDVQQDExBBbWF6
b24gUm9vdCBDQSAxMB4XDTE1MDUyNjAwMDAwMFoXDTM4MDExNzAwMDAwMFowOTEL
MAkGA1UEBhMCVVMxDzANBgNVBAoTBkFtYXpvbjEZMBcGA1UEAxMQQW1hem9uIFJv
b3QgQ0EgMTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBALJ4gHHKeNXj
ca9HgFB0fW7Y14h29Jlo91ghYPl0hAEvrAIthtOgQ3pOsqTQNroBvo3bSMgHFzZM
9O6II8c+6zf1tRn4SWiw3te5djgdYZ6k/oI2peVKVuRF4fn9tBb6dNqcmzU5L/qw
IFAGbHrQgLKm+a/sRxmPUDgH3KKHOVj4utWp+UhnMJbulHheb4mjUcAwhmahRWa6
VOujw5H5SNz/0egwLX0tdHA114gk957EWW67c4cX8jJGKLhD+rcdqsq08p8kDi1L
93FcXmn/6pUCyziKrlA4b9v7LWIbxcceVOF34GfID5yHI9Y/QCB/IIDEgEw+OyQm
jgSubJrIqg0CAwEAAaNCMEAwDwYDVR0TAQH/BAUwAwEB/zAOBgNVHQ8BAf8EBAMC
AYYwHQYDVR0OBBYEFIQYzIU07LwMlJQuCFmcx7IQTgoIMA0GCSqGSIb3DQEBCwUA
A4IBAQCY8jdaQZChGsV2USggNiMOruYou6r4lK5IpDB/G/wkjUu0yKGX9rbxenDI
U5PMCCjjmCXPI6T53iHTfIUJrU6adTrCC2qJeHZERxhlbI1Bjjt/msv0tadQ1wUs
N+gDS63pYaACbvXy8MWy7Vu33PqUXHeeE6V/Uq2V8viTO96LXFvKWlJbYK8U90vv
o/ufQJVtMVT8QtPHRh8jrdkPSHCa2XV4cdFyQzR1bldZwgJcJmApzyMZFo6IQ6XU
5MsI+yMRQ+hDKXJioaldXgjUkK642M4UwtBV8ob2xJNDd2ZhwLnoQdeXeGADbkpy
rqXRfboQnoZsG4q5WTP468SQvvG5
-----END CERTIFICATE-----`

// Register a custom helper to output raw content
Handlebars.registerHelper('raw', function(value: string) {
    return new Handlebars.SafeString(value);
  });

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
export const generateInoFile = async (req: Request) => {
	try {
        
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

// Function to control the lamp based on status and pin
void on(bool status, int pins[1]){
    if (status) {
        digitalWrite(pins[0], HIGH);
        Serial.println("Lamp is ON");
        } else {
        digitalWrite(pins[0], LOW);
        Serial.println("Lamp is OFF");
    }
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
                        
                    // Check if "on" parameter is present and is type bool
                        if(doc["execution"].containsKey("on") && doc["execution"]["on"].is<bool>()){
                            // Get the pin from the pin configuration
                            int pins[1];
                            if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("on")) {
                                const JsonArray onArray = pinDoc[componentId]["on"].as<JsonArray>();
                                if (!onArray.isNull() && onArray.size() >= 1) {
                                    for (int i = 0; i < 1; i++) {
                                        pins[i] = onArray[i].as<int>();
                                    }
                                }
                            }
                            bool executionOn = doc["execution"]["on"].as<bool>();
                            on(executionOn, pins);
                            // Update the device shadow with the new status
                        }
                        else{
                            doc["execution"]["on"] = nullptr;
                        }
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
                        
                    // Check if "on" parameter is present and is type bool
                    if(doc["execution"].containsKey("on") && doc["execution"]["on"].is<bool>()){
                        Serial.println("keyexist");
                        bool iskeyexists = true;
                        // Get the pin from the pin configuration
                        int pins[1];
                        if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("on")) {
                            const JsonArray onArray = pinDoc[componentId]["on"].as<JsonArray>();
                            if (!onArray.isNull() && onArray.size() >= 1) {
                                for (int i = 0; i < 1; i++) {
                                    pins[i] = onArray[i].as<int>();
                                }
                            }
                        }
                        bool executionOn = doc["execution"]["on"].as<bool>();
                        on(executionOn, pins);
                    }
                    else{
                        doc["execution"]["on"] = nullptr;
                    }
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
}`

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
}`

		let generatedConfigCode, generatedMainCode, generateUtilsCode;
		const configCompiledTemplate = Handlebars.compile(configTemplate);
        const mainCompiledTemplate = Handlebars.compile(mainTemplate);
        const utilsCompiledTemplate = Handlebars.compile(utilsTemplate);

		if (req.body.deviceId) {
			let device = await mongo.device.findUnique({
                where:{
                    id: req.body.deviceId,
                },
                include: {
                    ConnectionPolicy: {
                        include: {
                            Certificate: true,
                        }
                    },
                    Item: {
                        include:{
                            ItemType: true,
                            ItemConfiguration: {
                                select: {
                                    componentCount: true,
                                    ComponentConfigurations: {
                                        include: {
                                            ComponentConfigParameters: {
                                                include: {
                                                    Parameter: true,
                                                }
                                            },
                                        }
                                    },
                                    ItemConfigParameters: {
                                        include: {
                                            Parameter: true,
                                        }
                                    }
                                }
                            }
                        }
                    },
                    Components: true,
                }
            })

            let messagingPolicies = await mongo.messagingPolicy.findMany({
                where: {
                    OR: [
                        {
                            bootMessageId: device?.ConnectionPolicy?.communicationPolicyId,
                        },
                        {
                            customMessageId: device?.ConnectionPolicy?.communicationPolicyId,
                        },
                        {
                            statusValidateMessageId: device?.ConnectionPolicy?.communicationPolicyId,
                        },
                        {
                            bootMessageId: device?.ConnectionPolicy?.communicationPolicyId,
                        },
                    ],
                },
                select: {
                    topic: true,
                },
            });

            let condition = ``
            let functions = ``
            let topicArray: string[] = []
            for(let messagingPolicy of messagingPolicies){
                if(messagingPolicy.topic.includes("{deviceId}")){
                    if(messagingPolicy.topic.includes("{componentId}")){
                        for(let component of device?.Components||[]){
                            topicArray.push(messagingPolicy.topic.replace("{deviceId}", device?.id || "").replace("{componentId}", component?.id));
                        }
                    }
                    else {
                        topicArray.push(messagingPolicy.topic.replace("{deviceId}", device?.id || ""));
                    }
                }
                else if(messagingPolicy.topic.includes("{groupName}") && device?.id){
                    let thingGroups = await listThingGroupsForThing(device?.id);
                    if(thingGroups.thingGroups){
                        thingGroups.thingGroups.forEach((thingGroup) => {
                            topicArray.push(messagingPolicy.topic.replace("{groupName}", thingGroup.groupName || ""));
                        });
                    }
                }
            }

            // for(let parameter of messagingPolicies[0]?.Parameters||[]){
            //     let parameterType = ""
            //     if(parameter.type=="BOOLEAN"){
            //         parameterType = "bool"
            //     }
            //     else if(parameter.type=="INTEGER" || parameter.type=="INTEGER_RANGE"){
            //         parameterType = "int"
            //     }
            //     else if(parameter.type=="FLOAT" || parameter.type=="FLOAT_RANGE"){
            //         parameterType = "float"
            //     }
            //     else if(parameter.type=="STRING" || parameter.type=="STRING_ARRAY"){
            //         parameterType = "string"
            //     }
            //     else if(parameter.type=="JSON"){
            //         parameterType = "json"
            //     }
            //     condition += conditionTemplate(parameter, parameterType);

            //     functions += actionTemplate(parameter);
            // }

            let vendor = await postgres.vendor.findUnique({
                where:{
                    id: device?.Item?.vendorId,
                },
                include:{
                    Organization: true,
                }
            })

            let componentArray: string[] = []
            if(device?.Components){
                for(let component of device.Components){
                    componentArray.push(component?.id);
                }
            }

            let pinArray: string[] = []    
            let pinObject: any = {}
            let parameter: string[] = []
            if(device?.Item?.ItemConfiguration.ComponentConfigurations){
                let index = -1
                device?.Item?.ItemConfiguration.ComponentConfigurations.forEach((componentConfiguration) => {
                    index += 1
                    let componentId = componentArray[index];
                    pinObject[componentId] = {}
                    componentConfiguration.ComponentConfigParameters.forEach((componentConfigPrameter) => {
                        if(!parameter.includes(componentConfigPrameter.Parameter.name)){
                            let parameterType = ""
                            if(componentConfigPrameter.Parameter.type=="BOOLEAN"){
                                parameterType = "bool"
                            }
                            else if(componentConfigPrameter.Parameter.type=="INTEGER" || componentConfigPrameter.Parameter.type=="INTEGER_RANGE"){
                                parameterType = "int"
                            }
                            else if(componentConfigPrameter.Parameter.type=="FLOAT" || componentConfigPrameter.Parameter.type=="FLOAT_RANGE"){
                                parameterType = "float"
                            }
                            else if(componentConfigPrameter.Parameter.type=="STRING" || componentConfigPrameter.Parameter.type=="STRING_ARRAY"){
                                parameterType = "string"
                            }
                            else if(componentConfigPrameter.Parameter.type=="JSON"){
                                parameterType = "json"
                            }
                            let returnCondition = conditionTemplate(componentConfigPrameter.Parameter, parameterType);
                            condition += returnCondition!=undefined?returnCondition:"";

                            let returnFunction = actionTemplate(componentConfigPrameter.Parameter)!=undefined;
                            functions += returnFunction!=undefined?returnFunction:"";
                            parameter.push(componentConfigPrameter.Parameter.name)
                        }
                        pinObject[componentId][componentConfigPrameter.Parameter.name] = componentConfigPrameter.pin
                        componentConfigPrameter.pin.forEach((pin) => {
                            pinArray.push(pin);
                        });
                    });
                });              
            }

            if(!device?.Item?.ItemType){
                throw new Error("Item doesn't have Item type for item: " + device?.Item?.id)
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
				THING_ITEM_GROUP_NAME:  `Item-${vendor?.Organization?.name}-${vendor?.name}-${device.Item.name}`,
				THING_TYPE_NAME: device.Item.ItemType.name,
                THING_ITEMTYPE_GROUP_NAME:  `ItemType-${vendor?.Organization?.name}-${vendor?.name}-${device.Item.ItemType.name}`,
                THING_PROJECT_GROUP_NAME:  `Project-${vendor?.Organization?.name}-${device?.projectId}`,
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
                KEY: ')KEY"'
			});

            generatedMainCode = mainCompiledTemplate({
                CONDITION: condition,
                FUNCTIONS: functions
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
        await fs.promises.mkdir("./firmwareCode", { recursive: true });
		const configFileName = "./firmwareCode/config.h";
        const mainFileName = "./firmwareCode/main.ino";
        const utilsFileName = "./firmwareCode/utils.h";
		await fs.promises.writeFile(configFileName, generatedConfigCode);
        await fs.promises.writeFile(mainFileName, generatedMainCode);
        await fs.promises.writeFile(utilsFileName, generateUtilsCode);

        // Create a zip archive
        const archive = archiver('zip');

        const output = fs.createWriteStream(`./firmwareFiles.zip`);

        archive.pipe(output);

        // Add files to the zip archive
        archive.file(configFileName, { name: 'config.h' });
        archive.file(mainFileName, { name: 'main.ino' });
        archive.file(utilsFileName, { name: 'utils.h' });

        // Finalize the archive and close the output stream
        await archive.finalize();
        output.end();

        console.log('Files saved and zip created successfully.');


		return {"configFileName": configFileName, "mainFileName": mainFileName};
	} catch (error) {
		console.error("An error occurred:", error);
		throw error;
	}
};
