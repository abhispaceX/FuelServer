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
exports.uploadFirmwareToS3 = exports.downloadRecentFirmware = exports.generateArduinoFirmware = void 0;
const fs = __importStar(require("fs")); // Use promises interface
const ctrl_iot_template_1 = require("./ctrl-iot-template");
const ctrl_iot_fileTemplate_1 = require("./ctrl-iot-fileTemplate");
const prisma_1 = require("../../data/prisma");
const handlebars_1 = __importDefault(require("handlebars"));
const aws_sdk_1 = require("aws-sdk");
const stream_1 = require("stream");
const action_1 = require("../api/action");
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
    let parameterActualName = l[1].slice(2, -1);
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
    let jsonPayload = payloadformat.stringList[1].split('"payload": ');
    let { stringList, isArray } = bracketMatchingAlgorithm(jsonPayload[1].slice(0, -1));
    let inputTypes = [];
    for (let i of stringList) {
        let d = {};
        let list2 = i.split(",");
        for (let j = 0; j < list2.length; j++) {
            if (j === 0) {
                list2[j] = list2[j].trim() + '}';
            }
            else if (j == list2.length - 1) {
                list2[j] = '{' + list2[j].trim();
            }
            else {
                list2[j] = '{' + list2[j].trim() + '}';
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
                    if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot") {
                        let condition = '';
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
                            componentNumberPin[`${itemConfigParameter.componentNumber}`][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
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
const downloadRecentFirmware = async (deviceId, res) => {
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
        recentFiles.map((recentFile) => {
            if (recentFile && recentFile.Key) {
                const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
                archive.append(fileStream, { name: recentFile.Key });
            }
        });
        // Finalize the zip file
        archive.finalize();
    }
    catch (err) {
        //throw res.status(400).json({ error: err, data: null });
        //!MANI
        throw {
            httpCode: 500,
            contextCode: 1306,
            error: new Error(`Failed to download Firmware: ${err}`),
            message: `Failed to download Firmware: ${err}`,
        };
    }
};
exports.downloadRecentFirmware = downloadRecentFirmware;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFBMlE7QUFDM1EsbUVBQXNTO0FBQ3RTLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFDcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUdoQywwQ0FBMEQ7QUFFMUQsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQXNCSCxNQUFNLHdCQUF3QixHQUFHLENBQUMsR0FBVyxFQUFFLEVBQUU7SUFDN0MsSUFBSSxVQUFVLEdBQWEsRUFBRSxDQUFBO0lBQ2hDLElBQUksT0FBTyxHQUFHLEtBQUssQ0FBQTtJQUNoQixJQUFHLEdBQUcsQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixPQUFPLEdBQUcsSUFBSSxDQUFBO1FBQ1IsR0FBRyxHQUFHLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDdEIsSUFBSSxVQUFVLEdBQUcsQ0FBQyxDQUFDO1FBQ25CLElBQUksUUFBUSxHQUFHLENBQUMsQ0FBQztRQUNqQixJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7UUFDZCxJQUFJLE1BQU0sR0FBRyxDQUFDLENBQUE7UUFDZCxJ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