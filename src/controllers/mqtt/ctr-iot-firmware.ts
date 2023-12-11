import { mongo, postgres } from "../../data/prisma";

import Handlebars from "handlebars";
import { Request } from "express";
import { promises as fs } from "fs"; // Use promises interface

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
		const template = `#include <WiFiClientSecure.h>
        #include <PubSubClient.h>
        #include <ArduinoJson.h>
        #include <ArduinoOTA.h>
        #include <pgmspace.h>
        #include <vector>
        #include "WiFi.h"
        #include "HardwareSerial.h"

        #define thingId  "{{THING_ID}}"
        
        const char* ssid = "{{WIFI_SSID}}";
        const char* password = "{{WIFI_PASSWORD}}";
        const char* mqtt_server = "{{AWS_ENDPOINT}}";
        const char* thingGroup = "{{THING_ITEM_GROUP_NAME}}";
        const char* projectGroup = "{{THING_PROJECT_GROUP_NAME}}";
        const char* thingType = "{{THING_ITEMTYPE_GROUP_NAME}}";
        const int assetLength = {{ASSET_COUNT}};
        const char* assets[assetLength] = {{ OPEN_CURLY_BRACE }}{{#each ASSET_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
        const int   pins[assetLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
        const String thingGroupTopic = "mqtt/group/" + String(thingGroup);
        const String thingTypeTopic = "mqtt/group/" + String(thingType);
        const String thingProjectTopic = "mqtt/group/" + String(projectGroup);
        const String thingNameTopic = "mqtt/device/" + String(thingId);
        std::vector<std::string> subscribeTopics;
        
        // Root CA, Client Certificate, and Client Private Key
        const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
        const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
        const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
    
        
        WiFiClientSecure net;
        PubSubClient client(net);
        
        void setup_wifi() {
            delay(10);
            WiFi.mode(WIFI_STA);
            // Connect to Wi-Fi
            WiFi.begin(ssid, password);
            Serial.println("Connecting to Wi-Fi");
            while (WiFi.status() != WL_CONNECTED) {
                delay(500);
                Serial.print(".");
            }
        }
        
        void reconnect() {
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
        }
        
        void subscribeToTopics() {
            
            client.subscribe(thingGroupTopic.c_str());
            subscribeTopics.push_back(thingGroupTopic.c_str());
            client.subscribe(thingTypeTopic.c_str());
            subscribeTopics.push_back(thingTypeTopic.c_str());
            client.subscribe(thingProjectTopic.c_str());
            subscribeTopics.push_back(thingProjectTopic.c_str());
            client.subscribe(thingNameTopic.c_str());
            subscribeTopics.push_back(thingNameTopic.c_str());

            for(int i=0; i<assetLength; i++){
                const String assetNameTopic = "mqtt/device/" + String(thingId) + "/" + String(assets[i]);
                client.subscribe(assetNameTopic.c_str());
                subscribeTopics.push_back(assetNameTopic.c_str());
            }

            Serial.println("AWS IoT Connected!");
        }
        
        void updateShadow(JsonObject& state) {
            // Construct shadow update payload
            DynamicJsonDocument doc(128);
            doc["state"]["reported"] = state;
            
            String payload;
            serializeJson(doc, payload);
            
            // Publish to shadow update topic
            String updateTopic = "$aws/things/" + String(thingId) + "/shadow/update";
            client.publish(updateTopic.c_str(), payload.c_str());
            Serial.print("Shadow Updated");
        }

        void otaSetup() {
            ArduinoOTA.setHostname(thingId);
            ArduinoOTA.onStart([]() {
                Serial.println("OTA Start");
              });
            ArduinoOTA.onEnd([]() {
                Serial.println("\nOTA End");
              });
            ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
                Serial.printf("OTA Progress: %u%%\r", (progress / (total / 100)));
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
        }
        
        void setup_certificate() {
            net.setCACert(rootCACertificate);
            net.setCertificate(clientCertificate);
            net.setPrivateKey(clientPrivateKey);
            client.setServer(mqtt_server, 8883); // AWS IoT Core MQTT broker port is 8883
        }`;
		let generatedCode;
		const compiledTemplate = Handlebars.compile(template);

		if (req.body.deviceId) {
			let device = await mongo.device.findUnique({
                where:{
                    id: req.body.id,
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
                            assetCount: true,
                            AssetConfigurations: true
                        }
                    },
}
                    },
                    Assets: true,
                }
            })

            let vendor = await postgres.vendor.findUnique({
                where:{
                    id: device?.Item?.vendorId,
                },
                include:{
                    Organization: true,
                }
            })

            let assetArray: string[] = []
            if(device?.Assets){
                for(let asset of device.Assets){
                assetArray.push(asset?.id)
}
            }

            let pinArray: number[] = []
            if(device?.Item?.ItemConfiguration.AssetConfigurations){
            for(let assetConfiguration of device?.Item?.ItemConfiguration.AssetConfigurations){
                pinArray.push(assetConfiguration.pin)
}
            }

            if(!device?.Item?.ItemType){
                throw new Error("Item doesn't have Item type for item: " + device?.Item?.id)
            }

            generatedCode = compiledTemplate({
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
                ASSET_COUNT: device.Item.ItemConfiguration.assetCount,
                ASSET_ARRAY: assetArray,
                PIN_ARRAY: pinArray,
                OPEN_CURLY_BRACE: "{",
                CLOSE_CURLY_BRACE: "}",
                REOF: 'R"EOF(',
                EOF: ')EOF"',
                RKEY: 'R"KEY(',
                KEY: ')KEY"'
			});
		} else {
			generatedCode = compiledTemplate({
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
		}
		const fileName = "./generatedCode.ino";
		await fs.writeFile(fileName, generatedCode);
		return fileName;
	} catch (error) {
		console.error("An error occurred:", error);
		throw error;
	}
};
