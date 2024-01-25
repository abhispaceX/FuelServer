export function mainMqttFileTemplate() {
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

String publish() {
    StaticJsonDocument<256> doc; 
    doc["publishboot"] = true;
    String publishbootString;
    serializeJson(doc, publishbootString);
    return publishbootString;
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

    StaticJsonDocument<1024> devicePinDoc;   // Document for storing pin configurations
    deserializeJson(devicePinDoc, devicePinString);

    {{{ DEVICE_STATE }}}

    StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString); // Deserialize pin configuration JSON
    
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

        shadowDoc["execution"]["sync"] = nullptr;
        shadowDoc["execution"]["ota"] = nullptr;
        shadowDoc["execution"]["boot"] = nullptr;

        if(topic == topicDoc["sync"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["sync"] = sync(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            String otaRequestString = otaRequest(docObject);
            StaticJsonDocument<256> otaRequestDoc;
            deserializeJson(otaRequestDoc, otaRequestString);
            shadowDoc["execution"] = otaRequestDoc;
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, otaValidateTopic);
        }
        
        else if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["otaInitialize"] = otaInitialize(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["publishboot"].as<const char*>()) == 0) {
            String publishBootString;
            publishBootString = publishboot();
            deserializeJson(shadowDoc,publishBootString);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, publishBootTopic);
        }

        else if(strcmp(topic, topicDoc["publish"].as<const char*>()) == 0) {
            String publishString;
            publishString = publish();
            deserializeJson(shadowDoc,publishString);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, publishTopic);
        }

        else if(strcmp(topic, topicDoc["lock"].as<const char*>()) == 0 && doc.containsKey("execution") && doc["execution"].containsKey("lock") && doc["execution"]["lock"].is<bool>()) {
            shadowDoc["execution"]["lock"] = lock(doc["execution"]["lock"].as<bool>());
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else {
            bool lock = EEPROM.read(EEPROM_LOCK);
            shadowDoc["execution"]["lock"] = lock;
            if (!lock) {
                if (doc.containsKey("execution")) {
                    {{{ TOPICS }}}
                }
                String readStateString = readState();
                StaticJsonDocument<256> readStateDoc;
                deserializeJson(readStateDoc, readStateString);
                shadowDoc["execution"] = readStateDoc;
                JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
                updateShadow(shadowDocObject, shadowTopic);
            }
            else {
                doc["execution"]["lock"] = lock;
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

    StaticJsonDocument<256> shadowDoc;
    StaticJsonDocument<256> publishbootDoc;
    String publishbootString = publishboot();
    deserializeJson(publishbootDoc, publishbootString);
    shadowDoc["execution"] = publishbootDoc;
    JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
    updateShadow(shadowDocObject, publishBootTopic);

    client.setCallback(messageHandler); // Set the callback function for incoming MQTT messages
}

// Loop function
void loop() {
    client.loop();  // Continuously check for incoming MQTT messages
    delay(1000);    // Delay to avoid excessive processing
}`;
}

export function utilsMqttFileTemplate() {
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

WiFiClientSecure net;
PubSubClient client(net);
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
    net.setCACert(rootCACertificate);
    net.setCertificate(clientCertificate);
    net.setPrivateKey(clientPrivateKey);
    client.setServer(mqtt_server, 8883); // AWS IoT Core MQTT broker port is 8883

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
        return;
    } 

    StaticJsonDocument<1024> topicDoc;
    deserializeJson(topicDoc, topicsString);

    for (JsonPair keyValue : topicDoc.as<JsonObject>()) {
        client.subscribe(keyValue.value().as<String>().c_str());
        subscribeTopics.push_back(keyValue.value().as<String>().c_str());
    }

    Serial.println("AWS IoT Connected!");

    // if (!SPIFFS.begin(true)) {
    //     Serial.println("Error mounting SPIFFS");
    //   }

}

void updateShadow(JsonObject& state, String updateTopic) {

    // Check if the MQTT client is connected
    if (!client.connected()) {
        Serial.println("MQTT client not connected. Cannot update shadow.");
        return;
    }

    // Construct shadow update payload
    StaticJsonDocument<256> doc;
    doc["state"]["reported"] = state;
    doc["shadowMismatchCount"] = nullptr;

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

export function configMqttFileTemplate() {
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
const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";
{{{TOPICS_PUBLISH}}}

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}

export function mainWebSocketFileTemplate() {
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

String publish() {
    StaticJsonDocument<256> doc; 
    doc["publishboot"] = true;
    String publishbootString;
    serializeJson(doc, publishbootString);
    return publishbootString;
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

    StaticJsonDocument<1024> devicePinDoc;   // Document for storing pin configurations
    deserializeJson(devicePinDoc, devicePinString);

    {{{ DEVICE_STATE }}}

    StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString); // Deserialize pin configuration JSON
    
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

        shadowDoc["execution"]["sync"] = nullptr;
        shadowDoc["execution"]["ota"] = nullptr;
        shadowDoc["execution"]["boot"] = nullptr;

        if(topic == topicDoc["sync"]) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["sync"] = sync(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            String otaRequestString = otaRequest(docObject);
            StaticJsonDocument<256> otaRequestDoc;
            deserializeJson(otaRequestDoc, otaRequestString);
            shadowDoc["execution"] = otaRequestDoc;
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, otaValidateTopic);
        }
        
        else if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
            JsonObject docObject = doc.as<JsonObject>();
            shadowDoc["execution"]["otaInitialize"] = otaInitialize(docObject);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else if(strcmp(topic, topicDoc["publishboot"].as<const char*>()) == 0) {
            String publishBootString;
            publishBootString = publishboot();
            deserializeJson(shadowDoc,publishBootString);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, publishBootTopic);
        }

        else if(strcmp(topic, topicDoc["publish"].as<const char*>()) == 0) {
            String publishString;
            publishString = publish();
            deserializeJson(shadowDoc,publishString);
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, publishTopic);
        }

        else if(strcmp(topic, topicDoc["lock"].as<const char*>()) == 0 && doc.containsKey("execution") && doc["execution"].containsKey("lock") && doc["execution"]["lock"].is<bool>()) {
            shadowDoc["execution"]["lock"] = lock(doc["execution"]["lock"].as<bool>());
            JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
            updateShadow(shadowDocObject, shadowTopic);
        }

        else {
            bool lock = EEPROM.read(EEPROM_LOCK);
            shadowDoc["execution"]["lock"] = lock;
            if (!lock) {
                if (doc.containsKey("execution")) {
                    {{{ TOPICS }}}
                }
                String readStateString = readState();
                StaticJsonDocument<256> readStateDoc;
                deserializeJson(readStateDoc, readStateString);
                shadowDoc["execution"] = readStateDoc;
                JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
                updateShadow(shadowDocObject, shadowTopic);
            }
            else {
                doc["execution"]["lock"] = lock;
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

    StaticJsonDocument<256> shadowDoc;
    StaticJsonDocument<256> publishbootDoc;
    String publishbootString = publishboot();
    deserializeJson(publishbootDoc, publishbootString);
    shadowDoc["execution"] = publishbootDoc;
    JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
    updateShadow(shadowDocObject, publishBootTopic);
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

export function utilsWebSocketFileTemplate() {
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
        Serial.println("\nConnected to WiFi");
    }
    
    void connectToWebSocket() {
        Serial.print("Connecting to WebSocket");
        
        client.connect(server, port, "/");
        
        Serial.println("\nConnected to WebSocket");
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
    shadowDoc["execution"] = state;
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

export function configWebSocketFileTemplate() {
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

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}
