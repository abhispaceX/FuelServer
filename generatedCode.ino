#include <WiFiClientSecure.h>
        #include <PubSubClient.h>
        #include <ArduinoJson.h>
        
        const char* ssid = "123";
        const char* password = "123";
        const char* mqtt_server = "aws-iot-endpoint.amazonaws.com";
        const char* thingGroup = "HelloWorldGroup123";
        const char* thingType = "HelloWorldGroup123";
        const char* thingId = "123ABCF";
        
        // Root CA, Client Certificate, and Client Private Key
        const char* rootCACertificate = "-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----";
        const char* clientCertificate = "-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----";
        const char* clientPrivateKey = "-----BEGIN RSA PRIVATE KEY-----
...
-----END RSA PRIVATE KEY-----";
    
        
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
        }