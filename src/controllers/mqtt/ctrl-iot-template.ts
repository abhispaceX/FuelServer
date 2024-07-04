import { Parameter } from "../../core/prisma/generated/mongoClient";

export function parameterType(paramType: string) {
    let parameterType = "";
    if (paramType == "BOOLEAN") {
        parameterType = "bool";
    } else if (paramType == "INTEGER" || paramType == "INTEGER_RANGE") {
        parameterType = "int";
    } else if (paramType == "FLOAT" || paramType == "FLOAT_RANGE") {
        parameterType = "float";
    } else if (paramType == "STRING" || paramType == "ARRAY") {
        parameterType = "string";
    } else if (paramType == "JSON") {
        parameterType = "JsonObject";
    }
    return parameterType;
}

export function conditionTemplate(parameterName: string, parameterActualName: string, paramType: string, componentType: string, componentName: string | number[], index: number) {

    let cppParameterType = parameterType(paramType)
    if (index >= 0) {
        if (componentType === "ID" || componentType === "NUMBER") {
            let resultCondition = `
    // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
    if(doc["payload"][${index}].containsKey("${parameterName}") && doc["payload"][${index}]["${parameterName}"].is<${cppParameterType}>()){
        // Get the pin from the pin configuration
        JsonArray pinJsonArray;
        if (doc["payload"][${index}].containsKey("${componentName}")) {`
            if (componentType === "NUMBER") {
                resultCondition += `
            int componentNumber = doc["payload"][${index}]["${componentName}"].as<int>();
            String component = components[componentNumber-1];
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`
            }
            else {
                resultCondition += `
            String component = doc["payload"][${index}]["${componentName}"].as<String>();
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`
            }
            resultCondition += `
        }
        else {
            pinJsonArray = devicePinDoc["${parameterActualName}"].as<JsonArray>();
        }
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int pinArraySize = pinJsonArray.size();
            int pins[pinArraySize];

            for (int i = 0; i < pinArraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }

            ${parameterActualName}Write(doc["payload"][${index}]["${parameterName}"].as<${cppParameterType}>(), pins);
        }
    }`
            return resultCondition
        }
        else if (componentType === "PIN") {
            return `
        // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
        if(doc["payload"][${index}].containsKey("${parameterName}") && doc["payload"][${index}]["${parameterName}"].is<${cppParameterType}>()){
            ${parameterActualName}Write(doc["payload"][${index}]["${parameterName}"].as<${cppParameterType}>(), ${componentName});
        }`
        }
        else {
            return ``;
        }
    }
    else {
        if (componentType === "ID" || componentType === "NUMBER") {
            let resultCondition = `
    // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
    if(doc["payload"].containsKey("${parameterName}") && doc["payload"]["${parameterName}"].is<${cppParameterType}>()){
        // Get the pin from the pin configuration
        JsonArray pinJsonArray;
        if (doc["payload"].containsKey("${componentName}")) {`
            if (componentType === "NUMBER") {
                resultCondition += `
            int componentNumber = doc["payload"]["${componentName}"].as<int>();
            String component = components[componentNumber-1];
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`
            }
            else {
                resultCondition += `
            String component = doc["payload"]["${componentName}"].as<String>();
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`
            }
            resultCondition += `
        }
        else {
            pinJsonArray = devicePinDoc["${parameterActualName}"].as<JsonArray>();
        }
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int pinArraySize = pinJsonArray.size();
            int pins[pinArraySize];

            for (int i = 0; i < pinArraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }

            ${parameterActualName}Write(doc["payload"]["${parameterName}"].as<${cppParameterType}>(), pins);
        }
    }`
            return resultCondition
        }
        else if (componentType === "PIN") {
            return `
        // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
        if(doc["payload"].containsKey("${parameterName}") && doc["payload"]["${parameterName}"].is<${cppParameterType}>()){
            ${parameterActualName}Write(doc["payload"]["${parameterName}"].as<${cppParameterType}>(), ${componentName});
        }`
        }
        else {
            return ``;
        }
    }
}

