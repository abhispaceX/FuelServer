"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPinsTemplate = exports.topicConditionTemplate = exports.topicTemplate = exports.deviceReadFunction = exports.componentReadFunction = exports.lockTemplate = exports.bootTemplate = exports.otaTemplate = exports.syncTemplate = exports.readTemplate = exports.writeTemplate = exports.conditionTemplate = void 0;
function conditionTemplate(parameter, parameterType) {
    return `
// Check if "${parameter.name}" parameter is present and is type ${parameterType}
if(doc["execution"].containsKey("${parameter.name}") && doc["execution"]["${parameter.name}"].is<${parameterType}>()){
    // Get the pin from the pin configuration
    JsonArray pinJsonArray;
    if (doc.containsKey("componentId")) {
        String componentId = doc["componentId"];
        pinJsonArray = componentPinDoc[componentId]["${parameter.name}"].as<JsonArray>();
    }
    else {
        pinJsonArray = devicePinDoc["${parameter.name}"].as<JsonArray>();
    }
    int* pins = getPins(pinJsonArray);
    //write condition for if pinJsonArray is empty or undefined or null.
    ${parameter.name}Write(doc["execution"]["${parameter.name}"].as<${parameterType}>(), pins);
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
        String deviceId = doc["deviceId"];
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
function otaTemplate() {
    return `
bool ota(JsonObject& paramDoc){
    StaticJsonDocument<256> doc;    // Document for incoming MQTT message
    doc = paramDoc;
    StaticJsonDocument<256> shadowDoc;
    if(secureKey==""){
        String actionId = doc["actionId"];
        //secureKey = hash(thingId, actionId.c_str(), clientPrivateKey);
        JsonObject docObject = doc.as<JsonObject>();
        updateShadow(docObject, "");
    }
    else {
        String confSecureKey = doc["secureKey"];
        if(secureKey == confSecureKey.c_str()){
            String url = doc["url"];
            otaSetup(url.c_str());
        }
    }
    return true;
}`;
}
exports.otaTemplate = otaTemplate;
function bootTemplate() {
    return `
JsonObject publishboot() {
    StaticJsonDocument<256> doc;
    doc = readState();
    doc["publishboot"]["status"] = true;
    return doc.as<JsonObject>();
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
        pins = getPins(pinJsonArray);
        stateDoc[components[${index}]]["${parameterName}"] = ${parameterName}Read(pins);`;
}
exports.componentReadFunction = componentReadFunction;
function deviceReadFunction(parameterName) {
    return `
        pinJsonArray = devicePinDoc["${parameterName}"].as<JsonArray>();
        pins = getPins(pinJsonArray);
        stateDoc["${parameterName}"] = ${parameterName}Read(pins);`;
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
function getPinsTemplate() {
    return `
int* getPins(const JsonArray& pinArray) {
    int* pins  = new int[pinArray.size()]; // Dynamically allocate memory for pins array
    
    // Extract pin values from pinArray
    for (int i = 0; i < pinArray.size(); ++i) {
        pins[i] = pinArray[i].as<int>();
    }
    
    return pins;
}`;
}
exports.getPinsTemplate = getPinsTemplate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtdGVtcGxhdGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC10ZW1wbGF0ZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxTQUFnQixpQkFBaUIsQ0FBQyxTQUFvQixFQUFFLGFBQXFCO0lBQ3pFLE9BQU87ZUFDSSxTQUFTLENBQUMsSUFBSSxzQ0FBc0MsYUFBYTttQ0FDN0MsU0FBUyxDQUFDLElBQUksMkJBQTJCLFNBQVMsQ0FBQyxJQUFJLFNBQVMsYUFBYTs7Ozs7dURBS3pELFNBQVMsQ0FBQyxJQUFJOzs7dUNBRzlCLFNBQVMsQ0FBQyxJQUFJOzs7O01BSS9DLFNBQVMsQ0FBQyxJQUFJLDJCQUEyQixTQUFTLENBQUMsSUFBSSxTQUFTLGFBQWE7RUFDakYsQ0FBQTtBQUNGLENBQUM7QUFqQkQsOENBaUJDO0FBRUQsU0FBZ0IsYUFBYSxDQUFDLFNBQW9CO0lBQzlDLElBQUcsU0FBUyxDQUFDLE9BQU8sSUFBSSxTQUFTLEVBQUMsQ0FBQztRQUMvQixJQUFHLFNBQVMsQ0FBQyxJQUFJLElBQUUsSUFBSSxJQUFJLFNBQVMsQ0FBQyxRQUFRLElBQUUsQ0FBQyxFQUFDLENBQUM7WUFDOUMsT0FBTztPQUNaLFNBQVMsQ0FBQyxJQUFJOzs7Ozs7Ozs7RUFTbkIsQ0FBQTtRQUNNLENBQUM7YUFDSSxJQUFHLFNBQVMsQ0FBQyxJQUFJLElBQUUsbUJBQW1CLElBQUksU0FBUyxDQUFDLFFBQVEsSUFBRSxDQUFDLEVBQUMsQ0FBQztZQUNsRSxPQUFPO09BQ1osU0FBUyxDQUFDLElBQUk7Ozs7Ozs7Ozs7O0VBV25CLENBQUE7UUFDTSxDQUFDO2FBQ0ksSUFBRyxTQUFTLENBQUMsSUFBSSxJQUFFLGNBQWMsSUFBSSxTQUFTLENBQUMsUUFBUSxJQUFFLENBQUMsRUFBQyxDQUFDO1lBQzdELE9BQU87T0FDWixTQUFTLENBQUMsSUFBSTs7Ozs7Ozs7Ozs7Ozs7Ozs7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