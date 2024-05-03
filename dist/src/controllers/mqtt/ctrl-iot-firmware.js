"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFirmwareAuthToken = exports.uploadCertificatesToS3 = exports.uploadBinFirmwareToS3 = exports.uploadFirmwareToS3 = exports.downloadRecentBinFirmware = exports.downloadRecentFirmwareCode = exports.generateArduinoFirmware = void 0;
const fs = __importStar(require("fs")); // Use promises interface
const ctrl_iot_template_1 = require("./ctrl-iot-template");
const ctrl_iot_fileTemplate_1 = require("./ctrl-iot-fileTemplate");
const prisma_1 = require("../../data/prisma");
const handlebars_1 = __importDefault(require("handlebars"));
const aws_sdk_1 = require("aws-sdk");
const stream_1 = require("stream");
const action_1 = require("../api/action");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
var archiver = require("archiver");
const caCertificate = process.env.CACERT;
// Register a custom helper to output raw content
handlebars_1.default.registerHelper("raw", function (value) {
    return new handlebars_1.default.SafeString(value);
});
const bracketMatchingAlgorithm = (str) => {
    let stringList = [];
    let isArray = false;
    if (str.startsWith("[")) {
        isArray = true;
        str = str.slice(1, -1);
        let startIndex = 0;
        let endIndex = 0;
        let curly = 0;
        let square = 0;
        let curlyReset = false;
        while (endIndex < str.length) {
            if (str[endIndex] === "{") {
                if (curly === 0) {
                    startIndex = endIndex;
                }
                curly++;
                curlyReset = true;
            }
            else if (str[endIndex] === "[") {
                square++;
            }
            else if (str[endIndex] === "}") {
                curly--;
            }
            else if (str[endIndex] === "]") {
                square--;
            }
            if (curly === 0 && curlyReset) {
                let slicedString = str.slice(startIndex, endIndex + 1);
                stringList.push(slicedString);
                curlyReset = false;
            }
            endIndex++;
        }
    }
    else {
        stringList.push(str);
    }
    return { stringList, isArray };
};
const componentTypeReturn = (input) => {
    if (/^@{[^?]+\.id\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.id}$/.test(input)) {
        return "ID";
    }
    else if (/^@{[^?]+\.pins\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.pin}$/.test(input)) {
        return "PIN";
    }
    else if (/^@{[^?]+\.componentNumber\?([^}]+)}$/.test(input) || /^@{components\[\d+\]\.componentNumber}$/.test(input)) {
        return "NUMBER";
    }
    return null;
};
const getComponentState = (l, device) => {
    let componentType = componentTypeReturn(l[1]);
    let componentName = "";
    let componentValue = "";
    if (componentType) {
        componentName = l[0];
        if (l[1].includes("$")) {
            componentValue = "Variable";
        }
        else {
            device.components = device.Components;
            device.itemConfig = device.Item.ItemConfiguration;
            let result = (0, action_1.fillPayloadTemplateValues)(`{${l[1]}}`, device);
            componentValue = result.result;
        }
    }
    return { componentType, componentName, componentValue };
};
const getParameterState = (l, messagingPolicy) => {
    let parameterActualName = l[1] ? l[1].slice(2, -1) : "";
    let parameterType = "";
    messagingPolicy.Parameters.map((parameter) => {
        if (parameter.name === parameterActualName) {
            parameterType = parameter.type;
        }
    });
    let parameterName = l[0];
    if (parameterType === "") {
        parameterActualName = "";
    }
    return { parameterType, parameterName, parameterActualName };
};
function parsePayload(payload, device, messagingPolicy) {
    let payloadformat = bracketMatchingAlgorithm(payload);
    let jsonPayload = payloadformat.stringList[0].split('"payload": ');
    if (!jsonPayload[1] && payloadformat.stringList[1]) {
        jsonPayload = payloadformat.stringList[1].split('"payload": ');
    }
    let { stringList, isArray } = bracketMatchingAlgorithm(jsonPayload[1] ? jsonPayload[1].slice(0, -1) : "");
    let inputTypes = [];
    for (let i of stringList) {
        let d = {};
        let list2 = i.split(",");
        for (let j = 0; j < list2.length; j++) {
            if (j === 0) {
                list2[j] = list2[j].trim() + "}";
            }
            else if (j == list2.length - 1) {
                list2[j] = "{" + list2[j].trim();
            }
            else {
                list2[j] = "{" + list2[j].trim() + "}";
            }
        }
        for (let j of list2) {
            let list3 = j.split(":");
            for (let k = 0; k < list3.length; k++) {
                if (k === 0) {
                    list3[k] = list3[k].slice(2, -1).trim();
                }
                else if (k == list3.length - 1) {
                    list3[k] = list3[k].slice(0, -1).trim();
                }
                else {
                    list3[k] = list3[k].trim();
                }
            }
            if (list3[1] && list3[1].startsWith("@")) {
                let { componentType, componentName, componentValue } = getComponentState(list3, device);
                d["componentType"] = componentType;
                d["componentName"] = componentName;
                d["componentValue"] = componentValue;
            }
            else if (list3[1] && list3[1].startsWith("$")) {
                let { parameterType, parameterName, parameterActualName } = getParameterState(list3, messagingPolicy);
                d["parameterType"] = parameterType;
                d["parameterName"] = parameterName;
                d["parameterActualName"] = parameterActualName;
            }
        }
        inputTypes.push(d);
    }
    return { inputTypes, isArray };
}
/**
 * Generates an Arduino IoT sketch code based on the provided request data.
 *
 * @async
 * @function
 * @name generateInoFile
 * @param {Request} req - The Express request object containing information to generate the Arduino code.
 * @returns {Promise<string>} - Creates a file with Arduino IoT sketch code saves it and returns the file name.
 * @throws {Error} Throws an error if there's an issue generating the code.
 *   Example: `Error: Unable to generate Arduino code.`
 */