export function writeTemplate(parameter: Parameter) {
    if (parameter.pinType == "DIGITAL") {
        if (parameter.name == "on" && parameter.pinCount == 1) {
            return `
void ${parameter.name}Write(bool status, int pins[1]){
    if (status) {
        digitalWrite(pins[0], HIGH);
        Serial.println("Lamp is ON");
    } 
    else {
        digitalWrite(pins[0], LOW);
        Serial.println("Lamp is OFF");
    }
}`
        }
        else if (parameter.name == "digitalBrightness" && parameter.pinCount == 2) {
            return `
void ${parameter.name}Write(bool status, int pins[2]){
    if (status) {
        digitalWrite(pins[1], HIGH);
        digitalWrite(pins[0], LOW);
        Serial.println("Volume High");
    } 
    else {
        digitalWrite(pins[0], HIGH);
        digitalWrite(pins[1], LOW);
        Serial.println("Volume Low");
    }
}`
        }
        else if (parameter.name == "digitalColor" && parameter.pinCount == 3) {
            return `
void ${parameter.name}Write(JsonObject& status, int pins[3]){
    if(status["red"]){
        digitalWrite(pins[0], HIGH);
    }
    else {
        digitalWrite(pins[0], LOW);
    }
    if(status["green"]){
        digitalWrite(pins[1], HIGH);
    }
    else {
        digitalWrite(pins[1], LOW);
    }
    if(status["blue"]){
        digitalWrite(pins[2], HIGH);
    }
    else {
        digitalWrite(pins[2], LOW);
    }
}`
        }
        else if (parameter.name == "digitalSpeed" && parameter.pinCount == 2) {
            return `
void ${parameter.name}Write(int status, int pins[4]){
    if(status==0){
        digitalWrite(pins[0], HIGH);
        digitalWrite(pins[1], LOW);
        digitalWrite(pins[2], LOW);
        digitalWrite(pins[3], LOW);
    }
    if(status==1){
        digitalWrite(pins[1], HIGH);
        digitalWrite(pins[0], LOW);
        digitalWrite(pins[2], LOW);
        digitalWrite(pins[3], LOW);
    }
    if(status==2){
        digitalWrite(pins[2], HIGH);
        digitalWrite(pins[1], LOW);
        digitalWrite(pins[0], LOW);
        digitalWrite(pins[3], LOW);
    }
    if(status==3){
        digitalWrite(pins[3], HIGH);
        digitalWrite(pins[1], LOW);
        digitalWrite(pins[2], LOW);
        digitalWrite(pins[0], LOW);
    }
}`
        }
        else {
            return `
//check whether your status Type and array of pins size are there according to your need.
void ${parameter.name}Write(bool status, int pins[${parameter.pinCount}]){
    //Write your own logic to change device state.
}
`
        }
    }
    else if (parameter.pinType == "ANALOG") {
        if (parameter.name == "analogBrightness" && parameter.pinCount == 1) {
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`
        }
        else if (parameter.name == "analogColor" && parameter.pinCount == 3) {
            return `
void ${parameter.name}Write(JsonObject& status, int pins[3]){
    if(status["red"]>=0 && status["red"]<=255){
        analogWrite(pins[0], status["red"]);
    }
    if(status["green"]>=0 && status["green"]<=255){
        digitalWrite(pins[1], status["green"]);
    }
    if(status["blue"]>=0 && status["blue"]<=255){
        digitalWrite(pins[2], status["blue"]);
    }
}`
        }
        else if (parameter.name == "analogSpeed" && parameter.pinCount == 1) {
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`
        }
        else {
            let paramType = parameterType(parameter.type);
            return `
//check whether your status Type and array of pins size are there according to your need.
void ${parameter.name}Write(${paramType} status, int pins[${parameter.pinCount}]){
    //Write your own logic to change device state.
`
        }
    }
}

export function readTemplate(parameter: Parameter) {
    if (parameter.pinType == "DIGITAL") {
        if (parameter.name == "on" && parameter.pinCount == 1) {
            return `
// Function to control the lamp based on status and pin
bool ${parameter.name}Read(int pins[1]) {
    return digitalRead(pins[0]);
}`
        }
        else if (parameter.name == "digitalBrightness" && parameter.pinCount == 2) {
            return `
bool ${parameter.name}Read(int pins[2]){
    int high = digitalRead(pins[1]);
    int low = digitalRead(pins[0]);
    if(high==1 && low==0){
        return true;
    }
    else {
        return false
    }
}`
        }
        else if (parameter.name == "digitalColor" && parameter.pinCount == 3) {
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = digitalRead(pins[0]);
    status["green"] = digitalRead(pins[1]);
    status["blue"] = digitalRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`
        }
        else if (parameter.name == "digitalSpeed" && parameter.pinCount == 2) {
            return `
int ${parameter.name}Read(int pins[4]){
    int pin0 = digitalRead(pins[0]);
    int pin1 = digitalRead(pins[1]);
    int pin2 = digitalRead(pins[2]);
    int pin3 = digitalRead(pins[3]);
    if(pin0 && !pin1 && !pin2 && !pin3){
        return 0;
    }
    else if(!pin0 && pin1 && !pin2 && !pin3){
        return 1;
    }
    else if(!pin0 && !pin1 && pin2 && !pin3){
        return 2;
    }
    else if(!pin0 && !pin1 && !pin2 && pin3){
        return 3;
    }
    else {
        return 502;
    }
}`
        }
        else {
            return `
//check whether your array of pins size and type of returning function are there according to your need.
bool ${parameter.name}Read(int pins[1]) {
    //write your own logic here to read the state of your device for specified pins
}`
        }
    }
    else if (parameter.pinType == "ANALOG") {
        if (parameter.name == "analogBrightness" && parameter.pinCount == 1) {
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
`
        }
        else if (parameter.name == "analogColor" && parameter.pinCount == 3) {
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = analogRead(pins[0]);
    status["green"] = analogRead(pins[1]);
    status["blue"] = analogRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`
        }
        else if (parameter.name == "analogSpeed" && parameter.pinCount == 1) {
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
}`
        }
        else {
            let paramType = parameterType(parameter.type);
            return `
//check whether your array of pins size and type of returning function are there according to your need.
${paramType} ${parameter.name}Read(int pins[1]) {
    //write your own logic here to read the state of your device for specified pins
}`
        }
    }
}

