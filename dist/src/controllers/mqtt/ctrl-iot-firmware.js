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
exports.uploadBinFirmwareToS3 = exports.uploadFirmwareToS3 = exports.downloadRecentFirmware = exports.generateArduinoFirmware = void 0;
const fs = __importStar(require("fs")); // Use promises interface
const ctrl_iot_template_1 = require("./ctrl-iot-template");
const ctrl_iot_fileTemplate_1 = require("./ctrl-iot-fileTemplate");
const prisma_1 = require("../../data/prisma");
const handlebars_1 = __importDefault(require("handlebars"));
const aws_sdk_1 = require("aws-sdk");
const stream_1 = require("stream");
const ctrl_iot_thing_1 = require("./ctrl-iot-thing");
var archiver = require("archiver");
const caCertificate = process.env.CACERT;
// Register a custom helper to output raw content
handlebars_1.default.registerHelper("raw", function (value) {
    return new handlebars_1.default.SafeString(value);
});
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
            let mainTemplate = (0, ctrl_iot_fileTemplate_1.mainMqttFileTemplate)();
            let configTemplate = (0, ctrl_iot_fileTemplate_1.configMqttFileTemplate)();
            let utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsMqttFileTemplate)();
            if (device?.ConnectionPolicy?.communicationType === "WEBSOCKET") {
                mainTemplate = (0, ctrl_iot_fileTemplate_1.mainWebSocketFileTemplate)();
                configTemplate = (0, ctrl_iot_fileTemplate_1.configWebSocketFileTemplate)();
                utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsWebSocketFileTemplate)();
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
            let topicFunction = ``;
            let topicCondition = ``;
            let topicObject = {};
            let topicPublish = ``;
            for (let messagingPolicy of messagingPolicies) {
                let condition = ``;
                for (let parameter of messagingPolicy.Parameters) {
                    let parameterType = "";
                    if (parameter.type == "BOOLEAN") {
                        parameterType = "bool";
                    }
                    else if (parameter.type == "INTEGER" || parameter.type == "INTEGER_RANGE") {
                        parameterType = "int";
                    }
                    else if (parameter.type == "FLOAT" || parameter.type == "FLOAT_RANGE") {
                        parameterType = "float";
                    }
                    else if (parameter.type == "STRING" || parameter.type == "ARRAY") {
                        parameterType = "string";
                    }
                    else if (parameter.type == "JSON") {
                        parameterType = "JsonObject";
                    }
                    let returnCondition = (0, ctrl_iot_template_1.conditionTemplate)(parameter, parameterType);
                    condition += returnCondition != undefined ? returnCondition : "";
                }
                let splitTopic = messagingPolicy.topic.split("/");
                splitTopic[3] = splitTopic.slice(3).join("");
                let topicName = "";
                if (messagingPolicy.topic.includes("@{deviceId}")) {
                    topicName = splitTopic[3] === "" ? "device" : splitTopic[3];
                    if (messagingPolicy.commandType !== "PUBLISH") {
                        topicObject[topicName] = messagingPolicy.topic.replace("@{deviceId}", device?.id || "");
                        if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
                            topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                        }
                    }
                    else {
                        topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic.replace("@{deviceId}", device?.id || "")}"`;
                    }
                }
                else if (messagingPolicy.topic.includes("@{groupName}") && device?.id) {
                    let thingGroups = await (0, ctrl_iot_thing_1.listThingGroupsForThing)(device?.id);
                    if (thingGroups.thingGroups) {
                        thingGroups.thingGroups.forEach((thingGroup) => {
                            topicName = splitTopic[3] === "" ? thingGroup.groupName || "" : splitTopic[3];
                            if (messagingPolicy.commandType !== "PUBLISH") {
                                topicObject[topicName] = messagingPolicy.topic.replace("@{groupName}", thingGroup.groupName || "");
                                if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
                                    topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                                }
                            }
                            else {
                                topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic.replace("@{groupName}", thingGroup.groupName || "")}"`;
                            }
                        });
                    }
                }
                else {
                    topicName = splitTopic[3] === "" ? "device" : splitTopic[3];
                    if (messagingPolicy.commandType !== "PUBLISH") {
                        topicObject[topicName] = messagingPolicy.topic;
                        if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "lock") {
                            topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                        }
                    }
                    else {
                        topicPublish += `\nconst String ${topicName} = "${messagingPolicy.topic}"`;
                    }
                }
                if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot" && topicName !== "lock") {
                    topicFunction += (0, ctrl_iot_template_1.topicTemplate)(topicName, condition);
                }
            }
            let componentArray = [];
            if (device?.Components) {
                for (let component of device.Components) {
                    componentArray.push(component?.id);
                }
            }
            let writeFunctions = ``;
            let readFunctions = ``;
            let pinArray = [];
            let componentPinObject = {};
            let devicePinObject = {};
            let deviceState = ``;
            let componentState = ``;
            if (device?.Item?.ItemConfiguration?.ItemConfigParameters) {
                device?.Item?.ItemConfiguration.ItemConfigParameters.forEach((itemConfigParameter) => {
                    if (itemConfigParameter.type === "COMPONENT" && itemConfigParameter.componentNumber) {
                        let componentId = componentArray[itemConfigParameter.componentNumber - 1 || 0];
                        if (!componentPinObject[componentId])
                            componentPinObject[componentId] = {};
                        componentPinObject[componentId][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                        componentState += (0, ctrl_iot_template_1.componentReadFunction)(itemConfigParameter.Parameter.name, (itemConfigParameter.componentNumber) - 1);
                    }
                    else {
                        devicePinObject[itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                        deviceState += (0, ctrl_iot_template_1.deviceReadFunction)(itemConfigParameter.Parameter.name);
                    }
                    itemConfigParameter.pins.map((pin) => {
                        if (!pinArray.includes(pin)) {
                            pinArray.push(pin);
                        }
                    });
                    let returnWriteFunction = (0, ctrl_iot_template_1.writeTemplate)(itemConfigParameter.Parameter);
                    writeFunctions += returnWriteFunction != undefined ? returnWriteFunction : "";
                    let returnReadFunction = (0, ctrl_iot_template_1.readTemplate)(itemConfigParameter.Parameter);
                    readFunctions += returnReadFunction != undefined ? returnReadFunction : "";
                });
            }
            if (!device?.Item?.ItemType) {
                throw new Error("Item doesn't have Item type for item: " + device?.Item?.id);
            }
            generatedConfigCode = configCompiledTemplate({
                THING_PRIVATE_KEY: device?.ConnectionPolicy?.Certificate?.privateKey,
                THING_PUBLIC_KEY: device?.ConnectionPolicy?.Certificate?.publicKey,
                THING_ROOT_CA_CERT: caCertificate,
                THING_CERTIFICATE_PEM: device?.ConnectionPolicy?.Certificate?.certificatePEM,
                AWS_ENDPOINT: "a23rx5u5pkz1pd-ats.iot.ap-south-1.amazonaws.com",
                WIFI_PASSWORD: data.wifiPassword || "Demo_Password",
                WIFI_SSID: data.ssid || "Demo_Wifi_SSID",
                THING_ID: device.id,
                COMPONENT_COUNT: componentArray.length,
                COMPONENT_ARRAY: componentArray,
                TOPICS_STRING: JSON.stringify(topicObject).replace(/"/g, '\\"'),
                PIN_COUNT: pinArray.length,
                PIN_ARRAY: pinArray,
                DEVICE_PIN_STRING: JSON.stringify(devicePinObject).replace(/"/g, '\\"'),
                COMPONENT_PIN_STRING: JSON.stringify(componentPinObject).replace(/"/g, '\\"'),
                TOPICS_PUBLISH: topicPublish,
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
                TOPIC_FUNCTIONS: topicFunction,
                WRITE_FUNCTIONS: writeFunctions,
                READ_FUNCTIONS: readFunctions,
                DEVICE_STATE: deviceState,
                COMPONENT_STATE: componentState,
                TOPICS: topicCondition,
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
    catch (error) {
        console.error("An error occurred:", error);
        throw error;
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
        throw res.status(400).json({ error: err, data: null });
    }
};
exports.downloadRecentFirmware = downloadRecentFirmware;
async function uploadFirmwareToS3(firmwares, deviceId) {
    const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
    const bucketName = "acs-iotdata";
    let now = Date.now();
    return Promise.all(firmwares.map(async (firmware) => {
        const firmwareKey = `${deviceId}/${now}/${firmware.fileName}`;
        // Convert the firmware code string to a Buffer
        const firmwareBuffer = Buffer.from(firmware.code, "utf-8");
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
exports.uploadFirmwareToS3 = uploadFirmwareToS3;
async function uploadBinFirmwareToS3(fileName, deviceId) {
    const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
    const bucketName = "fus-device-firmware";
    let now = Date.now();
    const firmwareKey = `${deviceId}/${now}/${fileName}`;
    // Convert the firmware code string to a Buffer
    fs.createReadStream(fileName);
    const firmwareBuffer = fs.createReadStream(fileName);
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
exports.uploadBinFirmwareToS3 = uploadBinFirmwareToS3;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFBNFA7QUFDNVAsbUVBQWtNO0FBQ2xNLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFDcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQyxxREFBMkQ7QUFFM0QsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQW9CSDs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSx1QkFBdUIsR0FBRyxLQUFLLEVBQUUsSUFBbUMsRUFBRSxRQUFnQixFQUFFLEVBQUU7SUFDdEcsSUFBSSxDQUFDO1FBQ0osSUFBSSxRQUFRLEVBQUUsQ0FBQztZQUNkLElBQUksTUFBTSxHQUFHLE1BQU0sY0FBSyxDQUFDLE1BQU0sQ0FBQyxVQUFVLENBQUM7Z0JBQzFDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsUUFBUTtpQkFDWjtnQkFDRCxPQUFPLEVBQUU7b0JBQ1IsZ0JBQWdCLEVBQUU7d0JBQ2pCLE9BQU8sRUFBRTs0QkFDUixXQUFXLEVBQUUsSUFBSTt5QkFDakI7cUJBQ0Q7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLE9BQU8sRUFBRTs0QkFDUixRQUFRLEVBQUUsSUFBSTs0QkFDZCxpQkFBaUIsRUFBRTtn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