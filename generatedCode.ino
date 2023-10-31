#include <WiFiClientSecure.h>
        #include <PubSubClient.h>
        #include <ArduinoJson.h>
        
        const char* ssid = "123";
        const char* password = "123";
        const char* mqtt_server = "https://your-api-id.execute-api.us-east-1.amazonaws.com";
        const char* thingGroup = "item-TestItem001-ACS";
        const char* projectGroup = "project-TestProject";
        const char* thingType = "item-type-Test_001-ACS";
        const char* thingId = "653b54612a17c4293cfba8bb";
        
        // Root CA, Client Certificate, and Client Private Key
        const char* rootCACertificate = "-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----";
        const char* clientCertificate = "3a3cdf64e3e6d154bb6f33e0e2b1594f49ba1de0ce2461b0761280aaf9252b3b";
        const char* clientPrivateKey = "-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEAy0ZJZV+sa/wSg47u8S6JPEWNkrQlKK629gPWJPaGzKA2CNG2
gGPLWmQRdrGRcM2Gasou1X7ENblAKx5GM0NNBX7jNxZBhQBR8NxSZpu0wTgFZOvO
YpgLNryEqtpCAepoVimsEM39bRrwqOGlcuqbq8F0unJGWNcW16sa+PBwgTeVpbVz
WzCGCizOzj31FCoXaRIuBtDJPq93MZs/iWUt8g3OlVECYtu+xdfxe2XjdbfAe7j+
p1JnhciLefogLmWygPgJ33MTix0kvcKktAgPkVLHjVGDMWQN8LQJAUXljopSbl67
pOTv349P3OMvJWsXpNpKZUChA4cb248ZI62hrwIDAQABAoIBAQDCvemfBxOmuG38
P7lGsnCjn3bMb22SFiAOfQpxiwUFkQ9zT4ZqZjDxviDE98UArsXyFRTdUH8lgP6q
0GwsvHNTqoZ/xgCrLO1TtZ/z0YRQAB2a3BZzenpzzBPFoyfNsgaXVYEU8GO0XTTm
dpcNCxpsaAAuh0BB6H5ny/MhPyhpgWKVo1G3y87mVpnhd+32Hv0eS2lv52xG9qKX
uL8Wo5tyx6t6LmKXtZwx30+WgMPmsbrGR0iuckoR5Q1zMm2Z+eAqgzEWNXjG9WZw
sPecvlnPM007VIcwAKTrdyinD9dSvs/fthB7twuAg1/NCCB54DWfaEehI/Tk3hjG
qVi1fr5BAoGBAPbeAb9QpZyRdSjmiaGNeT3vEtUSttHR0jSUZW439n8V9kl6+7wn
u3Nip8SG/ySUuNefJeBW4MpLDac7SXCyiWv6sd6Ya2/ElqharERkZ6G7T9Q3auEg
oh3Y3JCPNfEtE1bN1kB/TkiGWXJoI5SVNa9kMZ4JCv+lLcPEFhBwyV0fAoGBANLL
bdYp+xnvKovyzb8q8l4Kwdql/gtL8KuQPSMi9Lq5JP2MU/doS0tl0OYCe6kmG7Kk
HpvIhpX+1mRQLKAR4EuQAVhb50+A05dDuAA1kpaaY1p7SHAwcoYXBqDof7qzQ4x+
L5PwHsIyDEyipsZWcCOqQy8bSq+DeSYZstIVXJlxAoGBAN2o147NvfZIURdpcLjj
S7LFoHY7OHZLXOAjQrPlgen4cUznJXN7hX+EXLlEsYFKHHJXDu5Rc8OQAnFe9YFA
fc27qswAta8EqHX//F/oe3intHULUWdVItuD5f/S5w9nds7hQXhmFodeQqBMS25V
T3/tifOpkPucd+woe9tFOjjnAoGAReVkh0YmWAQhBIS/SmtQMHS6sOino1FL/Wd3
jkYSBjRMGrLESN5RUS/yo8IhBQZ42rRm3dsRHX2B04NuOKmUyRl4CLd4rLkX8Clp
QtCAyeVpmmAUtfaqkuHhtctCR0MX2+cfmZteZ6A2ydaJHG0fBAR6AI25JxeePU76
J4UjzlECgYAzrbNghwFDiPP+ihYvwzbQSFvDqNVhvVu1lSRvHph+aUuDsUmjW/+0
rH8iv0aU/haYraeZN7AkAcXSBt7QgUJ9o8S6tma0I1fYnBn9GUs19OllcCK8TXbL
wgxOopHqeHSZJ+V2j4n9FVrsXjSYOCDuzSJ5gfGH2lHd91Qvx9Xx5w&#x3D;&#x3D;
-----END RSA PRIVATE KEY-----
";
    
        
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
            String thingProjectTopic = "thing/type/" + String(projectGroup);
            String thingNameTopic = "thing/id/" + String(thingId);
            
            client.subscribe(thingGroupTopic.c_str());
            client.subscribe(thingTypeTopic.c_str());
            client.subscribe(thingProjectTopic.c_str());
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