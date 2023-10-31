"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInoFile = void 0;
const handlebars_1 = __importDefault(require("handlebars"));
const fs_1 = require("fs"); // Use promises interface
const generateInoFile = async (req) => {
    try {
        const template = `#include <WiFiClientSecure.h>
        #include <PubSubClient.h>
        #include <ArduinoJson.h>
        
        const char* ssid = "{{WIFI_SSID}}";
        const char* password = "{{WIFI_PASSWORD}}";
        const char* mqtt_server = "{{AWS_ENDPOINT}}";
        const char* thingGroup = "{{THING_GROUP_NAME}}";
        const char* thingType = "{{THING_TYPE_NAME}}";
        const char* thingId = "{{THING_ID}}";
        
        // Root CA, Client Certificate, and Client Private Key
        const char* rootCACertificate = "{{THING_ROOT_CA_CERT}}";
        const char* clientCertificate = "{{THING_CLIENT_CERT}}";
        const char* clientPrivateKey = "{{THING_PRIVATE_KEY}}";
    
        
        WiFiClientSecure espClient;
        PubSubClient client(espClient);
        
        void setup_wifi() {
            delay(10);
            // Connect to Wi-Fi
            WiFi.begin(ssid, password);
            while (WiFi.status() != WL_CONNECTED) {
                delay(500);
            }
        }
        
        void reconnect() {
            // Loop until we're reconnected
            while (!client.connected()) {
                if (client.connect(thingName)) {
                // Subscribe to Thing related topics
                subscribeToTopics();
                } else {
                // Wait before retrying
                delay(5000);
                }
            }
        }
        
        void subscribeToTopics() {
            String thingGroupTopic = "thing/group/" + String(thingGroup);
            String thingTypeTopic = "thing/type/" + String(thingType);
            String thingNameTopic = "thing/name/" + String(thingId);
            
            client.subscribe(thingGroupTopic.c_str());
            client.subscribe(thingTypeTopic.c_str());
            client.subscribe(thingNameTopic.c_str());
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
        }
        
        void setup() {
            setup_wifi();
            espClient.setCACert(rootCACertificate);
            espClient.setCertificate(clientCertificate);
            espClient.setPrivateKey(clientPrivateKey);
            client.setServer(mqtt_server, 8883); // AWS IoT Core MQTT broker port is 8883
        }
        
        void loop() {
            client.loop();
            delay(10);  // <- fixes some issues with WiFi stability
          
            if (!client.connected()) {
              connect();
            }
        }`;
        let generatedCode;
        const compiledTemplate = handlebars_1.default.compile(template);
        if (req.body.deviceId) {
            generatedCode = compiledTemplate({});
        }
        else {
            generatedCode = compiledTemplate({
                THING_PRIVATE_KEY: req.body.privateKey,
                THING_CLIENT_CERT: req.body.certification,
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
        await fs_1.promises.writeFile(fileName, generatedCode);
        return fileName;
    }
    catch (error) {
        console.error("An error occurred:", error);
        throw (error);
    }
};
exports.generateInoFile = generateInoFile;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RyLWlvdC1maXJtd2FyZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9tcXR0L2N0ci1pb3QtZmlybXdhcmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsNERBQW9DO0FBRXBDLDJCQUFvQyxDQUFDLHlCQUF5QjtBQUV2RCxNQUFNLGVBQWUsR0FBRyxLQUFLLEVBQUUsR0FBWSxFQUFFLEVBQUU7SUFDckQsSUFBSTtRQUNILE1BQU0sUUFBUSxHQUFHOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztVQWdGVCxDQUFDO1FBQ0gsSUFBSSxhQUFhLENBQUM7UUFDeEIsTUFBTSxnQkFBZ0IsR0FBRyxvQkFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUVoRCxJQUFHLEdBQUcsQ0FBQyxJQUFJLENBQUMsUUFBUSxFQUFFO1lBQ2xCLGFBQWEsR0FBRyxnQkFBZ0IsQ0FBQyxFQUFFLENBQUMsQ0FBQTtTQUN2QzthQUNJO1lBQ0QsYUFBYSxHQUFHLGdCQUFnQixDQUFDO2dCQUM3QixpQkFBaUIsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLFVBQVU7Z0JBQ3RDLGlCQUFpQixFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsYUFBYTtnQkFDekMsa0JBQWtCLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxhQUFhO2dCQUMxQyxZQUFZLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxXQUFXO2dCQUNsQyxhQUFhLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxZQUFZO2dCQUNwQyxTQUFTLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJO2dCQUN4QixnQkFBZ0IsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLGNBQWM7Z0JBQ3pDLGVBQWUsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLGFBQWE7Z0JBQ3ZDLFFBQVEsRUFBRSxHQUFHLENBQUMsSUFBSSxDQUFDLE9BQU87YUFDN0IsQ0FBQyxDQUFDO1NBQ047UUFDUCxNQUFNLFFBQVEsR0FBRyxxQkFBcUIsQ0FBQztRQUN2QyxNQUFNLGFBQUUsQ0FBQyxTQUFTLENBQUMsUUFBUSxFQUFFLGFBQWEsQ0FBQyxDQUFDO1FBQ3RDLE9BQU8sUUFBUSxDQUFDO0tBQ3RCO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZixPQUFPLENBQUMsS0FBSyxDQUFDLG9CQUFvQixFQUFFLEtBQUssQ0FBQyxDQUFDO1FBQ3JDLE1BQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztLQUNuQjtBQUNGLENBQUMsQ0FBQTtBQTdHWSxRQUFBLGVBQWUsbUJBNkczQiJ9