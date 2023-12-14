import { Parameter } from "../../data/prisma/generated/mongoClient";

export function conditionTemplate(parameter: Parameter, parameterType: string){
    if(parameter.pinType == "DIGITAL"){
        if(parameterType==="json"){
            return `\n// Check if "${parameter.name}" parameter is present of type ${parameterType}
            if(doc["execution"].containsKey("${parameter.name}")){
                // Get the pin from the pin configuration
                int pins[${parameter.pinCount}];
                if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("${parameter.name}")) {
                    const JsonArray ${parameter.name}Array = pinDoc[componentId]["${parameter.name}"].as<JsonArray>();
                    if (!${parameter.name}Array.isNull() && ${parameter.name}Array.size() >= ${parameter.pinCount}) {
                        for (int i = 0; i < ${parameter.pinCount}; i++) {
                            pins[i] = ${parameter.name}Array[i].as<int>();
                        }
                    }
                }
                StaticJsonDocument<256> actionDoc;
                actionDoc = doc["execution"]["${parameter.name}"];
                JsonObject actionObject = actionDoc.as<JsonObject>();
                ${parameter.name}(actionObject, pins);
                // Update the device shadow with the new status
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, componentId);
            }\n`
        }
        else{
            return `\n// Check if "${parameter.name}" parameter is present and is type ${parameterType}
            if(doc["execution"].containsKey("${parameter.name}") && doc["execution"]["${parameter.name}"].is<${parameterType}>()){
                // Get the pin from the pin configuration
                int pins[${parameter.pinCount}];
                if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("${parameter.name}")) {
                    const JsonArray ${parameter.name}Array = pinDoc[componentId]["${parameter.name}"].as<JsonArray>();
                    if (!${parameter.name}Array.isNull() && ${parameter.name}Array.size() >= ${parameter.pinCount}) {
                        for (int i = 0; i < ${parameter.pinCount}; i++) {
                            pins[i] = ${parameter.name}Array[i].as<int>();
                        }
                    }
                }
                ${parameterType} executionOn = doc["execution"]["${parameter.name}"].as<${parameterType}>();
                ${parameter.name}(executionOn, pins);
                // Update the device shadow with the new status
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, componentId);
            }\n`
        }
    }
    else if(parameter.pinType == "ANALOG"){
        if(parameterType==="json"){
            return `\n// Check if "${parameter.name}" parameter is present of type ${parameterType}
            if(doc["execution"].containsKey("${parameter.name}")){
                // Get the pin from the pin configuration
                int pins[${parameter.pinCount}];
                if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("${parameter.name}")) {
                    const JsonArray ${parameter.name}Array = pinDoc[componentId]["${parameter.name}"].as<JsonArray>();
                    if (!${parameter.name}Array.isNull() && ${parameter.name}Array.size() >= ${parameter.pinCount}) {
                        for (int i = 0; i < ${parameter.pinCount}; i++) {
                            pins[i] = ${parameter.name}Array[i].as<int>();
                        }
                    }
                }
                StaticJsonDocument<256> actionDoc;
                actionDoc = doc["execution"]["${parameter.name}"];
                JsonObject actionObject = actionDoc.as<JsonObject>();
                ${parameter.name}(actionObject, pins);
                // Update the device shadow with the new status
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, componentId);
            }\n`
        }
        else{
            return `\n// Check if "${parameter.name}" parameter is present and is type ${parameterType}
            if(doc["execution"].containsKey("${parameter.name}") && doc["execution"]["${parameter.name}"].is<${parameterType}>()){
                // Get the pin from the pin configuration
                int pins[${parameter.pinCount}];
                if (pinDoc.containsKey(componentId) && pinDoc[componentId].containsKey("${parameter.name}")) {
                    const JsonArray ${parameter.name}Array = pinDoc[componentId]["${parameter.name}"].as<JsonArray>();
                    if (!${parameter.name}Array.isNull() && ${parameter.name}Array.size() >= ${parameter.pinCount}) {
                        for (int i = 0; i < ${parameter.pinCount}; i++) {
                            pins[i] = ${parameter.name}Array[i].as<int>();
                        }
                    }
                }
                ${parameterType} executionOn = doc["execution"]["${parameter.name}"].as<${parameterType}>();
                ${parameter.name}(executionOn, pins);
                // Update the device shadow with the new status
                JsonObject docObject = doc.as<JsonObject>();
                updateShadow(docObject, componentId);
            }\n`
        }
    }
}

export function actionTemplate(parameter: Parameter){
    if(parameter.pinType == "DIGITAL"){
        if(parameter.name=="on" && parameter.pinCount==1){
            return `\n// Function to control the lamp based on status and pin
            void ${parameter.name}(bool status, int pins[1]){
                if (status) {
                    digitalWrite(pins[0], HIGH);
                    Serial.println("Lamp is ON");
                    } else {
                    digitalWrite(pins[0], LOW);
                    Serial.println("Lamp is OFF");
                }
            }\n`
        }
        else if(parameter.name=="brightness" && parameter.pinCount==2){
            return `\nvoid ${parameter.name}(bool status, int pins[2]){
                if (status) {
                    digitalWrite(pins[1], HIGH);
                    digitalWrite(pins[0], LOW);
                    Serial.println("Volume High");
                    } else {
                    digitalWrite(pins[0], HIGH);
                    digitalWrite(pins[1], LOW);
                    Serial.println("Volume Low");
                }
            }\n`
        }
        else if(parameter.name=="color" && parameter.pinCount==3){
            return `\nvoid ${parameter.name}(JsonObject& status, int pins[3]){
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
            }\n`
        }
        else if(parameter.name=="speed" && parameter.pinCount==2){
            return `\nvoid ${parameter.name}(int status, int pins[4]){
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
            }\n`
        }
    }
    else if(parameter.pinType == "ANALOG"){
        if(parameter.name=="brightness" && parameter.pinCount==1){
            return `\nvoid ${parameter.name}(int status, int pins[1]){
                analogWrite(pins[0], status);
            }\n`
        }
        else if(parameter.name=="color" && parameter.pinCount==3){
            return `\nvoid ${parameter.name}(JsonObject& status, int pins[3]){
                if(status["red"]>=0 && status["red"]<=255){
                    analogWrite(pins[0], status["red"]);
                }
                if(status["green"]>=0 && status["green"]<=255){
                    digitalWrite(pins[1], status["green"]);
                }
                if(status["blue"]>=0 && status["blue"]<=255){
                    digitalWrite(pins[2], status["blue"]);
                }
            }\n`
        }
        else if(parameter.name=="speed" && parameter.pinCount==1){
            return `\nvoid ${parameter.name}(int status, int pins[1]){
                analogWrite(pins[0], status);
            }\n`
        }
    }
}