const generateArduinoFirmware = async (data, deviceId) => {
    try {
        if (deviceId) {
            let device = await prisma_1.mongo.device.findUnique({
                where: {
                    id: deviceId,
                },
                include: {
                    ConnectionPolicy: {
                        include: {
                            Certificate: true,
                        },
                    },
                    Item: {
                        include: {
                            ItemType: true,
                            ItemConfiguration: {
                                select: {
                                    componentCount: true,
                                    ItemConfigParameters: {
                                        include: {
                                            Parameter: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    Components: true,
                },
            });
            if (device) {
                let mainTemplate = (0, ctrl_iot_fileTemplate_1.mainMqttFileTemplate)();
                let configTemplate = (0, ctrl_iot_fileTemplate_1.configMqttFileTemplate)();
                let utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsMqttFileTemplate)();
                if (device?.ConnectionPolicy?.communicationType === "WEBSOCKET") {
                    mainTemplate = (0, ctrl_iot_fileTemplate_1.mainWebSocketFileTemplate)();
                    configTemplate = (0, ctrl_iot_fileTemplate_1.configWebSocketFileTemplate)();
                    utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsWebSocketFileTemplate)();
                }
                if (device?.ConnectionPolicy?.communicationType === "HTTP") {
                    mainTemplate = (0, ctrl_iot_fileTemplate_1.mainHttpFileTemplate)();
                    configTemplate = (0, ctrl_iot_fileTemplate_1.configHttpFileTemplate)();
                    utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsHttpFileTemplate)();
                }
                if (device?.ConnectionPolicy?.communicationType === "ZIGBEE") {
                    mainTemplate = (0, ctrl_iot_fileTemplate_1.mainZigbeeGatewayFileTemplate)();
                    configTemplate = ``;
                    utilsTemplate = ``;
                }
                let generatedConfigCode, generatedMainCode, generateUtilsCode;
                const configCompiledTemplate = handlebars_1.default.compile(configTemplate);
                const mainCompiledTemplate = handlebars_1.default.compile(mainTemplate);
                const utilsCompiledTemplate = handlebars_1.default.compile(utilsTemplate);
                let messagingPolicies = await prisma_1.mongo.messagingPolicy.findMany({
                    where: {
                        communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
                    },
                    include: {
                        Parameters: true,
                    },
                });
                let topics = {};
                let verifyTopics = ``;
                let topicFunctions = ``;
                let otaRequestFunction = "";
                let otaInitializeFunction = "";
                let syncFunction = "";
                let bootFunction = "";
                let bluetoothFunction = "";
                let otaRequestCondition = "";
                let otaInitializeCondition = "";
                let otaUtilsFunctions = "";
                let bluetoothCondition = "";
                let bluetoothUtilsFunctions = "";
                let syncCondition = "";
                let bootFunctionCall = "";
                messagingPolicies.map((messagingPolicy) => {
                    let splitTopic = messagingPolicy.topic.split("/");
                    let topicName = splitTopic.slice(3).join("");
                    if (messagingPolicy.topic.includes("@{deviceId}") && messagingPolicy.commandType !== "PUBLISH") {
                        topicName = topicName === "" ? "device" : topicName;
                        if (device?.id) {
                            if (messagingPolicy.topic.includes("@{operation.removeQuotes(@{deviceId})}")) {
                                topics[topicName] = messagingPolicy.topic.replace("@{operation.removeQuotes(@{deviceId})}", device.id);
                            }
                            else {
                                topics[topicName] = messagingPolicy.topic.replace("@{deviceId}", device.id);
                            }
                        }
                    }
                    if (messagingPolicy.policyType === "SYNC") {
                        syncFunction = (0, ctrl_iot_template_1.syncTemplate)();
                        syncCondition = (0, ctrl_iot_template_1.syncConditionTemplate)();
                    }
                    else if (messagingPolicy.policyType === "OTA") {
                        otaRequestFunction = (0, ctrl_iot_template_1.otaRequestFunctionTemplate)();
                        otaInitializeFunction = (0, ctrl_iot_template_1.otaInitializeFunctionTemplate)();
                        otaRequestCondition = (0, ctrl_iot_template_1.otaRequestConditionTemplate)();
                        otaInitializeCondition = (0, ctrl_iot_template_1.otaInitializeConditionTemplate)();
                        otaUtilsFunctions = (0, ctrl_iot_template_1.otaUtilsFunctionsTemplate)();
                    }
                    else if (messagingPolicy.policyType === "BOOT") {
                        bootFunction = (0, ctrl_iot_template_1.bootTemplate)();
                        bootFunctionCall = `publishBoot();`;
                    }
                    else if (messagingPolicy.policyType === "BLUETOOTH") {
                        bluetoothFunction = (0, ctrl_iot_template_1.bluetoothTemplate)();
                        bluetoothCondition = (0, ctrl_iot_template_1.bluetoothConditionTemplate)();
                        bluetoothUtilsFunctions = (0, ctrl_iot_template_1.bluetoothUtilsFunctionsTemplate)();
                    }
                    else if (topicName !== "publish") {
                        let condition = "";
                        verifyTopics += messagingPolicy.commandType !== "PUBLISH" ? (0, ctrl_iot_template_1.topicConditionTemplate)(topicName) : ``;
                        //process payload and send object of input types(deviceId, componentId, componentNumber, pin) in below format. {compId: @{components[1].componentId},}
                        //{deviceId: {deviceidName: ,deviceidValue: ,params:[{param1Name: , param1Type: }]}, componentId: {componentIdName: ,componentIdValue: ,params:[{param1Name: , param1Type: }, {param2Name: , param2Type: }]}, componentNumber: {componentNumberName: compNumber,componentNumberValue: 1,params:[{param1Name: , param1Type: }, {param2Name: , param2Type: }]}, pin: {pinName: , pinVaue: ,params:[{param1Name: , param1Type: },{param2Name: , param2Type: }]}}
                        if (messagingPolicy.payloadFormat) {
                            let { inputTypes, isArray } = parsePayload(messagingPolicy.payloadFormat, device, messagingPolicy);
                            let index = -1;
                            for (let inputType of inputTypes) {
                                if (isArray) {
                                    index += 1;
                                }
                                condition += (0, ctrl_iot_template_1.conditionTemplate)(inputType["parameterName"], inputType["parameterActualName"], inputType["parameterType"], inputType["componentType"], inputType["componentName"], index);
                            }
                        }
                        topicFunctions += (0, ctrl_iot_template_1.topicTemplate)(topicName, condition, messagingPolicy.topic, messagingPolicy.confPayloadFormat);
                    }
                    //!thingGroups can be many for a thing, what do you replace in groupName? all!
                    // else if(messagingPolicy.topic.includes("@{groupName}")) {
                    // 	topicName = topicName===""?"group":topicName;
                    // 	topics[topicName] = messagingPolicy.topic.replace("@{groupName}", device.id);
                    // }
                });
                let componentIdPin = {};
                let componentNumberPin = {};
                let devicePin = {};
                let pins = [];
                let writeFunctions = ``;
                let readFunctions = ``;
                let parameters = [];
                let readDeviceState = ``;
                let readComponentState = ``;
                if (device?.Item.ItemConfiguration?.ItemConfigParameters) {
                    device?.Item.ItemConfiguration?.ItemConfigParameters.map((itemConfigParameter) => {
                        if (itemConfigParameter.type === "COMPONENT" && itemConfigParameter.componentNumber && device?.Components) {
                            componentNumberPin[`${itemConfigParameter.componentNumber}`] = {};
                            componentNumberPin[`${itemConfigParameter.componentNumber}`][itemConfigParameter.Parameter.name] =
                                itemConfigParameter.pins;
                            device.Components.map((component) => {
                                if (component.componentNumber === itemConfigParameter.componentNumber) {
                                    componentIdPin[component.id] = {};
                                    componentIdPin[component.id][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                                }
                            });
                            if (readComponentState === ``) {
                                readComponentState = `
	StaticJsonDocument<1024> componentPinDoc;   // Document for storing pin configurations
    deserializeJson(componentPinDoc, componentPinString);`;
                            }
                            readComponentState += `
		pinJsonArray = componentPinDoc[components[${itemConfigParameter.componentNumber - 1}]]["${itemConfigParameter.Parameter.name}"].as<JsonArray>();
        if (!pinJsonArray.isNull() && pinJsonArray.size() > 0) {
            const int arraySize = pinJsonArray.size();
            int pins[arraySize];
    
            for (int i = 0; i < arraySize; ++i) {
                pins[i] = pinJsonArray[i].as<int>();
            }
    
            // Populate the stateDoc with the read state
            stateDoc[components[${itemConfigParameter.componentNumber - 1}]]["${itemConfigParameter.Parameter.name}"] = ${itemConfigParameter.Parameter.name}Read(pins);
        }`;
                        }
                        else if (itemConfigParameter.type === "DEVICE") {
                            devicePin[itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                            if (readDeviceState === ``) {
                                readDeviceState = `
	StaticJsonDocument<1024> deviceStateDoc;   // Document for storing pin configurations
	deserializeJson(deviceStateDoc, devicePinString);`;
                            }
                            readDeviceState += `
	deviceStateDoc["${itemConfigParameter.Parameter.name}"] = ${itemConfigParameter.Parameter.name}Read(${itemConfigParameter.pins})`; //${itemConfigParameter.pins} this needs to be c++ array
                        }
                        itemConfigParameter.pins.map((pin) => {
                            if (!pins.includes(pin)) {
                                pins.push(pin);
                            }
                        });
                        if (!parameters.includes(itemConfigParameter.Parameter.name)) {
                            let returnWriteFunction = (0, ctrl_iot_template_1.writeTemplate)(itemConfigParameter.Parameter);
                            writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : "";
                            let returnReadFunction = (0, ctrl_iot_template_1.readTemplate)(itemConfigParameter.Parameter);
                            readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
                            parameters.push(itemConfigParameter?.Parameter?.name);
                        }
                    });
                }
                let componentIds = [];
                device.Components.map((component) => {
                    componentIds.push(component.id);
                });
                generatedConfigCode = configCompiledTemplate({
                    THING_PRIVATE_KEY: device?.ConnectionPolicy?.Certificate?.privateKey,
                    THING_PUBLIC_KEY: device?.ConnectionPolicy?.Certificate?.publicKey,
                    THING_ROOT_CA_CERT: caCertificate,
                    THING_CERTIFICATE_PEM: device?.ConnectionPolicy?.Certificate?.certificatePEM,
                    ACCESS_TOKEN: device?.ConnectionPolicy?.Certificate?.accessToken,
                    AWS_ENDPOINT: "a23rx5u5pkz1pd-ats.iot.ap-south-1.amazonaws.com",
                    WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
                    WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
                    THING_ID: device.id,
                    COMPONENT_COUNT: componentIds.length,
                    COMPONENT_ARRAY: componentIds,
                    TOPICS_STRING: JSON.stringify(topics).replace(/"/g, '\\"'),
                    PIN_COUNT: pins.length,
                    PIN_ARRAY: pins,
                    DEVICE_PIN_STRING: JSON.stringify(devicePin).replace(/"/g, '\\"'),
                    COMPONENT_PIN_STRING: JSON.stringify(componentIdPin).replace(/"/g, '\\"'),
                    COMPONENT_NUMBER_PIN_STRING: JSON.stringify(componentNumberPin).replace(/"/g, '\\"'),
                    SERVER_URL: data.serverUrl,
                    OPEN_CURLY_BRACE: "{",
                    CLOSE_CURLY_BRACE: "}",
                    REOF: 'R"EOF(',
                    EOF: ')EOF"',
                    RKEY: 'R"KEY(',
                    KEY: ')KEY"',
                });
                generatedMainCode = mainCompiledTemplate({
                    OTA_REQUEST_FUNCTION: otaRequestFunction,
                    OTA_INITIALIZE_FUNCTION: otaInitializeFunction,
                    OTA_REQUEST_CONDITION: otaRequestCondition,
                    OTA_INITIALIZE_CONDITION: otaInitializeCondition,
                    SYNC_FUNCTION: syncFunction,
                    SYNC_CONDITION: syncCondition,
                    BOOT_FUNCTION: bootFunction,
                    BOOT_FUNCTION_CALL: bootFunctionCall,
                    BLUETOOTH_FUNCTION: bluetoothFunction,
                    BLUETOOTH_CONDITION: bluetoothCondition,
                    TOPIC_FUNCTIONS: topicFunctions,
                    WRITE_FUNCTIONS: writeFunctions,
                    READ_FUNCTIONS: readFunctions,
                    DEVICE_STATE: readDeviceState,
                    COMPONENT_STATE: readComponentState,
                    TOPICS: verifyTopics,
                    WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
                    WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
                    SERVER_IP: data.serverIp || "your_server_ip",
                    SERVER_PORT: data.serverPort || "your_server_port",
                });
                generateUtilsCode = utilsCompiledTemplate({
                    OTA_FUNCTIONS: otaUtilsFunctions,
                    BLUETOOTH_FUNCTIONS: bluetoothUtilsFunctions,
                });
                const configFileName = "./firmwareCode/config.h";
                const mainFileName = "./firmwareCode/main.ino";
                const utilsFileName = "./firmwareCode/utils.h";
                let firmwareList = [
                    { fileName: configFileName, code: generatedConfigCode },
                    { fileName: mainFileName, code: generatedMainCode },
                    { fileName: utilsFileName, code: generateUtilsCode },
                ];
                await uploadFirmwareToS3(firmwareList, deviceId);
            }
        }
    }
    catch (error) {
        //!MANI
        throw {
            httpCode: 500,
            contextCode: 1307,
            error: new Error(`Failed to generate Firmware: ${error}`),
            message: `Failed to generate Firmware: ${error}`,
        };
    }
};
exports.generateArduinoFirmware = generateArduinoFirmware;
const downloadRecentFirmwareCode = async (deviceId, res) => {
    try {
        // Ensure that s3Bucket and s3Folder are provided in the request
        // Configure AWS SDK
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        // Create a stream for the zip file
        const archive = archiver("zip");
        const zipStream = new stream_1.Stream.PassThrough();
        // Set the response headers for downloading the zip file
        res.attachment(`${deviceId}_firmware.zip`);
        archive.pipe(zipStream).pipe(res);
        const bucket = "acs-iotdata";
        // List objects in the S3 folder
        const s3Objects = await s3.listObjectsV2({ Bucket: bucket, Prefix: deviceId }).promise();
        if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
            throw new Error("No folders found with the specified prefix.");
        }
        // Find the most recent folder
        let recentFiles = [];
        s3Objects.Contents.forEach((e) => {
            recentFiles.push(e);
            if (recentFiles.length > 3) {
                recentFiles = recentFiles.slice(1, 4);
            }
        });
        // Download and add each file to the zip stream
        recentFiles.map(async (recentFile) => {
            if (recentFile && recentFile.Key) {
                const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
                archive.append(fileStream, { name: recentFile.Key });
            }
        });
        archive.finalize();
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1306,
            error: new Error(`Failed to download Firmware: ${err}`),
            message: `Failed to download Firmware: ${err}`,
        };
    }
};
exports.downloadRecentFirmwareCode = downloadRecentFirmwareCode;
const downloadRecentBinFirmware = async (deviceId, res) => {
    try {
        // Ensure that s3Bucket and s3Folder are provided in the request
        // Configure AWS SDK
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        const bucket = "fus-device-firmware";
        // List objects in the S3 folder
        const s3Objects = await s3.listObjectsV2({ Bucket: bucket, Prefix: deviceId }).promise();
        if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
            throw new Error("No folders found with the specified prefix.");
        }
        let key = s3Objects.Contents[s3Objects.Contents.length - 1].Key;
        if (!key)
            throw new Error("Firmware key not available.");
        // Find the most recent folder
        const fileStream = s3.getObject({ Bucket: bucket, Key: key }).createReadStream();
        const fileMetaData = await s3.headObject({ Bucket: bucket, Key: key }).promise();
        // Set content type for the response
        res.setHeader("Content-Type", "application/octet-stream");
        // Set content disposition to attachment to force download
        res.setHeader("Content-Disposition", `attachment; filename="${key}"`);
        res.setHeader("Content-Length", fileMetaData.ContentLength);
        res.setHeader("Content-Type", fileMetaData.ContentType);
        // Pipe the S3 stream to the response object (client)
        fileStream.pipe(res);
        // Handle any errors
        fileStream.on("error", (err) => {
            throw err;
        });
        // Handle stream end
        fileStream.on("end", () => {
            serverLogger_1.serverLogger.info(`Firmware Bin Download Success: ${key}`);
        });
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1306,
            error: new Error(`Failed to download Firmware: ${err}`),
            message: `Failed to download Firmware: ${err}`,
        };
    }
};
exports.downloadRecentBinFirmware = downloadRecentBinFirmware;
async function uploadFirmwareToS3(firmwares, deviceId) {
    try {
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        let now = Date.now();
        return Promise.all(firmwares.map(async (firmware) => {
            const firmwareKey = `${deviceId}/${now}/${firmware.fileName}`;
            // Convert the firmware code string to a Buffer
            let firmwareBuffer;
            let bucketName;
            //to upload firmare files (config.h, utils.h, main.ino)
            if (firmware.code) {
                firmwareBuffer = Buffer.from(firmware.code, "utf-8");
                bucketName = "acs-iotdata";
            }
            //to upload firmare bin files (main.ino.bin)
            else {
                firmwareBuffer = fs.createReadStream(firmware.fileName);
                bucketName = "fus-device-firmware";
            }
            // Write the firmware code to a binary (bin) file
            const params = {
                Bucket: bucketName,
                Key: firmwareKey,
                Body: firmwareBuffer,
                ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
            };
            const uploadResult = await s3.upload(params).promise();
            const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
            return { fileName: firmware.fileName, url: s3ObjectUrl };
        }));
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1305,
            error: new Error(`Failed to upload Firmware: ${err}`),
            message: `Failed to upload Firmware: ${err}`,
        };
    }
}
exports.uploadFirmwareToS3 = uploadFirmwareToS3;
async function uploadBinFirmwareToS3(filePath, deviceId) {
    try {
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        const bucketName = "fus-device-firmware";
        let now = Date.now();
        let filePathVariables = filePath.split("/");
        let fileName = filePathVariables[filePathVariables.length - 1];
        if (fileName === "") {
            fileName = filePathVariables[filePathVariables.length - 2];
        }
        const firmwareKey = `${deviceId}/${now}/${fileName}`;
        // Convert the firmware code string to a Buffer
        // fs.createReadStream(filePath);
        const firmwareBuffer = fs.createReadStream(filePath);
        // Write the firmware code to a binary (bin) file
        const params = {
            Bucket: bucketName,
            Key: firmwareKey,
            Body: firmwareBuffer,
            ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
        };
        const uploadResult = await s3.upload(params).promise();
        const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
        return { fileName: fileName, url: s3ObjectUrl };
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1305,
            error: new Error(`Failed to upload Firmware: ${err}`),
            message: `Failed to upload Firmware: ${err}`,
        };
    }
}
exports.uploadBinFirmwareToS3 = uploadBinFirmwareToS3;
async function uploadCertificatesToS3(firmwares, deviceId, type) {
    try {
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        let now = Date.now();
        return Promise.all(firmwares.map(async (firmware) => {
            if (firmware.fileName && firmware.code) {
                const firmwareKey = `${deviceId}/${type}/${firmware.fileName}`;
                const bucketName = "test-certificates-zigbee";
                // Convert the firmware code string to a Buffer
                let firmwareBuffer = Buffer.from(firmware.code, "utf-8");
                const params = {
                    Bucket: bucketName,
                    Key: firmwareKey,
                    Body: firmwareBuffer,
                    ContentType: "application/octet-stream", // Adjust the content type based on your firmware code
                };
                const uploadResult = await s3.upload(params).promise();
                const s3ObjectUrl = `https://${bucketName}.s3.amazonaws.com/${firmwareKey}`;
                return { fileName: firmware.fileName, url: s3ObjectUrl };
            }
            else {
                throw new Error("Invalid Filename or Data sent in payload.");
            }
        }));
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1305,
            error: new Error(`Failed to upload Firmware: ${err}`),
            message: `Failed to upload Firmware: ${err}`,
        };
    }
}
exports.uploadCertificatesToS3 = uploadCertificatesToS3;
const getFirmwareAuthToken = async (deviceId) => {
    try {
        // Ensure that s3Bucket and s3Folder are provided in the request
        // Configure AWS SDK
        let device = await (0, services_1.srvcDeviceReadFirst)({
            where: { id: deviceId },
            include: {
                ConnectionPolicy: {
                    include: {
                        Certificate: {
                            select: {
                                accessToken: true,
                            },
                        },
                    },
                },
            },
        });
        if (!device.ConnectionPolicy.Certificate.accessToken)
            throw new Error("Invalid Access Token, Device does not have an Access Token Available.");
        return device?.ConnectionPolicy?.Certificate?.accessToken;
    }
    catch (err) {
        throw {
            httpCode: 500,
            contextCode: 1306,
            error: new Error(`Failed to download Firmware: ${err}`),
            message: `Failed to download Firmware: ${err}`,
        };
    }
};
exports.getFirmwareAuthToken = getFirmwareAuthToken;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFxQjZCO0FBQzdCLG1FQVdpQztBQUNqQyw4Q0FBb0Q7QUFHcEQsNERBQW9DO0FBQ3BDLHFDQUE2QjtBQUM3QixtQ0FBZ0M7QUFDaEMsMENBQTBEO0FBRTFELHVFQUFvRTtBQUNwRSxrREFBMEQ7QUFFMUQsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQXNCSCxNQUFNLHdCQUF3QixHQUFHLENBQUMsR0FBVyxFQUFFLEVBQUU7SUFDaEQsSUFBSSxVQUFVLEdBQWEsRUFBRSxDQUFDO0lBQzlCLElBQUksT0FBTyxHQUFHLEtBQUssQ0FBQztJQUNwQixJQUFJLEdBQUcsQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUN6QixPQUFPLEdBQUcsSUFBSSxDQUFDO1FBQ2YsR0FBRyxHQUFHLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDdkIsSUFBSSxVQUFVLEdBQUcsQ0FBQyxDQUFDO1FBQ25CLElBQUksUUFBUSxHQUFHLENBQUMsQ0FBQztRQUNqQixJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7UUFDZCxJQUFJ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