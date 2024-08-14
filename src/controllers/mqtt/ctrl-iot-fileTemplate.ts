export function mainMqttFileTemplate() {
	return `
#include "utils.h"
#include <Hash.h>
#include <sha256.h>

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
        bool preDefinedTopic = false;

        {{{ SYNC_CONDITION }}}

        {{{ OTA_REQUEST_CONDITION }}}
        
        {{{ OTA_INITIALIZE_CONDITION }}}

        {{{ LOCK_CONDITION }}}

        {{{ BLUETOOTH_CONDITION }}}

        if(preDefinedTopic==false) {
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
    }
    else {
        Serial.println("Topic doesnot Subscribed");
    }
}

// Setup function
void setup() {
    initialize();   // Initialize the device

    {{{ BOOT_FUNCTION_CALL }}}

    client.setCallback(messageHandler); // Set the callback function for incoming MQTT messages
    client.setBufferSize(4096);
}

// Loop function
void loop() {
    client.loop();  // Continuously check for incoming MQTT messages
    
    {{{ BLE_LOOP }}}

    delay(1000);    // Delay to avoid excessive processing
}`;
}

export function utilsMqttFileTemplate() {
	return `
#include <Arduino.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <pgmspace.h>
#include <vector>
#include <HTTPClient.h>
#include <ESP32httpUpdate.h>
#include <Update.h>
#include <Preferences.h>
#include <esp_system.h>
#include "WiFi.h"
#include "HardwareSerial.h"
#include "config.h"

WiFiClientSecure net;
PubSubClient client(net);
std::vector<std::string> subscribeTopics;
Preferences preferences;

{{{ BLE_DECLARATION }}}

bool setupWiFi() {
  preferences.begin("wifi", true);
  String ssid = preferences.getString("ssid", defaultSsid);
  String password = preferences.getString("password", defaultPassword);
  preferences.end();

  Serial.print("SSID: ");
  Serial.println(ssid);
  Serial.print("PASSWORD: ");
  Serial.println(password);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  Serial.println("Connecting to Wi-Fi");

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println();
    Serial.println("Failed to connect to Wi-Fi.");
    {{{ BLE_WIFI }}}
    return false;
  } else {
    Serial.println("Connected to Wi-Fi");
    return true;
  }
}

void storeWiFiCredentials(String ssid, String password) {
  preferences.begin("wifi", false);
  preferences.putString("ssid", ssid);
  preferences.putString("password", password);
  preferences.end();
  Serial.println("WiFi credentials stored");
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


{{{ BLUETOOTH_FUNCTIONS }}}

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

    for(int i=0; i<pinLength; i++){
        pinMode(pins[i], OUTPUT);
    }

    setupWiFi();

    initializeMqtt();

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

    {{{ OTA_FUNCTIONS }}}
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

String defaultSsid = "{{{WIFI_SSID}}}";
String defaultPassword = "{{{WIFI_PASSWORD}}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
const char* ota_hostname = thingId; // Set a unique name for your device
const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";

const String otavalidateTopic = "$aws/things/" + String(thingId) + "/ota/validate";
const String publishTopic = "$aws/things/" + String(thingId) + "/publish";
const String publishbootTopic = "$aws/things/" + String(thingId) + "/publish/boot";

String accessToken = "{{{ ACCESS_TOKEN }}}";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}

export function mainWebSocketFileTemplate() {
	return `
#include "utils.h"
#include <Hash.h>
#include <sha256.h>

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
        bool preDefinedTopic = false;

        {{{ SYNC_CONDITION }}}

        {{{ OTA_REQUEST_CONDITION }}}
        
        {{{ OTA_INITIALIZE_CONDITION }}}

        {{{ LOCK_CONDITION }}}

        {{{ BLUETOOTH_CONDITION }}}

        if(preDefinedTopic==false) {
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
    
    {{{ BLE_LOOP }}}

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
    #include <Preferences.h>
    #include <esp_system.h>
    #include "WiFi.h"
    #include "HardwareSerial.h"
    #include "config.h"
    #include <ArduinoWebsockets.h>
    
    websockets::WebsocketsClient client;
    std::vector<std::string> subscribeTopics;
    Preferences preferences;

    {{{ BLE_DECLARATION }}}
    
    bool setupWiFi() {
    preferences.begin("wifi", true);
    String ssid = preferences.getString("ssid", defaultSsid);
    String password = preferences.getString("password", defaultPassword);
    preferences.end();

    Serial.print("SSID: ");
    Serial.println(ssid);
    Serial.print("PASSWORD: ");
    Serial.println(password);

    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid, password);

    Serial.println("Connecting to Wi-Fi");

    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 20) {
        delay(500);
        Serial.print(".");
        attempts++;
    }

    if (WiFi.status() != WL_CONNECTED) {
        Serial.println();
        Serial.println("Failed to connect to Wi-Fi.");
        {{{ BLE_WIFI }}}
        return false;
    } else {
        Serial.println("Connected to Wi-Fi");
        return true;
    }
    }

    void storeWiFiCredentials(String ssid, String password) {
    preferences.begin("wifi", false);
    preferences.putString("ssid", ssid);
    preferences.putString("password", password);
    preferences.end();
    Serial.println("WiFi credentials stored");
    }
    
    void connectToWebSocket() {
        Serial.print("Connecting to WebSocket");
        
        client.connect(server, port, "/");
        
        Serial.println("Connected to WebSocket");
    }

    {{{ BLUETOOTH_FUNCTIONS }}}
    
    void initialize() {
        Serial.begin(115200);
        setupWiFi();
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

{{{ OTA_FUNCTIONS }}}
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

String defaultSsid = "{{WIFI_SSID}}";
String defaultPassword = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
const char* ota_hostname = thingId; // Set a unique name for your device
char* secureKey;
// Define WebSocket server details
const char* server = "your_websocket_server";
const int port = 8080; // Change the port as per your WebSocket server configuration

const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";
const String otavalidateTopic = "websocket/device/{{THING_ID}}/ota/validate";
const String publishTopic = "websocket/device/{{THING_ID}}/publish";
const String publishbootTopic = "websocket/device/{{THING_ID}}/publish/boot";

String accessToken = "{{{ ACCESS_TOKEN }}}";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}

