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
exports.getFirmwareAuthToken = exports.uploadBinFirmwareToS3 = exports.uploadFirmwareToS3 = exports.downloadRecentBinFirmware = exports.downloadRecentFirmwareCode = exports.generateArduinoFirmware = void 0;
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
    if (!jsonPayload[1]) {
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
            if (list3[1].startsWith("@")) {
                let { componentType, componentName, componentValue } = getComponentState(list3, device);
                d["componentType"] = componentType;
                d["componentName"] = componentName;
                d["componentValue"] = componentValue;
            }
            else if (list3[1].startsWith("$")) {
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
                            topics[topicName] = messagingPolicy.topic.replace("@{deviceId}", device.id);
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