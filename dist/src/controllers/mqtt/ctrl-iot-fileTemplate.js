"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configFileTemplate = exports.utilsFileTemplate = exports.mainFileTemplate = void 0;
function mainFileTemplate() {
    return `
#include "utils.h"
#include <WiFiClientSecure.h>   // Library for secure Wi-Fi client
#include <PubSubClient.h>   // MQTT client library
#include <ArduinoJson.h>    // Library for JSON parsing
#include "WiFi.h"   // Wi-Fi library for ESP32
#include <EEPROM.h>

#define EEPROM_LOCK 0

{{{ OTA_FUNCTION }}}

{{{ SYNC_FUNCTION }}}

{{{ BOOT_FUNCTION }}}

{{{ LOCK_FUNCTION }}}

{{{ TOPIC_FUNCTIONS }}}

{{{ WRITE_FUNCTIONS }}}

{{{ READ_FUNCTIONS }}}

{{{ PIN_FUNCTION }}}

JsonObject readState() {
    StaticJsonDocument<256> stateDoc;
    int* pins;
    JsonArray pinJsonArray;

    StaticJsonDocument<1024> devicePinDoc;   // Document for storing pin configurations
    deserializeJson(devicePinDoc, devicePinString);

    {{{ DEVICE_STATE }}}

    StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString); // Deserialize pin configuration JSON
    
    {{{ COMPONENT_STATE }}}

    return stateDoc.as<JsonObject>();
}

// Callback function to handle incoming MQTT messages
void messageHandler(char* topic, byte* payload, unsigned int length) {
    Serial.println("incoming: ");
    Serial.println(topic);
    // Convert payload byte array to a String
    String payloadString(reinterpret_cast<char*>(payload), length);

    // Find the subscribed topic in the list of subscribed topics
    auto subscribedTopic = std::find(subscribeTopics.begin(), subscribeTopics.end(), topic);

    if (subscribedTopic != subscribeTopics.end()) {

        StaticJsonDocument<256> doc;
        deserializeJson(doc, payloadString);
        
        StaticJsonDocument<256> shadowDoc;
        shadowDoc = doc;

        StaticJsonDocument<1024> topicDoc;
        deserializeJson(topicDoc, topicsString);

        shadowDoc["execution"]["sync"] = nullptr;
        shadowDoc["execution"]["ota"] = nullptr;
        shadowDoc["execution"]["boot"] = nullptr;

        if(topic == topicDoc["sync"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["sync"]["status"] = sync(docObject);
        }

        else if(topic == topicDoc["ota"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["ota"] = ota(docObject);
        }

        else if(topic == topicDoc["publishboot"]) {
            shadowDoc["execution"]["publishboot"] = publishboot();
        }

        else if(topic == topicDoc["lock"] && doc.containsKey("execution") && doc["execution"].containsKey("lock") && doc["execution"]["lock"].is<bool>()) {
            shadowDoc["execution"]["lock"] = lock(doc["execution"]["lock"].as<bool>());
        }

        else {
            bool lock = EEPROM.read(EEPROM_LOCK);
            shadowDoc["execution"]["lock"] = lock;
            if (!lock) {
                if (doc.containsKey("execution")) {
                    {{{ TOPICS }}}
                }
                shadowDoc["execution"] = readState();
                JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
                updateShadow(shadowDocObject, "");
            }
            else {
                doc["execution"]["lock"] = lock;
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, "");
            }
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

    StaticJsonDocument<256> shadowDoc;
    shadowDoc["execution"]["publishboot"] = publishboot();
    JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
    updateShadow(shadowDocObject, "");

    client.setCallback(messageHandler); // Set the callback function for incoming MQTT messages
}

// Loop function
void loop() {
    otaConnectionHandler();
    client.loop();  // Continuously check for incoming MQTT messages
    delay(1000);    // Delay to avoid excessive processing
}`;
}
exports.mainFileTemplate = mainFileTemplate;
function utilsFileTemplate() {
    return `
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <ArduinoOTA.h>
#include <pgmspace.h>
#include <vector>
#include <HTTPClient.h>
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

    StaticJsonDocument<1024> topicDoc;
    deserializeJson(topicDoc, topicsString);

    for (JsonPair keyValue : topicDoc.as<JsonObject>()) {
        client.subscribe(keyValue.value().as<String>().c_str());
        subscribeTopics.push_back(keyValue.value().as<String>().c_str());
    }

    Serial.println("AWS IoT Connected!");

}

void updateShadow(JsonObject& state, String componentId) {
    // Construct shadow update payload
    StaticJsonDocument<256> doc;
    doc["state"]["reported"] = state;

    doc["shadowMismatchCount"] = nullptr;

    String payload;
    serializeJson(doc, payload);
    
    // Publish to shadow update topic
    String updateTopic = "$aws/things/" + String(thingId) + "/shadow/update";
    client.publish(updateTopic.c_str(), payload.c_str());
    Serial.println(payload.c_str());
    Serial.println("Shadow Updated");
}

void downloadFirmware(const char* s3_url) {
    Serial.print("Downloading firmware from S3: ");
    Serial.println(s3_url);

    HTTPClient http;

    // Begin the HTTP request
    http.begin(s3_url);

    // Get the HTTP response code
    int httpCode = http.GET();

    if (httpCode == HTTP_CODE_OK) {
        // Get the size of the firmware
        int contentLength = http.getSize();

        Serial.print("Firmware size: ");
        Serial.println(contentLength);

        // Update firmware
        if (ArduinoOTA.write(http.getStream(), contentLength)) {
            Serial.println("Firmware update success!");
        } else {
            Serial.println("Firmware update failed!");
        }
    } else {
        Serial.print("HTTP request failed with error code: ");
        Serial.println(httpCode);
    }

    // End the HTTP request
    http.end();
}

void otaSetup(const char* s3_url) {
    ArduinoOTA.setHostname(thingId);
    ArduinoOTA.begin();
    ArduinoOTA.onStart([s3_url]() {
        Serial.println("OTA update started");
        downloadFirmware(s3_url);
    });
    ArduinoOTA.onEnd([]() {
        Serial.println("OTA update finished");
    });
}

void otaConnectionHandler() {
    ArduinoOTA.handle();
}`;
}
exports.utilsFileTemplate = utilsFileTemplate;
function configFileTemplate() {
    return `
#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"

const char* ssid = "{{WIFI_SSID}}";
const char* password = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int   pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
std::vector<std::string> subscribeTopics;
const char* ota_hostname = thingId; // Set a unique name for your device
const char* secureKey= "";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}
exports.configFileTemplate = configFileTemplate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlsZVRlbXBsYXRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3QtZmlsZVRlbXBsYXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLFNBQWdCLGdCQUFnQjtJQUMvQixPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztFQWdJTixDQUFDO0FBQ0gsQ0FBQztBQWxJRCw0Q0FrSUM7QUFFRCxTQUFnQixpQkFBaUI7SUFDN0IsT0FBTzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztFQStIVCxDQUFDO0FBQ0gsQ0FBQztBQWpJRCw4Q0FpSUM7QUFFRCxTQUFnQixrQkFBa0I7SUFDOUIsT0FBTzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OytFQTJCb0UsQ0FBQztBQUNoRixDQUFDO0FBN0JELGdEQTZCQyJ9