import { Parameter } from "../../data/prisma/generated/mongoClient";

export function conditionTemplate(parameter: Parameter, parameterType: string){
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
    }`
}

export function writeTemplate(parameter: Parameter){
    if(parameter.pinType == "DIGITAL"){
        if(parameter.name=="on" && parameter.pinCount==1){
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
        else if(parameter.name=="digitalBrightness" && parameter.pinCount==2){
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
        else if(parameter.name=="digitalColor" && parameter.pinCount==3){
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
        else if(parameter.name=="digitalSpeed" && parameter.pinCount==2){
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
    }
    else if(parameter.pinType == "ANALOG"){
        if(parameter.name=="analogBrightness" && parameter.pinCount==1){
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`
        }
        else if(parameter.name=="analogColor" && parameter.pinCount==3){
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
        else if(parameter.name=="analogSpeed" && parameter.pinCount==1){
            return `
void ${parameter.name}Write(int status, int pins[1]){
    analogWrite(pins[0], status);
}`
        }
    }
}

export function readTemplate(parameter: Parameter){
    if(parameter.pinType == "DIGITAL"){
        if(parameter.name=="on" && parameter.pinCount==1){
            return `
// Function to control the lamp based on status and pin
bool ${parameter.name}Read(int pins[1]) {
    return digitalRead(pins[0]);
}`
        }
        else if(parameter.name=="digitalBrightness" && parameter.pinCount==2){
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
        else if(parameter.name=="digitalColor" && parameter.pinCount==3){
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = digitalRead(pins[0]);
    status["green"] = digitalRead(pins[1]);
    status["blue"] = digitalRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`
        }
        else if(parameter.name=="digitalSpeed" && parameter.pinCount==2){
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
    }
    else if(parameter.pinType == "ANALOG"){
        if(parameter.name=="analogBrightness" && parameter.pinCount==1){
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
`
        }
        else if(parameter.name=="analogColor" && parameter.pinCount==3){
            return `
JsonObject ${parameter.name}Read(int pins[3]){
    StaticJsonDocument<256> stateDoc;
    status["red"] = analogRead(pins[0]);
    status["green"] = analogRead(pins[1]);
    status["blue"] = analogRead(pins[2]);
    return stateDoc.as<JsonObject>();
}`
        }
        else if(parameter.name=="analogSpeed" && parameter.pinCount==1){
            return `
int ${parameter.name}Read(int pins[1]){
    return analogRead(pins[0]);
}`
        }
    }
}

export function syncTemplate () {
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

export function otaRequestTemplate () {
    return `
    bool otaRequest(JsonObject& paramDoc) {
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
        return shadowDoc.as<JsonObject>();
    }`
}

export function otaInitializeTemplate () {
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

              // Return success indicator
            return true;
        } else {
            Serial.println("Invalid OTA URL: " + s3_url);
            return false;
        }
    }`
}

//! remove this function
//FIXME:
export function otaTemplate () {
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

export function bootTemplate () {
    return `
JsonObject publishboot() {
    StaticJsonDocument<256> doc = readState();
    doc["publishboot"]["status"] = true;
    return doc.as<JsonObject>();
}`;
}

export function lockTemplate () {
    return `
bool lock(bool status) {
    EEPROM.write(EEPROM_LOCK, status);
    return status;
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

export function topicTemplate(topicName: string, condition: any) {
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

export function topicConditionTemplate(topicName: string) {
    return `
if(topic == topicDoc["${topicName}"]){
    JsonObject docObject = doc.as<JsonObject>();
    ${topicName}(docObject);
}`;
}

export function getPinsTemplate() {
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