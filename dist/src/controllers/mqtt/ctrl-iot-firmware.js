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
                messagingPolicies.map((messagingPolicy) => {
                    let splitTopic = messagingPolicy.topic.split("/");
                    let topicName = splitTopic.slice(3).join("");
                    if (messagingPolicy.topic.includes("@{deviceId}") && messagingPolicy.commandType !== "PUBLISH") {
                        topicName = topicName === "" ? "device" : topicName;
                        if (device?.id) {
                            topics[topicName] = messagingPolicy.topic.replace("@{deviceId}", device.id);
                        }
                    }
                    if (topicName !== "sync" &&
                        topicName !== "otarequest" &&
                        topicName !== "otainitialize" &&
                        topicName !== "lock" &&
                        topicName !== "otavalidate" &&
                        topicName !== "publish" &&
                        topicName !== "publishboot" &&
                        topicName !== "bluetooth") {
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
                    OTA_REQUEST_FUNCTION: (0, ctrl_iot_template_1.otaRequestTemplate)(),
                    OTA_INITIALIZE_FUNCTION: (0, ctrl_iot_template_1.otaInitializeTemplate)(),
                    SYNC_FUNCTION: (0, ctrl_iot_template_1.syncTemplate)(),
                    BOOT_FUNCTION: (0, ctrl_iot_template_1.bootTemplate)(),
                    LOCK_FUNCTION: (0, ctrl_iot_template_1.lockTemplate)(),
                    BLUETOOTH_FUNCTION: (0, ctrl_iot_template_1.bluetoothTemplate)(),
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
                generateUtilsCode = utilsCompiledTemplate({});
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
        // let folders = s3Objects.Contents?.map((e, i) => {return {key: e.Key, lastModified: e.LastModified?.getTime()}})
        // let mostRecentFolder =
        recentFiles.map(async (recentFile) => {
            if (recentFile && recentFile.Key) {
                const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
                const fileMetaData = await s3.headObject({ Bucket: bucket, Key: recentFile.Key }).promise();
                // Set content type for the response
                res.setHeader("Content-Type", "application/octet-stream");
                // Set content disposition to attachment to force download
                res.setHeader("Content-Disposition", `attachment; filename="${recentFile.Key}"`);
                res.setHeader("Content-Length", fileMetaData.ContentLength);
                res.setHeader("Content-Type", fileMetaData.ContentType);
                archive.append(fileStream, { name: recentFile.Key });
            }
        });
        // Finalize the zip file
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFlNkI7QUFDN0IsbUVBV2lDO0FBQ2pDLDhDQUFvRDtBQUdwRCw0REFBb0M7QUFDcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQywwQ0FBMEQ7QUFFMUQsdUVBQW9FO0FBQ3BFLGtEQUEwRDtBQUUxRCxJQUFJLFFBQVEsR0FBRyxPQUFPLENBQUMsVUFBVSxDQUFDLENBQUM7QUFFbkMsTUFBTSxhQUFhLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUM7QUFFekMsaURBQWlEO0FBQ2pELG9CQUFVLENBQUMsY0FBYyxDQUFDLEtBQUssRUFBRSxVQUFVLEtBQWE7SUFDdkQsT0FBTyxJQUFJLG9CQUFVLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3pDLENBQUMsQ0FBQyxDQUFDO0FBc0JILE1BQU0sd0JBQXdCLEdBQUcsQ0FBQyxHQUFXLEVBQUUsRUFBRTtJQUNoRCxJQUFJLFVBQVUsR0FBYSxFQUFFLENBQUM7SUFDOUIsSUFBSSxPQUFPLEdBQUcsS0FBSyxDQUFDO0lBQ3BCLElBQUksR0FBRyxDQUFDLFVBQVUsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQ3pCLE9BQU8sR0FBRyxJQUFJLENBQUM7UUFDZixHQUFHLEdBQUcsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN2QixJQUFJLFVBQVUsR0FBRyxDQUFDLENBQUM7UUFDbkIsSUFBSSxRQUFRLEdBQUcsQ0FBQyxDQUFDO1FBQ2pCLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztRQUNkLElBQUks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