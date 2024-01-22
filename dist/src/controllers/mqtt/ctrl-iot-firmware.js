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
const mainTemplate = (0, ctrl_iot_fileTemplate_1.mainFileTemplate)();
const configTemplate = (0, ctrl_iot_fileTemplate_1.configFileTemplate)();
const utilsTemplate = (0, ctrl_iot_fileTemplate_1.utilsFileTemplate)();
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
const generateArduinoFirmware = async (req) => {
    try {
        let generatedConfigCode, generatedMainCode, generateUtilsCode;
        const configCompiledTemplate = handlebars_1.default.compile(configTemplate);
        const mainCompiledTemplate = handlebars_1.default.compile(mainTemplate);
        const utilsCompiledTemplate = handlebars_1.default.compile(utilsTemplate);
        if (req.params.deviceId) {
            let device = await prisma_1.mongo.device.findUnique({
                where: {
                    id: req.params.deviceId,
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
            let messagingPolicies = await prisma_1.mongo.messagingPolicy.findMany({
                where: {
                    communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
                },
                select: {
                    topic: true,
                    Parameters: true,
                },
            });
            let topicFunction = ``;
            let topicCondition = ``;
            let topicObject = {};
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
                    topicObject[topicName] = messagingPolicy.topic.replace("@{deviceId}", device?.id || "");
                    if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot" && topicName !== "lock") {
                        topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                    }
                }
                else if (messagingPolicy.topic.includes("@{groupName}") && device?.id) {
                    let thingGroups = await (0, ctrl_iot_thing_1.listThingGroupsForThing)(device?.id);
                    if (thingGroups.thingGroups) {
                        thingGroups.thingGroups.forEach((thingGroup) => {
                            topicName = splitTopic[3] === "" ? thingGroup.groupName || "" : splitTopic[3];
                            topicObject[topicName] = messagingPolicy.topic.replace("@{groupName}", thingGroup.groupName || "");
                            if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot" && topicName !== "lock") {
                                topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                            }
                        });
                    }
                }
                else {
                    topicName = splitTopic[3] === "" ? "device" : splitTopic[3];
                    topicObject[topicName] = messagingPolicy.topic;
                    if (topicName !== "sync" && topicName !== "otarequest" && topicName !== "otainitialize" && topicName !== "otavalidate" && topicName !== "publish" && topicName !== "publishboot" && topicName !== "lock") {
                        topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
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
                WIFI_PASSWORD: req.body.wifiPassword || "Demo_Password",
                WIFI_SSID: req.body.ssid || "Demo_Wifi_SSID",
                THING_ID: device.id,
                COMPONENT_COUNT: componentArray.length,
                COMPONENT_ARRAY: componentArray,
                TOPICS_STRING: JSON.stringify(topicObject).replace(/"/g, '\\"'),
                PIN_COUNT: pinArray.length,
                PIN_ARRAY: pinArray,
                DEVICE_PIN_STRING: JSON.stringify(devicePinObject).replace(/"/g, '\\"'),
                COMPONENT_PIN_STRING: JSON.stringify(componentPinObject).replace(/"/g, '\\"'),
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
        }
        else {
            generatedConfigCode = configCompiledTemplate({
                THING_PRIVATE_KEY: req.body.privateKey,
                THING_CERTIFICATE_PEM: req.body.certification,
                THING_ROOT_CA_CERT: req.body.caCertificate,
                AWS_ENDPOINT: req.body.awsEndPoint,
                WIFI_PASSWORD: req.body.wifiPassword,
                WIFI_SSID: req.body.ssid,
                THING_GROUP_NAME: req.body.thingGroupName,
                THING_TYPE_NAME: req.body.thingTypeName,
                THING_ID: req.body.thingId,
            });
            generatedMainCode = mainCompiledTemplate({});
            generateUtilsCode = utilsCompiledTemplate({});
        }
        const configFileName = "./firmwareCode/config.h";
        const mainFileName = "./firmwareCode/main.ino";
        const utilsFileName = "./firmwareCode/utils.h";
        let firmwareList = [
            { fileName: configFileName, code: generatedConfigCode },
            { fileName: mainFileName, code: generatedMainCode },
            { fileName: utilsFileName, code: generateUtilsCode },
        ];
        await uploadFirmwareToS3(firmwareList, req.params.deviceId);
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
    const bucketName = "acs-iotdata";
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFBNFA7QUFDNVAsbUVBQWtHO0FBQ2xHLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFFcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQyxxREFBMkQ7QUFFM0QsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sWUFBWSxHQUFHLElBQUEsd0NBQWdCLEdBQUUsQ0FBQztBQUV4QyxNQUFNLGNBQWMsR0FBRyxJQUFBLDBDQUFrQixHQUFFLENBQUM7QUFFNUMsTUFBTSxhQUFhLEdBQUcsSUFBQSx5Q0FBaUIsR0FBRSxDQUFDO0FBRTFDOzs7Ozs7Ozs7O0dBVUc7QUFDSSxNQUFNLHVCQUF1QixHQUFHLEtBQUssRUFBRSxHQUFZLEVBQUUsRUFBRTtJQUM3RCxJQUFJLENBQUM7UUFDSixJQUFJLG1CQUFtQixFQUFFLGlCQUFpQixFQUFFLGlCQUFpQixDQUFDO1FBQzlELE1BQU0sc0JBQXNCLEdBQUcsb0JBQVUsQ0FBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDbEUsTUFBTSxvQkFBb0IsR0FBRyxvQkFBVSxDQUFDLE9BQU8sQ0FBQyxZQUFZLENBQUMsQ0FBQztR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