"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mainZigbeeGatewayFileTemplate = exports.configHttpFileTemplate = exports.utilsHttpFileTemplate = exports.mainHttpFileTemplate = exports.configWebSocketFileTemplate = exports.utilsWebSocketFileTemplate = exports.mainWebSocketFileTemplate = exports.configMqttFileTemplate = exports.utilsMqttFileTemplate = exports.mainMqttFileTemplate = void 0;
function mainMqttFileTemplate() {
    return `
#include "utils.h"
#include <EEPROM.h>
#include <Hash.h>
#include <sha256.h>

#define EEPROM_LOCK 0

{{{ OTA_REQUEST_FUNCTION }}}

{{{ OTA_INITIALIZE_FUNCTION }}}

{{{ SYNC_FUNCTION }}}

{{{ BOOT_FUNCTION }}}

void publish(JsonObject& state) {
    StaticJsonDocument<256> doc; 
    doc["payload"] = state;
    JsonObject docObject = doc.as<JsonObject>();
    updateShadow(docObject, publishTopic);
}

{{{ LOCK_FUNCTION }}}

{{{ BLUETOOTH_FUNCTION }}}

{{{ TOPIC_FUNCTIONS }}}

{{{ WRITE_FUNCTIONS }}}

{{{ READ_FUNCTIONS }}}

{{{ PIN_FUNCTION }}}

String readState() {
    StaticJsonDocument<1024> stateDoc;
    int* pins;
    JsonArray pinJsonArray;

    {{{ DEVICE_STATE }}}
    
    {{{ COMPONENT_STATE }}}

    String readStateString;
    serializeJson(stateDoc, readStateString);
    return readStateString;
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

        shadowDoc["payload"]["sync"] = nullptr;
        shadowDoc["payload"]["ota"] = nullptr;
        shadowDoc["payload"]["boot"] = nullptr;

        if(topic == topicDoc["sync"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["payload"]["sync"] = sync(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            publish(shadowDocObject);
        }

        else if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            String otaRequestString = otaRequest(docObject);
            StaticJsonDocument<256> otaRequestDoc;
            deserializeJson(otaRequestDoc, otaRequestString);
            shadowDoc["payload"] = otaRequestDoc;
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, otavalidateTopic);
        }
        
        else if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["payload"]["otaInitialize"] = otaInitialize(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            publish(shadowDocObject);
        }

        else if(strcmp(topic, topicDoc["lock"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("lock") && doc["payload"]["lock"].is<bool>()) {
            shadowDoc["payload"]["lock"] = lock(doc["payload"]["lock"].as<bool>());
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            publish(shadowDocObject);
        }

        else if(strcmp(topic, topicDoc["bluetooth"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("bluetooth") && doc["payload"]["bluetooth"].is<bool>()) {
            shadowDoc["payload"]["bluetooth"] = bluetooth(doc["payload"]["bluetooth"].as<bool>());
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            publish(shadowDocObject);
        }

        else {
            bool lock = EEPROM.read(EEPROM_LOCK);
            shadowDoc["payload"]["lock"] = lock;
            if (!lock) {
                if (doc.containsKey("payload")) {
                    {{{ TOPICS }}}
                }
                String readStateString = readState();
                StaticJsonDocument<256> readStateDoc;
                deserializeJson(readStateDoc, readStateString);
                shadowDoc["payload"] = readStateDoc;
                JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
                updateShadow(shadowDocObject, shadowTopic);
            }
            else {
                doc["payload"]["lock"] = lock;
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, shadowTopic);
            }
        }
    }
    else {
        Serial.println("Topic doesnot Subscribed");
    }
}

// Setup function
void setup() {
    initialize();   // Initialize the device

    publishBoot();

    client.setCallback(messageHandler); // Set the callback function for incoming MQTT messages
    client.setBufferSize(4096);
}

// Loop function
void loop() {
    client.loop();  // Continuously check for incoming MQTT messages
    delay(1000);    // Delay to avoid excessive processing
}`;
}
exports.mainMqttFileTemplate = mainMqttFileTemplate;
function utilsMqttFileTemplate() {
    return `
#include <Arduino.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoOTA.h>
#include <pgmspace.h>
#include <vector>
#include <HTTPClient.h>
#include <ESP32httpUpdate.h>
#include <Update.h>
#include "WiFi.h"
#include "HardwareSerial.h"
#include "config.h"
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

WiFiClientSecure net;
PubSubClient client(net);
t_httpUpdate_return updateResult = HTTP_UPDATE_FAILED;


BLEServer* pServer;
BLEService* pService;
BLECharacteristic* pCharacteristic;

const char* serviceUUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const char* charUUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";


void connectWifi() {
    delay(10);
    WiFi.mode(WIFI_STA);
    // Connect to Wi-Fi
    WiFi.begin(ssid, password);
    Serial.println("Connecting to Wi-Fi");
    int wifiConnectAttempts = 0;
    while (WiFi.status() != WL_CONNECTED && wifiConnectAttempts < 20) {
        delay(500);
        Serial.print(".");
        wifiConnectAttempts++;
    }
    if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Failed to connect to Wi-Fi. Check credentials and try again.");
    return;
    }
    Serial.println("Connected to Wi-Fi");
}

void disconnectMqtt() {
    // Loop until we're reconnected
    Serial.println("Disconnecting from AWS IOT");
    int awsDisconnectAttempts = 0;
    while (client.connected() && awsDisconnectAttempts < 20) {
        Serial.print(".");
        delay(100);
        client.disconnect();
        awsDisconnectAttempts++;
    }
    if (client.connected()) {
        Serial.println("Failed to disconnect from AWS IoT.");
    }
}

void connectMqtt() {
    // Loop until we're reconnected
    Serial.println("Connecting to AWS IOT");
    int awsConnectAttempts = 0;
    while (!client.connect(thingId) && awsConnectAttempts < 20) {
        Serial.print(".");
        delay(100);
        awsConnectAttempts++;
    }
    if (!client.connected()) {
        Serial.println("Failed to connect to AWS IoT. Check credentials and try again.");
    }
}

void disconnectBle() {
    // Stop advertising
    BLEAdvertising* pAdvertising = pServer->getAdvertising();
    pAdvertising->stop();

    // Remove and stop services
    pServer->removeService(pService);

    // Release the server
    delete pServer;

    // Deinitialize BLE
    BLEDevice::deinit(true);

    Serial.println("BLE client disconnected...");
}

class MyServerCallbacks : public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
        Serial.println("deviceConnected");
    }

    void onDisconnect(BLEServer* pServer) {
        Serial.println("deviceDisconnected");
        disconnectBle();
    }
};

class MyCallbacks : public BLECharacteristicCallbacks {
    // Serial.println("MyCallback");
    void onWrite(BLECharacteristic* pCharacteristic) {
        Serial.println("onWrite");
        std::string value = pCharacteristic->getValue();

        if (value.length() > 0) {
            // Assuming the incoming data is in the format "SSID:PASSWORD"
            Serial.print("Value: ");
            const String V = value.c_str();
            Serial.println(V);
            int separatorIndex = value.find(':');

            if (separatorIndex != -1) {
                ssid = value.substr(0, separatorIndex).c_str();
                password = value.substr(separatorIndex + 1).c_str();

                // Update WiFi credentials
                //WiFi.begin(newSSID.c_str(), newPassword.c_str());

                // Provide feedback to BLE client
                Serial.print("newSSID: ");
                Serial.println(ssid);
                Serial.print("newPassword: ");
                Serial.println(password);
                connectWifi();
                pCharacteristic->setValue("Credentials updated successfully!");
                pCharacteristic->notify();
            }
        }
    }
};


void connectBle() {
    BLEDevice::init("ESP32_BLE");
    pServer = BLEDevice::createServer();
    pServer->setCallbacks(new MyServerCallbacks());

    pService = pServer->createService(serviceUUID);

    pCharacteristic = pService->createCharacteristic(
        charUUID,
        BLECharacteristic::PROPERTY_NOTIFY | BLECharacteristic::PROPERTY_WRITE
    );

    pCharacteristic->setCallbacks(new MyCallbacks());

    pService->start();

    BLEAdvertising* pAdvertising = pServer->getAdvertising();
    pAdvertising->start();

    Serial.println("BLE client Initialized...");
    Serial.println("BLE client is available for connection...");
}

void initializeMqtt() {
    net.setCACert(rootCACertificate);
    net.setCertificate(clientCertificate);
    net.setPrivateKey(clientPrivateKey);
    client.setServer(mqtt_server, 8883); // AWS IoT Core MQTT broker port is 8883 

    connectMqtt();

    if (!client.connected()) {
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

void initialize() {
    //need to mention in form/db

    
    Serial.begin(115200);
    delay(1000);
    Serial.println("partion: 3mb");

    for(int i=0; i<pinLength; i++){
        pinMode(pins[i], OUTPUT);
    }

    connectWifi();

    initializeMqtt();

    // if (!SPIFFS.begin(true)) {
    //     Serial.println("Error mounting SPIFFS");
    //   }

}

void updateShadow(JsonObject& state, String updateTopic) {

    // Check if the MQTT client is connected
    if (!client.connected()) {
        connectMqtt();
    }
    
    // Construct shadow update payload
    StaticJsonDocument<256> doc;
    if (strcmp(updateTopic.c_str(), shadowTopic.c_str()) == 0) {
        doc["state"]["reported"] = state;
    } else {
        doc = state;
    }
    
    String payload;
    serializeJson(doc, payload);
    
    // Validate MQTT topic
    if (updateTopic.isEmpty()) {
        Serial.println("Invalid MQTT update topic.");
        return;
    }
    
    client.publish(updateTopic.c_str(), payload.c_str());
    Serial.println(payload.c_str());
    Serial.println("Shadow Updated");
    }

void downloadFileFromS3(const char* s3Url, char* destinationPath) {
    HTTPClient http;
    
    // Specify the S3 URL
    http.begin(s3Url);
    
    // Send the GET request
    int httpResponseCode = http.GET();
    
    if (httpResponseCode == HTTP_CODE_OK) {
        // Open a file for writing on the ESP32 file system
        File file = SPIFFS.open(destinationPath, "w");
    
        // Check if the file was opened successfully
        if (!file) {
        Serial.println("Error opening file for writing");
        return;
        }
    
        // Write the response data to the file
        file.write((uint8_t*)http.getString().c_str(), http.getString().length());
    
        // Close the file
        file.close();
    
        Serial.println("File downloaded successfully");
    } else {
        Serial.printf("HTTP request failed with error code: %d", httpResponseCode);
    }
    
    // End the HTTP connection
    http.end();
    }
    
    void updateFirmware(char* firmwarePath) {
    // Check if firmwarePath is valid
    if (Update.begin()) {
        // Open the firmware file
        File firmwareFile = SPIFFS.open(firmwarePath, "r");
    
        // Check if the file was opened successfully
        if (!firmwareFile) {
        Serial.println("Error opening firmware file");
        Update.printError(Serial);
        } else {
        // Perform the firmware update
        if (Update.end(true)) {
            Serial.println("Firmware update successful");
        } else {
            Serial.println("Firmware update failed");
            Update.printError(Serial);
        }
    
        // Close the firmware file
        firmwareFile.close();
        }
    
        // End the firmware update process
        Update.end();
    } else {
        Serial.println("Firmware update could not be initiated");
        Update.printError(Serial);
    }
}

void otaCallback(t_httpUpdate_return ret) {
    Serial.println("OTA CALLBACK START");
    switch (ret) {
        case HTTP_UPDATE_FAILED:
            Serial.print("HTTP update failed, error code: ");
            Serial.println(ESPhttpUpdate.getLastError());
            Serial.println(ESPhttpUpdate.getLastErrorString());
            break;
        case HTTP_UPDATE_NO_UPDATES:
            Serial.println("No updates available");
            break;
        case HTTP_UPDATE_OK:
            Serial.println("OTA update successful");
            // Additional actions for successful update, if any
            ESP.restart();  // Restart the ESP32 to apply the update
            break;
    }
}   

void otaSetup(String s3_url) {
    Serial.println("otaSetup");
    Serial.println("Starting OTA update............");

    //Check if firmwareURL is valid
    if (String(s3_url).startsWith("http")) {
        Serial.println("IF CONDITION IS TRUE");
        // Update firmware
        t_httpUpdate_return ret = ESPhttpUpdate.update(s3_url);
        otaCallback(ret);
    } else {
        Serial.println("Invalid firmware URL");
    }
}

`;
}
exports.utilsMqttFileTemplate = utilsMqttFileTemplate;
function configMqttFileTemplate() {
    return `
#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"
#define SHA256_HASH_SIZE 32

String ssid = "{{{WIFI_SSID}}}";
String password = "{{{WIFI_PASSWORD}}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
std::vector<std::string> subscribeTopics;
const char* ota_hostname = thingId; // Set a unique name for your device
const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";

const String otavalidateTopic = "$aws/things/" + String(thingId) + "/ota/validate";
const String publishTopic = "$aws/things/" + String(thingId) + "/publish";
const String publishbootTopic = "$aws/things/" + String(thingId) + "/publish/boot";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}
exports.configMqttFileTemplate = configMqttFileTemplate;
function mainWebSocketFileTemplate() {
    return `
#include "utils.h"
#include <EEPROM.h>
#include <Hash.h>
#include <sha256.h>

#define EEPROM_LOCK 0

{{{ OTA_REQUEST_FUNCTION }}}

{{{ OTA_INITIALIZE_FUNCTION }}}

{{{ SYNC_FUNCTION }}}

{{{ BOOT_FUNCTION }}}

void publish(JsonObject& state) {
    StaticJsonDocument<256> doc; 
    doc = state;
    JsonObject docObject = doc.as<JsonObject>();
    updateShadow(docObject, publishTopic);
}

{{{ LOCK_FUNCTION }}}

{{{ TOPIC_FUNCTIONS }}}

{{{ WRITE_FUNCTIONS }}}

{{{ READ_FUNCTIONS }}}

{{{ PIN_FUNCTION }}}

String readState() {
    StaticJsonDocument<1024> stateDoc;
    int* pins;
    JsonArray pinJsonArray;

    {{{ DEVICE_STATE }}}
    
    {{{ COMPONENT_STATE }}}

    String readStateString;
    serializeJson(stateDoc, readStateString);
    return readStateString;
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

        shadowDoc["payload"]["sync"] = nullptr;
        shadowDoc["payload"]["ota"] = nullptr;
        shadowDoc["payload"]["boot"] = nullptr;

        if(topic == topicDoc["sync"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["payload"]["sync"] = sync(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            String otaRequestString = otaRequest(docObject);
            StaticJsonDocument<256> otaRequestDoc;
            deserializeJson(otaRequestDoc, otaRequestString);
            shadowDoc["payload"] = otaRequestDoc;
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, otavalidateTopic);
        }
        
        else if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["payload"]["otaInitialize"] = otaInitialize(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["lock"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("lock") && doc["payload"]["lock"].is<bool>()) {
            shadowDoc["payload"]["lock"] = lock(doc["payload"]["lock"].as<bool>());
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else {
            bool lock = EEPROM.read(EEPROM_LOCK);
            shadowDoc["payload"]["lock"] = lock;
            if (!lock) {
                if (doc.containsKey("payload")) {
                    {{{ TOPICS }}}
                }
                String readStateString = readState();
                StaticJsonDocument<256> readStateDoc;
                deserializeJson(readStateDoc, readStateString);
                shadowDoc["payload"] = readStateDoc;
                JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
                updateShadow(shadowDocObject, shadowTopic);
            }
            else {
                doc["payload"]["lock"] = lock;
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, shadowTopic);
            }
        }
    }
    else {
        Serial.println("Topic doesnot Subscribed");
    }
}

// Setup function
void setup() {
    initialize();   // Initialize the device

    publishBoot();
}

void onMessageCallback(websockets::WebsocketsMessage message) {
    Serial.print("Got Message: ");
    Serial.println(message.data());

    String data;
    // Check if the received payload is binary
    if (message.isBinary()) {
        // Convert binary payload to string
        data = convertBinaryToString(message);
        Serial.print("Received binary data as string: ");
        Serial.println(data);
    } else {
        data = message.data();
    }

    StaticJsonDocument<256> dataDoc;
    deserializeJson(dataDoc, data);
    
    const char* topicConst = dataDoc["topic"].as<const char*>();
    // Make a copy of the topic string
    char* topic = strdup(topicConst);
    String payloadString;
    serializeJson(dataDoc["payload"], payloadString);

    // Convert String to byte*
    byte* payloadByte = convertStringToByteArray(payloadString);
    size_t payloadSize = sizeof(payloadByte) / sizeof(payloadByte[0]);
    messageHandler(topic, payloadByte, payloadSize);
    free(payloadByte);

}

void onEventsCallback(websockets::WebsocketsEvent event, String data) {
    if (event == websockets::WebsocketsEvent::ConnectionOpened) {
        Serial.println("WebSocket Connected");
    } else if (event == websockets::WebsocketsEvent::ConnectionClosed) {
        Serial.println("WebSocket Disconnected");
    }
}

// Loop function
void loop() {
    client.poll();

    // Check if the WebSocket connection is still active
    if (!client.available()) {
        Serial.println("WebSocket Disconnected");
    }
    delay(1000);    // Delay to avoid excessive processing
}`;
}
exports.mainWebSocketFileTemplate = mainWebSocketFileTemplate;
function utilsWebSocketFileTemplate() {
    return `
    #include <WiFiClientSecure.h>
    #include <PubSubClient.h>
    #include <ArduinoJson.h>
    #include <ArduinoOTA.h>
    #include <pgmspace.h>
    #include <vector>
    #include <HTTPClient.h>
    #include <ESP32httpUpdate.h>
    #include <Update.h>
    #include "WiFi.h"
    #include "HardwareSerial.h"
    #include "config.h"
    #include <ArduinoWebsockets.h>
    
    websockets::WebsocketsClient client;
    
    void connectToWiFi() {
        Serial.print("Connecting to WiFi");
        WiFi.begin(ssid, password);
        while (WiFi.status() != WL_CONNECTED) {
            delay(1000);
            Serial.print(".");
        }
        Serial.println("Connected to WiFi");
    }
    
    void connectToWebSocket() {
        Serial.print("Connecting to WebSocket");
        
        client.connect(server, port, "/");
        
        Serial.println("Connected to WebSocket");
    }
    
    void initialize() {
        Serial.begin(115200);
        connectToWiFi();
        connectToWebSocket();
    }
    
    // Define WebSocket event handlers
    
    String convertBinaryToString(websockets::WebsocketsMessage binaryMessage) {
        // Convert binary data to a string
        String result;
        for (size_t i = 0; i < binaryMessage.length(); i++) {
            result += (char)binaryMessage.data()[i];
        }
        return result;
    }
    
    byte* convertStringToByteArray(const String& str) {
        // Allocate memory for the byte array (plus one for null terminator)
        byte* byteArray = (byte*)malloc((str.length() + 1) * sizeof(byte));
        
        // Copy the string to the byte array
        str.getBytes(byteArray, str.length() + 1);
    
        return byteArray;
    }
    

void updateShadow(JsonObject& state, String updateTopic) {
    Serial.println("Shadow Updated");
    StaticJsonDocument<256> shadowDoc;
    shadowDoc["actionId"] = "";
    shadowDoc["topic"] = updateTopic;
    shadowDoc["payload"] = state;
    String data;
    serializeJson(shadowDoc, data);
    Serial.print("Sending data to server: ");
    Serial.println(data);
    // Use the send() method to send data to the server
    client.send(data.c_str());
}

void downloadFileFromS3(const char* s3Url, char* destinationPath) {
    HTTPClient http;

    // Specify the S3 URL
    http.begin(s3Url);

    // Send the GET request
    int httpResponseCode = http.GET();

    if (httpResponseCode == HTTP_CODE_OK) {
        // Open a file for writing on the ESP32 file system
        File file = SPIFFS.open(destinationPath, "w");
    
        // Check if the file was opened successfully
        if (!file) {
            Serial.println("Error opening file for writing");
            return;
        }
    
        // Write the response data to the file
        file.write((uint8_t*)http.getString().c_str(), http.getString().length());
    
        // Close the file
        file.close();
    
        Serial.println("File downloaded successfully");
    } else {
        Serial.printf("HTTP request failed with error code: %d", httpResponseCode);
    }

    // End the HTTP connection
    http.end();
}

void updateFirmware(char* firmwarePath) {
    // Check if firmwarePath is valid
    if (Update.begin()) {
        // Open the firmware file
        File firmwareFile = SPIFFS.open(firmwarePath, "r");
    
        // Check if the file was opened successfully
        if (!firmwareFile) {
            Serial.println("Error opening firmware file");
            Update.printError(Serial);
        } else {
            // Perform the firmware update
            if (Update.end(true)) {
                Serial.println("Firmware update successful");
            } else {
                Serial.println("Firmware update failed");
                Update.printError(Serial);
            }
    
            // Close the firmware file
            firmwareFile.close();
        }
    
        // End the firmware update process
        Update.end();
    } else {
        Serial.println("Firmware update could not be initiated");
        Update.printError(Serial);
    }
}

void otaCallback(t_httpUpdate_return ret) {
    Serial.println("OTA CALLBACK START");
    switch (ret) {
        case HTTP_UPDATE_FAILED:
            Serial.printf("HTTP update failed, error code: %d", ESPhttpUpdate.getLastError());
            break;
        case HTTP_UPDATE_NO_UPDATES:
            Serial.println("No updates available");
            break;
        case HTTP_UPDATE_OK:
            Serial.println("OTA update successful");
            // Additional actions for successful update, if any
            ESP.restart();  // Restart the ESP32 to apply the update
            break;
    }
}   

void otaSetup(String s3_url) {
    Serial.println("otaSetup");
    Serial.println("Starting OTA update...");

    //Check if firmwareURL is valid
    if (String(s3_url).startsWith("http")) {
        Serial.println("IF CONDITION IS TRUE");
        // Update firmware
        t_httpUpdate_return ret = ESPhttpUpdate.update(s3_url);
        otaCallback(ret);
    } else {
        Serial.println("Invalid firmware URL");
    }
}
`;
}
exports.utilsWebSocketFileTemplate = utilsWebSocketFileTemplate;
function configWebSocketFileTemplate() {
    return `
#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"
#define SHA256_HASH_SIZE 32

char* ssid = "{{WIFI_SSID}}";
char* password = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
std::vector<std::string> subscribeTopics;
const char* ota_hostname = thingId; // Set a unique name for your device
char* secureKey;
// Define WebSocket server details
const char* server = "your_websocket_server";
const int port = 8080; // Change the port as per your WebSocket server configuration

const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";
const String otavalidateTopic = "websocket/device/{{THING_ID}}/ota/validate";
const String publishTopic = "websocket/device/{{THING_ID}}/publish";
const String publishbootTopic = "websocket/device/{{THING_ID}}/publish/boot";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}
exports.configWebSocketFileTemplate = configWebSocketFileTemplate;
function mainHttpFileTemplate() {
    return `
#include "utils.h"
#include <EEPROM.h>
#include <Hash.h>
#include <sha256.h>

#define EEPROM_LOCK 0

{{{ OTA_REQUEST_FUNCTION }}}

{{{ OTA_INITIALIZE_FUNCTION }}}

{{{ SYNC_FUNCTION }}}

{{{ BOOT_FUNCTION }}}

void publish(JsonObject& state) {
    StaticJsonDocument<256> doc; 
    doc = state;
    JsonObject docObject = doc.as<JsonObject>();
    updateShadow(docObject, publishTopic);
}

{{{ LOCK_FUNCTION }}}

{{{ TOPIC_FUNCTIONS }}}

{{{ WRITE_FUNCTIONS }}}

{{{ READ_FUNCTIONS }}}

{{{ PIN_FUNCTION }}}

String readState() {
    StaticJsonDocument<1024> stateDoc;
    int* pins;
    JsonArray pinJsonArray;

    {{{ DEVICE_STATE }}}
    
    {{{ COMPONENT_STATE }}}

    String readStateString;
    serializeJson(stateDoc, readStateString);
    return readStateString;
}

void messageHandler(String payload) {
    StaticJsonDocument<256> paylodDoc;
    deserializeJson(paylodDoc, payload);
    const char* topic = paylodDoc["topic"].as<const char*>();
    Serial.println("incoming: ");
    Serial.println(topic);

    StaticJsonDocument<256> doc;
    doc["payload"] = paylodDoc["payload"];
    
    StaticJsonDocument<256> shadowDoc;
    shadowDoc = doc;

    StaticJsonDocument<1024> topicDoc;
    deserializeJson(topicDoc, topicsString);

    shadowDoc["payload"]["sync"] = nullptr;
    shadowDoc["payload"]["ota"] = nullptr;
    shadowDoc["payload"]["boot"] = nullptr;

    if(topic == topicDoc["sync"]) {
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["sync"] = sync(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        updateShadow(shadowDocObject, shadowTopic);
    }

    else if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
        JsonObject docObject = doc.as<JsonObject>();
        String otaRequestString = otaRequest(docObject);
        StaticJsonDocument<256> otaRequestDoc;
        deserializeJson(otaRequestDoc, otaRequestString);
        shadowDoc["payload"] = otaRequestDoc;
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        updateShadow(shadowDocObject, otavalidateTopic);
    }
    
    else if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["otaInitialize"] = otaInitialize(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        updateShadow(shadowDocObject, shadowTopic);
    }

    else if(strcmp(topic, topicDoc["lock"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("lock") && doc["payload"]["lock"].is<bool>()) {
        shadowDoc["payload"]["lock"] = lock(doc["payload"]["lock"].as<bool>());
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        updateShadow(shadowDocObject, shadowTopic);
    }

    else {
        bool lock = EEPROM.read(EEPROM_LOCK);
        shadowDoc["payload"]["lock"] = lock;
        if (!lock) {
            if (doc.containsKey("payload")) {
                {{{ TOPICS }}}
            }
            String readStateString = readState();
            StaticJsonDocument<256> readStateDoc;
            deserializeJson(readStateDoc, readStateString);
            shadowDoc["payload"] = readStateDoc;
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }
        else {
            doc["payload"]["lock"] = lock;
            JsonObject docObject = doc.as<JsonObject>();
            updateShadow(docObject, shadowTopic);
        }
    }
}

// Setup function
void setup() {
    initialize();   // Initialize the device

    publishBoot();
}


// Loop function
void loop() {
    if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;

    http.begin(serverUrl);

    int httpCode = http.GET();
    if (httpCode > 0) {
        Serial.printf("[HTTP] GET... code: %d", httpCode);
        if (httpCode == HTTP_CODE_OK || httpCode == HTTP_CODE_MOVED_PERMANENTLY) {
        String payload = http.getString();
        Serial.println(payload);
        messageHandler(payload);
        }
    } else {
        Serial.printf("[HTTP] GET... failed, error: %s", http.errorToString(httpCode).c_str());
    }
    http.end();
    }
    delay(1000);  // Delay to avoid excessive processing
}`;
}
exports.mainHttpFileTemplate = mainHttpFileTemplate;
function utilsHttpFileTemplate() {
    return `
    
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <ArduinoOTA.h>
#include <pgmspace.h>
#include <vector>
#include <HTTPClient.h>
#include <ESP32httpUpdate.h>
#include <Update.h>
#include "WiFi.h"
#include "HardwareSerial.h"
#include "config.h"
#include <ArduinoWebsockets.h>

WiFiClientSecure net;
t_httpUpdate_return updateResult = HTTP_UPDATE_FAILED;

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
    int wifiConnectAttempts = 0;
    while (WiFi.status() != WL_CONNECTED && wifiConnectAttempts < 20) {
        delay(500);
        Serial.print(".");
        wifiConnectAttempts++;
    }
    if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Failed to connect to Wi-Fi. Check credentials and try again.");
    return;
    }
    Serial.println("Connected to Wi-Fi");
}

void updateShadow(JsonObject& state, String updateTopic) {

    // Check if the MQTT client is connected
    // if (!client.connected()) {
    //   Serial.println("MQTT client not connected. Cannot update shadow.");
    //   return;
    // }
  
    // Construct shadow update payload
    StaticJsonDocument<256> doc;
    if (strcmp(updateTopic.c_str(), shadowTopic.c_str()) == 0) {
      doc["state"]["reported"] = state;
    } else {
      doc = state;
    }
  
    String payload;
    serializeJson(doc, payload);
  
    // Validate MQTT topic
    if (updateTopic.isEmpty()) {
      Serial.println("Invalid MQTT update topic.");
      return;
    }
  
    // client.publish(updateTopic.c_str(), payload.c_str());
    Serial.println(payload.c_str());
    Serial.println("Shadow Updated");
  }

void downloadFileFromS3(const char* s3Url, char* destinationPath) {
    HTTPClient http;
  
    // Specify the S3 URL
    http.begin(s3Url);
  
    // Send the GET request
    int httpResponseCode = http.GET();
  
    if (httpResponseCode == HTTP_CODE_OK) {
      // Open a file for writing on the ESP32 file system
      File file = SPIFFS.open(destinationPath, "w");
  
      // Check if the file was opened successfully
      if (!file) {
        Serial.println("Error opening file for writing");
        return;
      }
  
      // Write the response data to the file
      file.write((uint8_t*)http.getString().c_str(), http.getString().length());
  
      // Close the file
      file.close();
  
      Serial.println("File downloaded successfully");
    } else {
      Serial.printf("HTTP request failed with error code: %d", httpResponseCode);
    }
  
    // End the HTTP connection
    http.end();
  }
  
  void updateFirmware(char* firmwarePath) {
    // Check if firmwarePath is valid
    if (Update.begin()) {
      // Open the firmware file
      File firmwareFile = SPIFFS.open(firmwarePath, "r");
  
      // Check if the file was opened successfully
      if (!firmwareFile) {
        Serial.println("Error opening firmware file");
        Update.printError(Serial);
      } else {
        // Perform the firmware update
        if (Update.end(true)) {
          Serial.println("Firmware update successful");
        } else {
          Serial.println("Firmware update failed");
          Update.printError(Serial);
        }
  
        // Close the firmware file
        firmwareFile.close();
      }
  
      // End the firmware update process
      Update.end();
    } else {
      Serial.println("Firmware update could not be initiated");
      Update.printError(Serial);
    }
  }

void otaCallback(t_httpUpdate_return ret) {
    Serial.println("OTA CALLBACK START");
    switch (ret) {
        case HTTP_UPDATE_FAILED:
            Serial.printf("HTTP update failed, error code: %d", ESPhttpUpdate.getLastError());
            break;
        case HTTP_UPDATE_NO_UPDATES:
            Serial.println("No updates available");
            break;
        case HTTP_UPDATE_OK:
            Serial.println("OTA update successful");
            // Additional actions for successful update, if any
            ESP.restart();  // Restart the ESP32 to apply the update
            break;
    }
}   

void otaSetup(String s3_url) {
    Serial.println("otaSetup");
    Serial.println("Starting OTA update...");

    //Check if firmwareURL is valid
    if (String(s3_url).startsWith("http")) {
        Serial.println("IF CONDITION IS TRUE");
        // Update firmware
        t_httpUpdate_return ret = ESPhttpUpdate.update(s3_url);
        otaCallback(ret);
    } else {
        Serial.println("Invalid firmware URL");
    }
}

`;
}
exports.utilsHttpFileTemplate = utilsHttpFileTemplate;
function configHttpFileTemplate() {
    return `
#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"
#define SHA256_HASH_SIZE 32

char* ssid = "{{WIFI_SSID}}";
char* password = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
std::vector<std::string> subscribeTopics;
const char* ota_hostname = thingId; // Set a unique name for your device
char* secureKey;
char* serverUrl = "{{SERVER_URL}}"

const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";
const String otavalidateTopic = "websocket/device/{{THING_ID}}/ota/validate";
const String publishTopic = "websocket/device/{{THING_ID}}/publish";
const String publishbootTopic = "websocket/device/{{THING_ID}}/publish/boot";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}
exports.configHttpFileTemplate = configHttpFileTemplate;
function mainZigbeeGatewayFileTemplate() {
    return `
#include <WiFi.h>
#include <XBee.h>

// Zigbee coordinator's address
XBeeAddress64 coordinatorAddress = XBeeAddress64(0x0013A200, 0x12345678);  // Replace with your coordinator's address

// Wi-Fi settings
const char* ssid = "{{WIFI_SSID}}";
const char* password = "{{WIFI_PASSWORD}}";
const char* serverIP = "{{SERVER_IP}}";
const int serverPort = {{SERVER_PORT}};  // Replace with your server's port

WiFiClient client;
XBee xbee = XBee();
XBeeResponse response;
ZBRxResponse rx;

void setup() {
Serial.begin(115200);

// Connect to Wi-Fi
Serial.println();
Serial.println();
Serial.print("Connecting to ");
Serial.println(ssid);
WiFi.begin(ssid, password);

while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
}

Serial.println("");
Serial.println("WiFi connected");
Serial.println("IP address: ");
Serial.println(WiFi.localIP());
}

void loop() {
if (client.connected()) {
    while (client.available()) {
    // Read data from the server and send it to the Zigbee coordinator
    rx = ZBRxResponse();
    client.read(rx.getFrameData(), rx.getPacketLength());
    ZBTxRequest zbTx = ZBTxRequest(coordinatorAddress, rx.getFrameData(), rx.getPacketLength());
    xbee.send(zbTx);
    }
} else {
    if (client.connect(serverIP, serverPort)) {
    Serial.println("Connected to server");
    } else {
    Serial.println("Connection failed");
    delay(5000);
    return;
    }
}

xbee.readPacket();
if (xbee.getResponse().isAvailable()) {
    if (xbee.getResponse().getApiId() == ZB_RX_RESPONSE) {
    xbee.getResponse().getZBRxResponse(rx);

    // Forward received data from Zigbee coordinator to the server
    if (rx.getOption() == ZB_PACKET_ACKNOWLEDGED) {
        client.write(rx.getData(), rx.getDataLength());
    }
    }
}
}`;
}
exports.mainZigbeeGatewayFileTemplate = mainZigbeeGatewayFileTemplate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlsZVRlbXBsYXRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL21xdHQvY3RybC1pb3QtZmlsZVRlbXBsYXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLFNBQWdCLG9CQUFvQjtJQUNuQyxPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7RUFzSk4sQ0FBQztBQUNILENBQUM7QUF4SkQsb0RBd0pDO0FBRUQsU0FBZ0IscUJBQXFCO0lBQ3BDLE9BQU87Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Q0FpVlAsQ0FBQztBQUNGLENBQUM7QUFuVkQsc0RBbVZDO0FBRUQsU0FBZ0Isc0JBQXNCO0lBQ3JDLE9BQU87Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OytFQWdDdUUsQ0FBQztBQUNoRixDQUFDO0FBbENELHdEQWtDQztBQUVELFNBQWdCLHlCQUF5QjtJQUN4QyxPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0VBd0xOLENBQUM7QUFDSCxDQUFDO0FBMUxELDhEQTBMQztBQUVELFNBQWdCLDBCQUEwQjtJQUN6QyxPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztDQTZLUCxDQUFDO0FBQ0YsQ0FBQztBQS9LRCxnRUErS0M7QUFFRCxTQUFnQiwyQkFBMkI7SUFDMUMsT0FBTzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OytFQW9DdUUsQ0FBQztBQUNoRixDQUFDO0FBdENELGtFQXNDQztBQUVELFNBQWdCLG9CQUFvQjtJQUNuQyxPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0VBb0pOLENBQUM7QUFDSCxDQUFDO0FBdEpELG9EQXNKQztBQUVELFNBQWdCLHFCQUFxQjtJQUNwQyxPQUFPOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztDQTZLUCxDQUFDO0FBQ0YsQ0FBQztBQS9LRCxzREErS0M7QUFFRCxTQUFnQixzQkFBc0I7SUFDckMsT0FBTzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsrRUFrQ3VFLENBQUM7QUFDaEYsQ0FBQztBQXBDRCx3REFvQ0M7QUFFRCxTQUFnQiw2QkFBNkI7SUFDekMsT0FBTzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0VBcUVULENBQUE7QUFDRixDQUFDO0FBdkVELHNFQXVFQyJ9