export function syncTemplate() {
    return `
bool sync(JsonObject& paramDoc) {
    StaticJsonDocument<256> doc;
    doc = paramDoc;
    if(doc["payload"].containsKey("deviceId")){
        String deviceId = doc["payload"]["deviceId"].as<String>();
        if(deviceId != thingId){
            return false;
        }
    }
    if(doc["payload"].containsKey("componentId")) {
        const JsonArray componentArray = doc["payload"]["componentId"].as<JsonArray>();
        for(int i=0; i<componentArray.size(); i++) {
            String componentId = doc["payload"]["componentId"][i];
            bool isExist = false;
            for(int i=0; i<componentLength; i++) {
                if(components[i]==components[i]) {
                    bool isExist = true;
                    break;
                }
            }
            if(!isExist) {
                return false;
            }
        }
    }
    if(doc["payload"].containsKey("publicKey")) {
        String publicKey = doc["payload"]["publicKey"];
        if(clientPublicKey != publicKey.c_str()){
            return false;
        }
    }
    return true;
}`;
}

export function syncConditionTemplate() {
    return `
    if(topic == topicDoc["sync"]) {
        preDefinedTopic = true;
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["sync"] = sync(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`;
}

export function otaRequestFunctionTemplate() {
    return `
    String otaRequest(JsonObject& paramDoc) {
        StaticJsonDocument<256> doc;    // Document for incoming MQTT message
        doc = paramDoc;
        StaticJsonDocument<256> shadowDoc;

        String transactionId = doc["transactionId"].as<String>();

        String hashInput = transactionId + String(thingId);

        SHA256 sha256;

        // Update the hash with the input string directly from the buffer
        sha256.update(hashInput.c_str(), hashInput.length());

        uint8_t hash[SHA256_HASH_SIZE];
        // Finalize the hash and get the result as a byte array
        sha256.finalize(hash, SHA256_HASH_SIZE);
        
        // Convert the byte array to a hexadecimal string
        String hashedString;
        for (int i = 0; i < SHA256_HASH_SIZE; i++) {
            char hex[3];
            sprintf(hex, "%02x", hash[i]);
            hashedString += hex;
        }
    
        // Populate shadow document
        shadowDoc["otaRequestTransactionId"] = transactionId;
        shadowDoc["secret"] = hashedString;
    
        // Return the shadow document
        String otaRequestString;
        serializeJson(shadowDoc ,otaRequestString);
        return otaRequestString;
    }`
}

export function otaRequestConditionTemplate() {
    return `
    if(strcmp(topic, topicDoc["otarequest"].as<const char*>()) == 0) {
        preDefinedTopic = true;
        JsonObject docObject = doc.as<JsonObject>();
        String otaRequestString = otaRequest(docObject);
        StaticJsonDocument<256> otaRequestDoc;
        deserializeJson(otaRequestDoc, otaRequestString);
        shadowDoc["payload"] = otaRequestDoc;
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        updateShadow(shadowDocObject, otavalidateTopic);
    }`
}