export function mainHttpFileTemplate() {
	return `
#include "utils.h"
#include <Hash.h>
#include <sha256.h>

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
    bool preDefinedTopic = false;

    {{{ SYNC_CONDITION }}}

    {{{ OTA_REQUEST_CONDITION }}}
    
    {{{ OTA_INITIALIZE_CONDITION }}}

    {{{ LOCK_CONDITION }}}

    {{{ BLUETOOTH_CONDITION }}}

    if(preDefinedTopic==false) {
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

    {{{ BLE_LOOP }}}
    
    delay(1000);  // Delay to avoid excessive processing
}`;
}

export function utilsHttpFileTemplate() {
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
#include <Preferences.h>
#include <esp_system.h>
#include "WiFi.h"
#include "HardwareSerial.h"
#include "config.h"
#include <ArduinoWebsockets.h>

WiFiClientSecure net;
std::vector<std::string> subscribeTopics;
Preferences preferences;

{{{ BLE_DECLARATION }}}

bool setupWiFi() {
  preferences.begin("wifi", true);
  String ssid = preferences.getString("ssid", defaultSsid);
  String password = preferences.getString("password", defaultPassword);
  preferences.end();

  Serial.print("SSID: ");
  Serial.println(ssid);
  Serial.print("PASSWORD: ");
  Serial.println(password);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  Serial.println("Connecting to Wi-Fi");

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println();
    Serial.println("Failed to connect to Wi-Fi.");
    {{{ BLE_WIFI }}}
    return false;
  } else {
    Serial.println("Connected to Wi-Fi");
    return true;
  }
}

void storeWiFiCredentials(String ssid, String password) {
  preferences.begin("wifi", false);
  preferences.putString("ssid", ssid);
  preferences.putString("password", password);
  preferences.end();
  Serial.println("WiFi credentials stored");
}

{{{ BLUETOOTH_FUNCTIONS }}}

void initialize() {
    //need to mention in form/db
    Serial.begin(115200);

    for(int i=0; i<pinLength; i++){
        pinMode(pins[i], OUTPUT);
    }

    
    delay(10);
    setupWiFi();
}

void updateShadow(JsonObject& state, String updateTopic) {
  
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
  
    Serial.println(payload.c_str());
    Serial.println("Shadow Updated");
  }

  {{{ OTA_FUNCTIONS }}}

`;
}

export function configHttpFileTemplate() {
	return `
#include <pgmspace.h>
#include <ArduinoJson.h>
#include <vector>
#include "HardwareSerial.h"

// Define Wi-Fi and MQTT connection parameters
#define thingId  "{{THING_ID}}"
#define SHA256_HASH_SIZE 32

String defaultSsid = "{{WIFI_SSID}}";
String defaultPassword = "{{WIFI_PASSWORD}}";
const char* mqtt_server = "{{AWS_ENDPOINT}}";
const int componentLength = {{COMPONENT_COUNT}};
const char* components[componentLength] = {{ OPEN_CURLY_BRACE }}{{#each COMPONENT_ARRAY}}"{{this}}"{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String topicsString = "{{{TOPICS_STRING}}}";
const int pinLength = {{PIN_COUNT}};
const int pins[pinLength] = {{ OPEN_CURLY_BRACE }}{{#each PIN_ARRAY}}{{this}}{{#unless @last}},{{/unless}}{{/each}}{{ CLOSE_CURLY_BRACE }};
const String devicePinString = "{{{DEVICE_PIN_STRING}}}";
const String componentPinString = "{{{COMPONENT_PIN_STRING}}}";
const char* ota_hostname = thingId; // Set a unique name for your device
char* secureKey;
char* serverUrl = "{{SERVER_URL}}";

const String shadowTopic = "$aws/things/" + String(thingId) + "/shadow/update";
const String otavalidateTopic = "websocket/device/{{THING_ID}}/ota/validate";
const String publishTopic = "websocket/device/{{THING_ID}}/publish";
const String publishbootTopic = "websocket/device/{{THING_ID}}/publish/boot";

String accessToken = "{{{ ACCESS_TOKEN }}}";

// Root CA, Client Certificate, and Client Private Key
const char* rootCACertificate = {{raw REOF}}{{raw THING_ROOT_CA_CERT}}{{raw EOF}};
const char* clientCertificate = {{raw RKEY}}{{raw THING_CERTIFICATE_PEM}}{{raw KEY}};
const char* clientPrivateKey = {{raw RKEY}}{{raw THING_PRIVATE_KEY}}{{raw KEY}};
const char* clientPublicKey = {{raw RKEY}}{{raw THING_PUBLIC_KEY}}{{raw KEY}};`;
}

export function mainZigbeeGatewayFileTemplate() {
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
