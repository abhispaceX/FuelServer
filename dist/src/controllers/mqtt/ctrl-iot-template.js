"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.topicConditionTemplate = exports.topicTemplate = exports.deviceReadFunction = exports.componentReadFunction = exports.bluetoothUtilsFunctionsTemplate = exports.bluetoothConditionTemplate = exports.bluetoothTemplate = exports.lockTemplate = exports.bootTemplate = exports.otaUtilsFunctionsTemplate = exports.otaInitializeConditionTemplate = exports.otaInitializeFunctionTemplate = exports.otaRequestConditionTemplate = exports.otaRequestFunctionTemplate = exports.syncConditionTemplate = exports.syncTemplate = exports.readTemplate = exports.writeTemplate = exports.conditionTemplate = exports.parameterType = void 0;
function parameterType(paramType) {
    let parameterType = "";
    if (paramType == "BOOLEAN") {
        parameterType = "bool";
    }
    else if (paramType == "INTEGER" || paramType == "INTEGER_RANGE") {
        parameterType = "int";
    }
    else if (paramType == "FLOAT" || paramType == "FLOAT_RANGE") {
        parameterType = "float";
    }
    else if (paramType == "STRING" || paramType == "ARRAY") {
        parameterType = "string";
    }
    else if (paramType == "JSON") {
        parameterType = "JsonObject";
    }
    return parameterType;
}
exports.parameterType = parameterType;
function conditionTemplate(parameterName, parameterActualName, paramType, componentType, componentName, index) {
    let cppParameterType = parameterType(paramType);
    if (index >= 0) {
        if (componentType === "ID" || componentType === "NUMBER") {
            let resultCondition = `
    // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
    if(doc["payload"][${index}].containsKey("${parameterName}") && doc["payload"][${index}]["${parameterName}"].is<${cppParameterType}>()){
        // Get the pin from the pin configuration
        JsonArray pinJsonArray;
        if (doc["payload"][${index}].containsKey("${componentName}")) {`;
            if (componentType === "NUMBER") {
                resultCondition += `
            int componentNumber = doc["payload"][${index}]["${componentName}"].as<int>();
            String component = components[componentNumber-1];
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`;
            }
            else {
                resultCondition += `
            String component = doc["payload"][${index}]["${componentName}"].as<String>();
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`;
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
    }`;
            return resultCondition;
        }
        else if (componentType === "PIN") {
            return `
        // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
        if(doc["payload"][${index}].containsKey("${parameterName}") && doc["payload"][${index}]["${parameterName}"].is<${cppParameterType}>()){
            ${parameterActualName}Write(doc["payload"][${index}]["${parameterName}"].as<${cppParameterType}>(), ${componentName});
        }`;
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
        if (doc["payload"].containsKey("${componentName}")) {`;
            if (componentType === "NUMBER") {
                resultCondition += `
            int componentNumber = doc["payload"]["${componentName}"].as<int>();
            String component = components[componentNumber-1];
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`;
            }
            else {
                resultCondition += `
            String component = doc["payload"]["${componentName}"].as<String>();
            pinJsonArray = componentPinDoc[component]["${parameterActualName}"].as<JsonArray>();`;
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
    }`;
            return resultCondition;
        }
        else if (componentType === "PIN") {
            return `
        // Check if "${parameterActualName}" parameter is present and is type ${cppParameterType}
        if(doc["payload"].containsKey("${parameterName}") && doc["payload"]["${parameterName}"].is<${cppParameterType}>()){
            ${parameterActualName}Write(doc["payload"]["${parameterName}"].as<${cppParameterType}>(), ${componentName});
        }`;
        }
        else {
            return ``;
        }
    }
}
exports.conditionTemplate = conditionTemplate;
function writeTemplate(parameter) {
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
}`;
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
}`;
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
}`;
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
}`;
        }
        else {
            return `
//check whether your status Type and array of pins size are there according to your need.
void ${parameter.name}Write(bool status, int pins[${parameter.pinCount}]){
    //Write your own logic to change device state.
}
`;
        }
    }
    else if (parameter.pinType == "ANALOG") {
        if (parameter.name == "analogBrightness" && parameter.pinCount == 1) {
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`;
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
}`;
        }
        else if (parameter.name == "analogSpeed" && parameter.pinCount == 1) {
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`;
        }
        else {
            let paramType = parameterType(parameter.type);
            return `
//check whether your status Type and array of pins size are there according to your need.
void ${parameter.name}Write(${paramType} status, int pins[${parameter.pinCount}]){
    //Write your own logic to change device state.
`;
        }
    }
}
exports.writeTemplate = writeTemplate;
function readTemplate(parameter) {
    if (parameter.pinType == "DIGITAL") {
        if (parameter.name == "on" && parameter.pinCount == 1) {
            return `
// Function to control the lamp based on status and pin
bool ${parameter.name}Read(int pins[1]) {
    return digitalRead(pins[0]);
}`;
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
}`;
        }
        else if (parameter.name == "digitalColor" && parameter.pinCount == 3) {
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = digitalRead(pins[0]);
    status["green"] = digitalRead(pins[1]);
    status["blue"] = digitalRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`;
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
}`;
        }
        else {
            return `
//check whether your array of pins size and type of returning function are there according to your need.
bool ${parameter.name}Read(int pins[1]) {
    //write your own logic here to read the state of your device for specified pins
}`;
        }
    }
    else if (parameter.pinType == "ANALOG") {
        if (parameter.name == "analogBrightness" && parameter.pinCount == 1) {
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
`;
        }
        else if (parameter.name == "analogColor" && parameter.pinCount == 3) {
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = analogRead(pins[0]);
    status["green"] = analogRead(pins[1]);
    status["blue"] = analogRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`;
        }
        else if (parameter.name == "analogSpeed" && parameter.pinCount == 1) {
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
}`;
        }
        else {
            let paramType = parameterType(parameter.type);
            return `
//check whether your array of pins size and type of returning function are there according to your need.
${paramType} ${parameter.name}Read(int pins[1]) {
    //write your own logic here to read the state of your device for specified pins
}`;
        }
    }
}
exports.readTemplate = readTemplate;
function syncTemplate() {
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
exports.syncTemplate = syncTemplate;
function syncConditionTemplate() {
    return `
    if(topic == topicDoc["sync"]) {
        preDefinedTopic = true;
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["sync"] = sync(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`;
}
exports.syncConditionTemplate = syncConditionTemplate;
function otaRequestFunctionTemplate() {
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
    }`;
}
exports.otaRequestFunctionTemplate = otaRequestFunctionTemplate;
function otaRequestConditionTemplate() {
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
    }`;
}
exports.otaRequestConditionTemplate = otaRequestConditionTemplate;
function otaInitializeFunctionTemplate() {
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
    }`;
}
exports.otaInitializeFunctionTemplate = otaInitializeFunctionTemplate;
function otaInitializeConditionTemplate() {
    return `
    if(strcmp(topic, topicDoc["otainitialize"].as<const char*>()) == 0) {
        preDefinedTopic = true;
        JsonObject docObject = doc.as<JsonObject>();
        shadowDoc["payload"]["otaInitialize"] = otaInitialize(docObject);
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`;
}
exports.otaInitializeConditionTemplate = otaInitializeConditionTemplate;
function otaUtilsFunctionsTemplate() {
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
            http.addHeader(F("Authorization"), "Bearer 3cf90227-8e43-4caf-a792-62f90e00fbbe");
            // Update firmware
            MyUpdater updater;
            t_httpUpdate_return ret = updater.handleUpdate(http,"",false);
            otaCallback(ret);
        } else {
            Serial.println("Invalid firmware URL");
        }
    }`;
}
exports.otaUtilsFunctionsTemplate = otaUtilsFunctionsTemplate;
function bootTemplate() {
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
exports.bootTemplate = bootTemplate;
function lockTemplate() {
    return `
bool lock(bool status) {
    EEPROM.write(EEPROM_LOCK, status);
    return status;
}`;
}
exports.lockTemplate = lockTemplate;
function bluetoothTemplate() {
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
exports.bluetoothTemplate = bluetoothTemplate;
function bluetoothConditionTemplate() {
    return `
    if(strcmp(topic, topicDoc["bluetooth"].as<const char*>()) == 0 && doc.containsKey("payload") && doc["payload"].containsKey("bluetooth") && doc["payload"]["bluetooth"].is<bool>()) {
        preDefinedTopic = true;
        shadowDoc["payload"]["bluetooth"] = bluetooth(doc["payload"]["bluetooth"].as<bool>());
        JsonObject shadowDocObject = shadowDoc.as<JsonObject>();
        publish(shadowDocObject);
    }`;
}
exports.bluetoothConditionTemplate = bluetoothConditionTemplate;
function bluetoothUtilsFunctionsTemplate() {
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
exports.bluetoothUtilsFunctionsTemplate = bluetoothUtilsFunctionsTemplate;
function componentReadFunction(parameterName, index) {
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
exports.componentReadFunction = componentReadFunction;
function deviceReadFunction(parameterName) {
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
exports.deviceReadFunction = deviceReadFunction;
function topicTemplate(topicName, condition, topic, confPayload) {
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
exports.topicTemplate = topicTemplate;
function topicConditionTemplate(topicName) {
    return `
                    if(topic == topicDoc["${topicName}"]){
                        JsonObject docObject = doc.as<JsonObject>();
                        ${topicName}(docObject);
                    }`;
}
exports.topicConditionTemplate = topicConditionTemplate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtdGVtcGxhdGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC10ZW1wbGF0ZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxTQUFnQixhQUFhLENBQUMsU0FBaUI7SUFDM0MsSUFBSSxhQUFhLEdBQUcsRUFBRSxDQUFDO0lBQ3ZCLElBQUksU0FBUyxJQUFJLFNBQVMsRUFBRSxDQUFDO1FBQ3pCLGFBQWEsR0FBRyxNQUFNLENBQUM7SUFDM0IsQ0FBQztTQUFNLElBQUksU0FBUyxJQUFJLFNBQVMsSUFBSSxTQUFTLElBQUksZUFBZSxFQUFFLENBQUM7UUFDaEUsYUFBYSxHQUFHLEtBQUssQ0FBQztJQUMxQixDQUFDO1NBQU0sSUFBSSxTQUFTLElBQUksT0FBTyxJQUFJLFNBQVMsSUFBSSxhQUFhLEVBQUUsQ0FBQztRQUM1RCxhQUFhLEdBQUcsT0FBTyxDQUFDO0lBQzVCLENBQUM7U0FBTSxJQUFJLFNBQVMsSUFBSSxRQUFRLElBQUksU0FBUyxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQ3ZELGFBQWEsR0FBRyxRQUFRLENBQUM7SUFDN0IsQ0FBQztTQUFNLElBQUksU0FBUyxJQUFJLE1BQU0sRUFBRSxDQUFDO1FBQzdCLGFBQWEsR0FBRyxZQUFZLENBQUM7SUFDakMsQ0FBQztJQUNELE9BQU8sYUFBYSxDQUFDO0FBQ3pCLENBQUM7QUFkRCxzQ0FjQztBQUVELFNBQWdCLGlCQUFpQixDQUFDLGFBQXFCLEVBQUUsbUJBQTJCLEVBQUUsU0FBaUIsRUFBRSxhQUFxQixFQUFFLGFBQWdDLEVBQUUsS0FBYTtJQUUzSyxJQUFJLGdCQUFnQixHQUFHLGFBQWEsQ0FBQyxTQUFTLENBQUMsQ0FBQTtJQUMvQyxJQUFHLEtBQUssSUFBRSxDQUFDLEVBQUMsQ0FBQztRQUNULElBQUcsYUFBYSxLQUFLLElBQUksSUFBSSxhQUFhLEtBQUssUUFBUSxFQUFFLENBQUM7WUFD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