export function otaInitializeFunctionTemplate() {
    return `
    bool otaInitialize(JsonObject& paramDoc){
        //Serial.println("OtaInitialize");
          StaticJsonDocument<256> doc;    // Document for incoming MQTT message
        doc = paramDoc;     
        if (!doc.containsKey("payload") || !doc["payload"].containsKey("url")) {
        Serial.println("Invalid MQTT message. Missing required fields.");
        return false;
        }
        // String s3_urlpayload;
        // serializeJson(doc, s3_urlpayload);
        //Serial.println(s3_urlpayload);
        String s3_url = doc["payload"]["url"].as<String>();
        // Check if the URL is valid
        if (s3_url.startsWith("http")) {
            Serial.println("Valid OTA URL: " + s3_url);
    
            // Initialize OTA update
            otaSetup(s3_url);
            
            // Return success indicator
            return true;
        } else {
            Serial.println("Invalid OTA URL: " + s3_url);
            return false;
        }
    }`
}

export function otaInitializeConditionTemplate() {
    return `
    if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
        preDefinedTopic = true;
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["otaInitialize"] = otaInitialize(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`
}

export function otaUtilsFunctionsTemplate() {
    return `
    class MyUpdater : public ESP32HTTPUpdate {
        public:
          using ESP32HTTPUpdate::handleUpdate; // Make the protected member public in the subclass
    };
    
    t_httpUpdate_return updateResult = HTTP_UPDATE_FAILED;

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
            HTTPClient http;
            http.begin(s3_url);
            http.addHeader(F("Authorization"), "Device "+accessToken);
            // Update firmware
            MyUpdater updater;
            t_httpUpdate_return ret = updater.handleUpdate(http,"",false);
            otaCallback(ret);
        } else {
            Serial.println("Invalid firmware URL");
        }
    }`
}

export function bootTemplate() {
    return `
void publishBoot() {
    StaticJsonDocument<256> doc; 
    String readStateString = readState();
    deserializeJson(doc, readStateString);
    doc["publishboot"]["status"] = true;
    JsonObject docObject = doc.as<JsonObject>();
    updateShadow(docObject, publishbootTopic);
}`;
}

export function lockTemplate() {
    return `
bool lock(bool status) {
    EEPROM.write(EEPROM_LOCK, status);
    return status;
}`;
}

export function bluetoothTemplate() {
    return `
bool bluetooth(bool status) {
    if(status) {
        connectBle();
    }
    else {
        disconnectBle();
    }
    return status;
}`;
}

export function bluetoothConditionTemplate() {
    return `
    if(strcmp(topic, topicDoc["bluetooth"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("bluetooth") && doc["payload"]["bluetooth"].is<bool>()) {
        preDefinedTopic = true;
        shadowDoc["payload"]["bluetooth"] = bluetooth(doc["payload"]["bluetooth"].as<bool>());
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`;
}

export function bluetoothUtilsFunctionsTemplate() {
    return `
BLEServer* pServer;
BLEService* pService;
BLECharacteristic* pCharacteristic;

const char* serviceUUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const char* charUUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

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
}`;
}

export function componentReadFunction(parameterName: string, index: number) {
    return `
        pinJsonArray = componentPinDoc[components[${index}]]["${parameterName}"].as<JsonArray>();
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int arraySize = pinJsonArray.size();
            int pins[arraySize];
    
            for (int i = 0; i < arraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }
    
            // Populate the stateDoc with the read state
            stateDoc[components[${index}]]["${parameterName}"] = ${parameterName}Read(pins);
        }`;
}

export function deviceReadFunction(parameterName: string) {
    return `
        pinJsonArray = devicePinDoc["${parameterName}"].as<JsonArray>();
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int arraySize = pinJsonArray.size();
            int pins[arraySize];
    
            for (int i = 0; i < arraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }
    
            // Populate the stateDoc with the read state
            stateDoc["${parameterName}"] = ${parameterName}Read(pins);
        }`;
}

export function topicTemplate(topicName: string, condition: string, topic: string, confPayload: string | null) {
    return `
void ${topicName}(JsonObject& state) {
    StaticJsonDocument<256> payloadDoc; // use this payloadDoc object to structure your publish message
    StaticJsonDocument<256> doc;
    doc = state;
    StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString); // Deserialize pin configuration JSON
    StaticJsonDocument<1024> devicePinDoc;   // Document for storing pin configurations
    deserializeJson(devicePinDoc, devicePinString); // Deserialize pin configuration JSON
    ${condition}
    
    //write your return logic according to the confirmation payload (${confPayload}) defined in messaging policy of topic (${topic})
    JsonObject payloadDocObject = payloadDoc.as<JsonObject>();
    publish(payloadDocObject);
}`;
}

export function topicConditionTemplate(topicName: string) {
    return `
                    if(topic == topicDoc["${topicName}"]){
                        JsonObject docObject = doc.as<JsonObject>();
                        ${topicName}(docObject);
                    }`;
}