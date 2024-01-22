"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.topicConditionTemplate = exports.topicTemplate = exports.deviceReadFunction = exports.componentReadFunction = exports.lockTemplate = exports.bootTemplate = exports.otaInitializeTemplate = exports.otaRequestTemplate = exports.syncTemplate = exports.readTemplate = exports.writeTemplate = exports.conditionTemplate = void 0;
function conditionTemplate(parameter, parameterType) {
    return `
    // Check if "${parameter.name}" parameter is present and is type ${parameterType}
    if(doc["execution"].containsKey("${parameter.name}") && doc["execution"]["${parameter.name}"].is<${parameterType}>()){
        // Get the pin from the pin configuration
        JsonArray pinJsonArray;
        if (doc.containsKey("componentId")) {
            String componentId = doc["componentId"].as<String>();
            pinJsonArray = componentPinDoc[componentId]["${parameter.name}"].as<JsonArray>();
        }
        else {
            pinJsonArray = devicePinDoc["${parameter.name}"].as<JsonArray>();
        }
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int pinArraySize = pinJsonArray.size();
            int pins[pinArraySize];

            for (int i = 0; i < pinArraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }

            ${parameter.name}Write(doc["execution"]["${parameter.name}"].as<${parameterType}>(), pins);
        }
    }`;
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
    }
}
exports.readTemplate = readTemplate;
function syncTemplate() {
    return `
bool sync(JsonObject& paramDoc) {
    StaticJsonDocument<256> doc;
    doc = paramDoc;
    if(doc.containsKey("deviceId")){
        String deviceId = doc["deviceId"].as<String>();
        if(deviceId != thingId){
            return false;
        }
    }
    if(doc.containsKey("componentId")) {
        const JsonArray componentArray = doc["componentId"].as<JsonArray>();
        for(int i=0; i<componentArray.size(); i++) {
            String componentId = doc["componentId"][i];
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
    if(doc.containsKey("publicKey")) {
        String publicKey = doc["publicKey"];
        if(clientPublicKey != publicKey.c_str()){
            return false;
        }
    }
    return true;
}`;
}
exports.syncTemplate = syncTemplate;
function otaRequestTemplate() {
    return `
    String otaRequest(JsonObject& paramDoc) {
        StaticJsonDocument<256> doc;    // Document for incoming MQTT message
        doc = paramDoc;
        StaticJsonDocument<256> shadowDoc;

        String actionId = doc["actionId"].as<String>();

        String hashInput = actionId + String(thingId);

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
        shadowDoc["otaRequestActionId"] = actionId;
        shadowDoc["secret"] = secureKey;
    
        // Return the shadow document
        String otaRequestString;
        serializeJson(shadowDoc ,otaRequestString);
        return otaRequestString;
    }`;
}
exports.otaRequestTemplate = otaRequestTemplate;
function otaInitializeTemplate() {
    return `
    bool otaInitialize(JsonObject& paramDoc){
        //Serial.println("OtaInitialize");
          StaticJsonDocument<256> doc;    // Document for incoming MQTT message
        doc = paramDoc;     
        if (!doc.containsKey("execution") || !doc["execution"].containsKey("url")) {
        Serial.println("Invalid MQTT message. Missing required fields.");
        return false;
        }
        // String s3_urlpayload;
        // serializeJson(doc, s3_urlpayload);
        //Serial.println(s3_urlpayload);
        String s3_url = doc["execution"]["url"].as<String>();
        // Check if the URL is valid
        if (s3_url.startsWith("http")) {
            Serial.println("Valid OTA URL: " + s3_url);
    
            // Initialize OTA update
            otaSetup(s3_url);
            
            // char* firmwareFilename = "/firmware.bin";
            // downloadFileFromS3(s3_url.c_str(), firmwareFilename);
            // updateFirmware(firmwareFilename);

              // Return success indicator
            return true;
        } else {
            Serial.println("Invalid OTA URL: " + s3_url);
            return false;
        }
    }`;
}
exports.otaInitializeTemplate = otaInitializeTemplate;
function bootTemplate() {
    return `
String publishboot() {
    StaticJsonDocument<256> doc; 
    String readStateString = readState();
    deserializeJson(doc, readStateString);
    doc["publishboot"]["status"] = true;
    String publishbootString;
    serializeJson(doc, publishbootString);
    return publishbootString;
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
function topicTemplate(topicName, condition) {
    return `
void ${topicName}(JsonObject& state) {
    StaticJsonDocument<256> doc;
    doc = state;
    StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString); // Deserialize pin configuration JSON
    StaticJsonDocument<1024> devicePinDoc;   // Document for storing pin configurations
    deserializeJson(devicePinDoc, devicePinString); // Deserialize pin configuration JSON
    ${condition}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtdGVtcGxhdGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC10ZW1wbGF0ZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxTQUFnQixpQkFBaUIsQ0FBQyxTQUFvQixFQUFFLGFBQXFCO0lBQ3pFLE9BQU87bUJBQ1EsU0FBUyxDQUFDLElBQUksc0NBQXNDLGFBQWE7dUNBQzdDLFNBQVMsQ0FBQyxJQUFJLDJCQUEyQixTQUFTLENBQUMsSUFBSSxTQUFTLGFBQWE7Ozs7OzJEQUt6RCxTQUFTLENBQUMsSUFBSTs7OzJDQUc5QixTQUFTLENBQUMsSUFBSTs7Ozs7Ozs7OztjQVUzQyxTQUFTLENBQUMsSUFBSSwyQkFBMkIsU0FBUyxDQUFDLElBQUksU0FBUyxhQUFhOztNQUVyRixDQUFBO0FBQ04sQ0FBQztBQXhCRCw4Q0F3QkM7QUFFRCxTQUFnQixhQUFhLENBQUMsU0FBb0I7SUFDOUMsSUFBRyxTQUFTLENBQUMsT0FBTyxJQUFJLFNBQVMsRUFBQyxDQUFDO1FBQy9CLElBQUcsU0FBUyxDQUFDLElBQUksSUFBRSxJQUFJLElBQUksU0FBUyxDQUFDLFFBQVEsSUFBRSxDQUFDLEVBQUMsQ0FBQztZQUM5QyxPQUFPO09BQ1osU0FBUyxDQUFDLElBQUk7Ozs7Ozs7OztFQVNuQixDQUFBO1FBQ00sQ0FBQzthQUNJLElBQUcsU0FBUyxDQUFDLElBQUksSUFBRSxtQkFBbUIsSUFBSSxTQUFTLENBQUMsUUFBUSxJQUFFLENBQUMsRUFBQyxDQUFDO1lBQ2xFLE9BQU87T0FDWixTQUFTLENBQUMsSUFBSTs7Ozs7Ozs7Ozs7RUFXbkIsQ0FBQTtRQUNNLENBQUM7YUFDSSxJQUFHLFNBQVMsQ0FBQyxJQUFJLElBQUUsY0FBYyxJQUFJLFNBQVMsQ0FBQyxRQUFRLElBQUUsQ0FBQyxFQUFDLENBQUM7WUFDN0QsT0FBTztPQUNaLFNBQVMsQ0FBQyxJQUFJOzs7Ozs7Ozs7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