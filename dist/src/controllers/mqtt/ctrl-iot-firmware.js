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
const generateArduinoFirmware = async (data, deviceId) => {
    try {
        let generatedConfigCode, generatedMainCode, generateUtilsCode;
        const configCompiledTemplate = handlebars_1.default.compile(configTemplate);
        const mainCompiledTemplate = handlebars_1.default.compile(mainTemplate);
        const utilsCompiledTemplate = handlebars_1.default.compile(utilsTemplate);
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
        else if ("privateKey" in data) { //! Check if this logic is ok later.
            generatedConfigCode = configCompiledTemplate({
                THING_PRIVATE_KEY: data.privateKey,
                THING_CERTIFICATE_PEM: data.certification,
                THING_ROOT_CA_CERT: data.caCertificate,
                AWS_ENDPOINT: data.awsEndPoint,
                WIFI_PASSWORD: data.wifiPassword,
                WIFI_SSID: data.ssid,
                THING_GROUP_NAME: data.thingGroupName,
                THING_TYPE_NAME: data.thingTypeName,
                THING_ID: data.thingId,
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
        await uploadFirmwareToS3(firmwareList, deviceId); //! Check what happens when deviceId is null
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVDQUF5QixDQUFDLHlCQUF5QjtBQUVuRCwyREFBNFA7QUFDNVAsbUVBQWtHO0FBQ2xHLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFDcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQyxxREFBMkQ7QUFFM0QsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQW1CSCxNQUFNLFlBQVksR0FBRyxJQUFBLHdDQUFnQixHQUFFLENBQUM7QUFFeEMsTUFBTSxjQUFjLEdBQUcsSUFBQSwwQ0FBa0IsR0FBRSxDQUFDO0FBRTVDLE1BQU0sYUFBYSxHQUFHLElBQUEseUNBQWlCLEdBQUUsQ0FBQztBQUUxQzs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSx1QkFBdUIsR0FBRyxLQUFLLEVBQUUsSUFBNEQsRUFBRSxRQUFpQixFQUFFLEVBQUU7SUFDaEksSUFBSSxDQUFDO1FBQ0osSUFBSSxtQkFBbUIsRUFBRSxpQkFBaUIsRUFBRSxpQkFBaUIsQ0FBQztRQUM5RCxNQUFNLHNCQUFzQixHQUFHLG9CQUFVLENBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQ2xFLE1BQU0sb0JBQW9CLEdBQUcsb0JBQVUsQ0FBQyxPQUFPLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDOUQsTUFBTSxxQkFBcUIsR0FBRyxvQkFBVSxDQUFDLE9BQU8sQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUVoRSxJQUFJLFFBQVEsRUFBRSxDQUFDO1lBQ2QsSUFBSSxNQUFNLEdBQUcsTUFBTSxjQUFLLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQztnQkFDMUMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxRQUFRO2lCQUNaO2dCQUNELE9BQU8sRUFBRTtvQkFDUixnQkFBZ0IsRUFBRTt3QkFDakIsT0FBTyxFQUFFOzRCQUNSLFdBQVcsRUFBRSxJQUFJO3lCQUNqQjtxQkFDRDtvQkFDRCxJQUFJLEVBQUU7d0JBQ0wsT0FBTyxFQUFFOzRCQUNSLFFBQVEsRUFBRSxJQUFJOzRCQUNkLGlCQUFpQixFQUFFO2dDQUNsQixNQUFNLEVBQUU7b0NBQ1AsY0FBYyxFQUFFLElBQUk7b0NBQ3BCLG9CQUFvQixFQUFFO3dDQUNyQixPQUFPLEVBQUU7NENBQ1IsU0FBUyxFQUFFLElBQUk7eUNBQ2Y7cUNBQ0Q7aUNBQ0Q7NkJBQ0Q7eUJBQ0Q7cUJBQ0Q7b0JBQ0QsVUFBVSxFQUFFLElBQUk7aUJBQ2hCO2FBQ0QsQ0FBQyxDQUFDO1lBRUgsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLGNBQUssQ0FBQyxlQUFlLENBQUMsUUFBUSxDQUFDO2dCQUM1RCxLQUFLLEVBQUU7b0JBQ04scUJBQXFCLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixFQUFFLHFCQUFxQjtpQkFDdEU7Z0JBQ0QsTUFBTSxFQUFFO29CQUNQLEtBQUssRUFBRSxJQUFJO29CQUNYLFVBQVUsRUFBRSxJQUFJO2lCQUNoQjthQUNELENBQUMsQ0FBQztZQUVILElBQUksYUFBYSxHQUFHLEVBQUUsQ0FBQztZQUN2QixJQUFJLGNBQWMsR0FBRyxFQUFFLENBQUM7WUFDeEIsSUFBSSxXQUFXLEdBQVEsRUFBRSxDQUFDO1lBRTFCLEtBQUssSUFBSSxlQUFlLElBQUksaUJBQWlCLEVBQUUsQ0FBQztnQkFDL0MsSUFBSSxTQUFTLEdBQUcsRUFBRSxDQUFDO2dCQUNuQixLQUFLLElBQUksU0FBUyxJQUFJLGVBQWUsQ0FBQyxVQUFVLEVBQUUsQ0FBQztvQkFDbEQsSUFBSSxhQUFhLEdBQUcsRUFBRSxDQUFDO29CQUN2QixJQUFJLFNBQVMsQ0FBQyxJQUFJLElBQUksU0FBUyxFQUFFLENBQUM7d0JBQ2pDLGFBQWEsR0FBRyxNQUFNLENBQUM7b0JBQ3hCLENBQUM7eUJBQU0sSUFBSSxTQUFTLENBQUMsSUFBSSxJQUFJLFNBQVMsSUFBSSxTQUFTLENBQUMsSUFBSSxJQUFJLGVBQWUsRUFBRSxDQUFDO3dCQUM3RSxhQUFhLEdBQUcsS0FBSyxDQUFDO29CQUN2QixDQUFDO3lCQUFNLElBQUksU0FBUyxDQUFDLElBQUksSUFBSSxPQUFPLElBQUksU0FBUyxDQUFDLElBQUksSUFBSSxhQUFhLEVBQUUsQ0FBQzt3QkFDekUsYUFBYSxHQUFHLE9BQU8sQ0FBQztvQkFDekIsQ0FBQzt5QkFBTSxJQUFJLFNBQVMsQ0FBQyxJQUFJLElBQUksUUFBUSxJQUFJLFNBQVMsQ0FBQyxJQUFJLElBQUksT0FBTyxFQUFFLENBQUM7d0JBQ3BFLGFBQWEsR0FBRyxRQUFRLENBQUM7b0JBQzFCLENBQUM7eUJBQU0sSUFBSSxTQUFTLENBQUMsSUFBSSxJQUFJLE1BQU0sRUFBRSxDQUFDO3dCQUNyQyxhQUFhLEdBQUcsWUFBWSxDQUFDO29CQUM5QixDQUFDO29CQUNELElBQUksZUFBZSxHQUFHLElBQUEscUNBQWlCLEVBQUMsU0FBUyxFQUFFLGFBQWEsQ0FBQyxDQUFDO29CQUNsRSxTQUFTLElBQUksZUFBZSxJQUFJLFNBQVMsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7Z0JBQ2xFLENBQUM7Z0JBQ0QsSUFBSSxVQUFVLEdBQUcsZUFBZSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQ2xELFVBQVUsQ0FBQyxDQUFDLENBQUMsR0FBRyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztnQkFDN0MsSUFBSSxTQUFTLEdBQVcsRUFBRSxDQUFDO2dCQUMzQixJQUFJLGVBQWUsQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLGFBQWEsQ0FBQyxFQUFFLENBQUM7b0JBQ25ELFNBQVMsR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLEtBQUcsRUFBRSxDQUFBLENBQUMsQ0FBQSxRQUFRLENBQUEsQ0FBQyxDQUFBLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDdEQsV0FBVyxDQUFDLFNBQVMsQ0FBQyxHQUFHLGVBQWUsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLGFBQWEsRUFBRSxNQUFNLEVBQUUsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO29CQUN4RixJQUFHLFNBQVMsS0FBSyxNQUFNLElBQUksU0FBUyxLQUFLLFlBQVksSUFBSSxTQUFTLEtBQUssZUFBZSxJQUFJLFNBQVMsS0FBSyxhQUFhLElBQUksU0FBUyxLQUFLLFNBQVMsSUFBSSxTQUFTLEtBQUssYUFBYSxJQUFJLFNBQVMsS0FBSyxNQUFNLEVBQUUsQ0FBQzt3QkFDek0sY0FBYyxJQUFJLElBQUEsMENBQXNCLEVBQUMsU0FBUyxDQUFDLENBQUM7b0JBQ3JELENBQUM7Z0JBQ0YsQ0FBQztxQkFBTSxJQUFJLGVBQWUsQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLGNBQWMsQ0FBQyxJQUFJLE1BQU0sRUFBRSxFQUFFLEVBQUUsQ0FBQztvQkFDekUsSUFBSSxXQUFXLEdBQUcsTUFBTSxJQUFBLHdDQUF1QixFQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsQ0FBQztvQkFDNUQsSUFBSSxXQUFXLENBQUMsV0FBVyxFQUFFLENBQUM7d0JBQzdCLFdBQVcsQ0FBQyxXQUFXLENBQUMsT0FBTyxDQUFDLENBQUMsVUFBVSxFQUFFLEVBQUU7NEJBQzlDLFNBQVMsR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLEtBQUcsRUFBRSxDQUFBLENBQUMsQ0FBQSxVQUFVLENBQUMsU0FBUyxJQUFFLEVBQUUsQ0FBQSxDQUFDLENBQUEsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDOzRCQUN0RSxXQUFXLENBQUMsU0FBUyxDQUFDLEdBQUcsZUFBZSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsY0FBYyxFQUFFLFVBQVUsQ0FBQyxTQUFTLElBQUksRUFBRSxDQUFDLENBQUM7NEJBQ25HLElBQUcsU0FBUyxLQUFLLE1BQU0sSUFBSSxTQUFTLEtBQUssWUFBWSxJQUFJLFNBQVMsS0FBSyxlQUFlLElBQUksU0FBUyxLQUFLLGFBQWEsSUFBSSxTQUFTLEtBQUssU0FBUyxJQUFJLFNBQVMsS0FBSyxhQUFhLElBQUksU0FBUyxLQUFLLE1BQU0sRUFBRSxDQUFDO2dDQUN6TSxjQUFjLElBQUksSUFBQSwwQ0FBc0IsRUFBQyxTQUFTLENBQUMsQ0FBQzs0QkFDckQsQ0FBQzt3QkFDRixDQUFDLENBQUMsQ0FBQztvQkFDSixDQUFDO2dCQUNGLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxTQUFTLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxLQUFHLEVBQUUsQ0FBQSxDQUFDLENBQUEsUUFBUSxDQUFBLENBQUMsQ0FBQSxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQ3RELFdBQVcsQ0FBQyxTQUFTLENBQUMsR0FBRyxlQUFlLENBQUMsS0FBSyxDQUFDO29CQUMvQyxJQUFHLFNBQVMsS0FBSyxNQUFNLElBQUksU0FBUyxLQUFLLFlBQVksSUFBSSxTQUFTLEtBQUssZUFBZSxJQUFJLFNBQVMsS0FBSyxhQUFhLElBQUksU0FBUyxLQUFLLFNBQVMsSUFBSSxTQUFTLEtBQUssYUFBYSxJQUFJLFNBQVMsS0FBSyxNQUFNLEVBQUUsQ0FBQzt3QkFDek0sY0FBYyxJQUFJLElBQUEsMENBQXNCLEVBQUMsU0FBUyxDQUFDLENBQUM7b0JBQ25ELENBQUM7Z0JBQ0osQ0FBQztnQkFDRCxJQUFHLFNBQVMsS0FBSyxNQUFNLElBQUksU0FBUyxLQUFLLFlBQVksSUFBSSxTQUFTLEtBQUssZUFBZSxJQUFJLFNBQVMsS0FBSyxhQUFhLElBQUksU0FBUyxLQUFLLFNBQVMsSUFBSSxTQUFTLEtBQUssYUFBYSxJQUFJLFNBQVMsS0FBSyxNQUFNLEVBQUUsQ0FBQztvQkFDek0sYUFBYSxJQUFJLElBQUEsaUNBQWEsRUFBQyxTQUFTLEVBQUUsU0FBUyxDQUFDLENBQUE7Z0JBQ3JELENBQUM7WUFDRixDQUFDO1lBRUQsSUFBSSxjQUFjLEdBQWEsRUFBRSxDQUFDO1lBQ2xDLElBQUksTUFBTSxFQUFFLFVBQVUsRUFBRSxDQUFDO2dCQUN4QixLQUFLLElBQUksU0FBUyxJQUFJLE1BQU0sQ0FBQyxVQUFVLEVBQUUsQ0FBQztvQkFDekMsY0FBYyxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUUsRUFBRSxDQUFDLENBQUM7Z0JBQ3BDLENBQUM7WUFDRixDQUFDO1lBRUQsSUFBSSxjQUFjLEdBQUcsRUFBRSxDQUFDO1lBQ3hCLElBQUksYUFBYSxHQUFHLEVBQUUsQ0FBQztZQUN2QixJQUFJLFFBQVEsR0FBYSxFQUFFLENBQUM7WUFDNUIsSUFBSSxrQkFBa0IsR0FBUSxFQUFFLENBQUM7WUFDakMsSUFBSSxlQUFlLEdBQVEsRUFBRSxDQUFDO1lBQzlCLElBQUksV0FBVyxHQUFHLEVBQUUsQ0FBQztZQUNyQixJQUFJLGNBQWMsR0FBRyxFQUFFLENBQUM7WUFDeEIsSUFBSSxNQUFNLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLG9CQUFvQixFQUFFLENBQUM7Z0JBQzNELE1BQU0sRUFBRSxJQUFJLEVBQUUsaUJBQWlCLENBQUMsb0JBQW9CLENBQUMsT0FBTyxDQUFDLENBQUMsbUJBQW1CLEVBQUUsRUFBRTtvQkFDcEYsSUFBRyxtQkFBbUIsQ0FBQyxJQUFJLEtBQUssV0FBVyxJQUFJLG1CQUFtQixDQUFDLGVBQWUsRUFBQyxDQUFDO3dCQUNuRixJQUFJLFdBQVcsR0FBRyxjQUFjLENBQUMsbUJBQW1CLENBQUMsZUFBZSxHQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQzt3QkFDN0UsSUFBRyxDQUFDLGtCQUFrQixDQUFDLFdBQVcsQ0FBQzs0QkFBRSxrQkFBa0IsQ0FBQyxXQUFXLENBQUMsR0FBRyxFQUFFLENBQUM7d0JBQzFFLGtCQUFrQixDQUFDLFdBQVcsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyxtQkFBbUIsQ0FBQyxJQUFJLENBQUM7d0JBQy9GLGNBQWMsSUFBSSxJQUFBLHlDQUFxQixFQUFDLG1CQUFtQixDQUFDLFNBQVMsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxtQkFBbUIsQ0FBQyxlQUFlLENBQUMsR0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDdEgsQ0FBQzt5QkFDSSxDQUFDO3dCQUNMLGVBQWUsQ0FBQyxtQkFBbUIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEdBQUcsbUJBQW1CLENBQUMsSUFBSSxDQUFDO3dCQUMvRSxXQUFXLElBQUksSUFBQSxzQ0FBa0IsRUFBQyxtQkFBbUIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUM7b0JBQ3ZFLENBQUM7b0JBQ0QsbUJBQW1CLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO3dCQUNwQyxJQUFHLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDOzRCQUM1QixRQUFRLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO3dCQUNwQixDQUFDO29CQUNGLENBQUMsQ0FBQyxDQUFBO29CQUNGLElBQUksbUJBQW1CLEdBQUcsSUFBQSxpQ0FBYSxFQUFDLG1CQUFtQixDQUFDLFNBQVMsQ0FBQyxDQUFDO29CQUN2RSxjQUFjLElBQUksbUJBQW1CLElBQUksU0FBUyxDQUFDLENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFBO29CQUM3RSxJQUFJLGtCQUFrQixHQUFHLElBQUEsZ0NBQVksRUFBQyxtQkFBbUIsQ0FBQyxTQUFTLENBQUMsQ0FBQztvQkFDckUsYUFBYSxJQUFJLGtCQUFrQixJQUFJLFNBQVMsQ0FBQyxDQUFDLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDNUUsQ0FBQyxDQUFDLENBQUM7WUFDSixDQUFDO1lBRUQsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLENBQUM7Z0JBQzdCLE1BQU0sSUFBSSxLQUFLLENBQUMsd0NBQXdDLEdBQUcsTUFBTSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztZQUM5RSxDQUFDO1lBRUQsbUJBQW1CLEdBQUcsc0JBQXNCLENBQUM7Z0JBQzVDLGlCQUFpQixFQUFFLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxXQUFXLEVBQUUsVUFBVTtnQkFDcEUsZ0JBQWdCLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixFQUFFLFdBQVcsRUFBRSxTQUFTO2dCQUNsRSxrQkFBa0IsRUFBRSxhQUFhO2dCQUNqQyxxQkFBcUIsRUFBRSxNQUFNLEVBQUUsZ0JBQWdCLEVBQUUsV0FBVyxFQUFFLGNBQWM7Z0JBQzVFLFlBQVksRUFBRSxpREFBaUQ7Z0JBQy9ELGFBQWEsRUFBRSxJQUFJLENBQUMsWUFBWSxJQUFJLGVBQWU7Z0JBQ25ELFNBQVMsRUFBRSxJQUFJLENBQUMsSUFBSSxJQUFJLGdCQUFnQjtnQkFDeEMsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2dCQUNuQixlQUFlLEVBQUUsY0FBYyxDQUFDLE1BQU07Z0JBQ3RDLGVBQWUsRUFBRSxjQUFjO2dCQUMvQixhQUFhLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxPQUFPLENBQUMsSUFBSSxFQUFFLEtBQUssQ0FBQztnQkFDL0QsU0FBUyxFQUFFLFFBQVEsQ0FBQyxNQUFNO2dCQUMxQixTQUFTLEVBQUUsUUFBUTtnQkFDbkIsaUJBQWlCLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxlQUFlLENBQUMsQ0FBQyxPQUFPLENBQUMsSUFBSSxFQUFFLEtBQUssQ0FBQztnQkFDdkUsb0JBQW9CLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxJQUFJLEVBQUUsS0FBSyxDQUFDO2dCQUM3RSxnQkFBZ0IsRUFBRSxHQUFHO2dCQUNyQixpQkFBaUIsRUFBRSxHQUFHO2dCQUN0QixJQUFJLEVBQUUsUUFBUTtnQkFDZCxHQUFHLEVBQUUsT0FBTztnQkFDWixJQUFJLEVBQUUsUUFBUTtnQkFDZCxHQUFHLEVBQUUsT0FBTzthQUNaLENBQUMsQ0FBQztZQUVILGlCQUFpQixHQUFHLG9CQUFvQixDQUFDO2dCQUN4QyxvQkFBb0IsRUFBRSxJQUFBLHNDQUFrQixHQUFFO2dCQUMxQyx1QkFBdUIsRUFBRSxJQUFBLHlDQUFxQixHQUFFO2dCQUNoRCxhQUFhLEVBQUUsSUFBQSxnQ0FBWSxHQUFFO2dCQUM3QixhQUFhLEVBQUUsSUFBQSxnQ0FBWSxHQUFFO2dCQUM3QixhQUFhLEVBQUUsSUFBQSxnQ0FBWSxHQUFFO2dCQUM3QixlQUFlLEVBQUUsYUFBYTtnQkFDOUIsZUFBZSxFQUFFLGNBQWM7Z0JBQy9CLGNBQWMsRUFBRSxhQUFhO2dCQUM3QixZQUFZLEVBQUUsV0FBVztnQkFDekIsZUFBZSxFQUFFLGNBQWM7Z0JBQy9CLE1BQU0sRUFBRSxjQUFjO2FBQ3RCLENBQUMsQ0FBQztZQUVILGlCQUFpQixHQUFHLHFCQUFxQixDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQy9DLENBQUM7YUFBTSxJQUFHLFlBQVksSUFBSSxJQUFJLEVBQUUsQ0FBQyxDQUFDLG9DQUFvQztZQUNyRSxtQkFBbUIsR0FBRyxzQkFBc0IsQ0FBQztnQkFDNUMsaUJBQWlCLEVBQUUsSUFBSSxDQUFDLFVBQVU7Z0JBQ2xDLHFCQUFxQixFQUFFLElBQUksQ0FBQyxhQUFhO2dCQUN6QyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsYUFBYTtnQkFDdEMsWUFBWSxFQUFFLElBQUksQ0FBQyxXQUFXO2dCQUM5QixhQUFhLEVBQUUsSUFBSSxDQUFDLFlBQVk7Z0JBQ2hDLFNBQVMsRUFBRSxJQUFJLENBQUMsSUFBSTtnQkFDcEIsZ0JBQWdCLEVBQUUsSUFBSSxDQUFDLGNBQWM7Z0JBQ3JDLGVBQWUsRUFBRSxJQUFJLENBQUMsYUFBYTtnQkFDbkMsUUFBUSxFQUFFLElBQUksQ0FBQyxPQUFPO2FBQ3RCLENBQUMsQ0FBQztZQUNILGlCQUFpQixHQUFHLG9CQUFvQixDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQzdDLGlCQUFpQixHQUFHLHFCQUFxQixDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQy9DLENBQUM7UUFDRCxNQUFNLGNBQWMsR0FBRyx5QkFBeUIsQ0FBQztRQUNqRCxNQUFNLFlBQVksR0FBRyx5QkFBeUIsQ0FBQztRQUMvQyxNQUFNLGFBQWEsR0FBRyx3QkFBd0IsQ0FBQztRQUMvQyxJQUFJLFlBQVksR0FBRztZQUNsQixFQUFFLFFBQVEsRUFBRSxjQUFjLEVBQUUsSUFBSSxFQUFFLG1CQUFtQixFQUFFO1lBQ3ZELEVBQUUsUUFBUSxFQUFFLFlBQVksRUFBRSxJQUFJLEVBQUUsaUJBQWlCLEVBQUU7WUFDbkQsRUFBRSxRQUFRLEVBQUUsYUFBYSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRTtTQUNwRCxDQUFDO1FBQ0YsTUFBTSxrQkFBa0IsQ0FBQyxZQUFZLEVBQUUsUUFBUyxDQUFDLENBQUMsQ0FBQyw0Q0FBNEM7SUFDaEcsQ0FBQztJQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7UUFDaEIsT0FBTyxDQUFDLEtBQUssQ0FBQyxvQkFBb0IsRUFBRSxLQUFLLENBQUMsQ0FBQztRQUMzQyxNQUFNLEtBQUssQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDLENBQUM7QUFsTlcsUUFBQSx1QkFBdUIsMkJBa05sQztBQUVLLE1BQU0sc0JBQXNCLEdBQUcsS0FBSyxFQUFFLFFBQWdCLEVBQUUsR0FBUSxFQUFFLEVBQUU7SUFDMUUsSUFBSSxDQUFDO1FBQ0osZ0VBQWdFO1FBQ2hFLG9CQUFvQjtRQUNwQixNQUFNLEVBQUUsR0FBRyxJQUFJLFlBQUUsQ0FBQyxFQUFFLE1BQU0sRUFBRSxZQUFZLEVBQUUsQ0FBQyxDQUFDO1FBRTVDLG1DQUFtQztRQUNuQyxNQUFNLE9BQU8sR0FBRyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDaEMsTUFBTSxTQUFTLEdBQUcsSUFBSSxlQUFNLENBQUMsV0FBVyxFQUFFLENBQUM7UUFFM0Msd0RBQXdEO1FBQ3hELEdBQUcsQ0FBQyxVQUFVLENBQUMsR0FBRyxRQUFRLGVBQWUsQ0FBQyxDQUFDO1FBQzNDLE9BQU8sQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ2xDLE1BQU0sTUFBTSxHQUFHLGFBQWEsQ0FBQztRQUM3QixnQ0FBZ0M7UUFDaEMsTUFBTSxTQUFTLEdBQUcsTUFBTSxFQUFFLENBQUMsYUFBYSxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUFFLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUN6RixJQUFJLENBQUMsU0FBUyxDQUFDLFFBQVEsSUFBSSxTQUFTLENBQUMsUUFBUSxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUM1RCxNQUFNLElBQUksS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7UUFDaEUsQ0FBQztRQUNELDhCQUE4QjtRQUM5QixJQUFJLFdBQVcsR0FBUSxFQUFFLENBQUM7UUFDMUIsU0FBUyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNyQyxXQUFXLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3BCLElBQUcsV0FBVyxDQUFDLE1BQU0sR0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDekIsV0FBVyxHQUFHLFdBQVcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQ3JDLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQTtRQUNGLCtDQUErQztRQUMvQyxrSEFBa0g7UUFDbEgseUJBQXlCO1FBQ3pCLFdBQVcsQ0FBQyxHQUFHLENBQUMsQ0FBQyxVQUFlLEVBQUUsRUFBRTtZQUNuQyxJQUFJLFVBQVUsSUFBSSxVQUFVLENBQUMsR0FBRyxFQUFFLENBQUM7Z0JBQ2xDLE1BQU0sVUFBVSxHQUFHLEVBQUUsQ0FBQyxTQUFTLENBQUMsRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxVQUFVLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO2dCQUM1RixPQUFPLENBQUMsTUFBTSxDQUFDLFVBQVUsRUFBRSxFQUFFLElBQUksRUFBRSxVQUFVLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQztZQUN0RCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUE7UUFDRix3QkFBd0I7UUFDeEIsT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO0lBQ3BCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7SUFDeEQsQ0FBQztBQUNGLENBQUMsQ0FBQztBQXpDVyxRQUFBLHNCQUFzQiwwQkF5Q2pDO0FBRUssS0FBSyxVQUFVLGtCQUFrQixDQUFDLFNBQTRDLEVBQUUsUUFBZ0I7SUFDdEcsTUFBTSxFQUFFLEdBQUcsSUFBSSxZQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQztJQUM1QyxNQUFNLFVBQVUsR0FBRyxhQUFhLENBQUM7SUFDakMsSUFBSSxHQUFHLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO0lBQ3JCLE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FDakIsU0FBUyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsUUFBUSxFQUFFLEVBQUU7UUFDaEMsTUFBTSxXQUFXLEdBQUcsR0FBRyxRQUFRLElBQUksR0FBRyxJQUFJLFFBQVEsQ0FBQyxRQUFRLEVBQUUsQ0FBQztRQUM5RCwrQ0FBK0M7UUFDL0MsTUFBTSxjQUFjLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxFQUFFLE9BQU8sQ0FBQyxDQUFDO1FBQzNELGlEQUFpRDtRQUNqRCxNQUFNLE1BQU0sR0FBRztZQUNkLE1BQU0sRUFBRSxVQUFVO1lBQ2xCLEdBQUcsRUFBRSxXQUFXO1lBQ2hCLElBQUksRUFBRSxjQUFjO1lBQ3BCLFdBQVcsRUFBRSwwQkFBMEIsRUFBRSxzREFBc0Q7U0FDL0YsQ0FBQztRQUNGLE1BQU0sWUFBWSxHQUFHLE1BQU0sRUFBRSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUN2RCxNQUFNLFdBQVcsR0FBRyxXQUFXLFVBQVUscUJBQXFCLFdBQVcsRUFBRSxDQUFDO1FBQzVFLE9BQU8sRUFBRSxRQUFRLEVBQUUsUUFBUSxDQUFDLFFBQVEsRUFBRSxHQUFHLEVBQUUsV0FBVyxFQUFFLENBQUM7SUFDMUQsQ0FBQyxDQUFDLENBQ0YsQ0FBQztBQUNILENBQUM7QUFyQkQsZ0RBcUJDO0FBRU0sS0FBSyxVQUFVLHFCQUFxQixDQUFDLFFBQWdCLEVBQUUsUUFBZ0I7SUFDN0UsTUFBTSxFQUFFLEdBQUcsSUFBSSxZQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQztJQUM1QyxNQUFNLFVBQVUsR0FBRyxhQUFhLENBQUM7SUFDakMsSUFBSSxHQUFHLEdBQUcsSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO0lBQ3JCLE1BQU0sV0FBVyxHQUFHLEdBQUcsUUFBUSxJQUFJLEdBQUcsSUFBSSxRQUFRLEVBQUUsQ0FBQztJQUNyRCwrQ0FBK0M7SUFDL0MsRUFBRSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzlCLE1BQU0sY0FBYyxHQUFHLEVBQUUsQ0FBQyxnQkFBZ0IsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUNyRCxpREFBaUQ7SUFDakQsTUFBTSxNQUFNLEdBQUc7UUFDZCxNQUFNLEVBQUUsVUFBVTtRQUNsQixHQUFHLEVBQUUsV0FBVztRQUNoQixJQUFJLEVBQUUsY0FBYztRQUNwQixXQUFXLEVBQUUsMEJBQTBCLEVBQUUsc0RBQXNEO0tBQy9GLENBQUM7SUFDRixNQUFNLFlBQVksR0FBRyxNQUFNLEVBQUUsQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsT0FBTyxFQUFFLENBQUM7SUFDdkQsTUFBTSxXQUFXLEdBQUcsV0FBVyxVQUFVLHFCQUFxQixXQUFXLEVBQUUsQ0FBQztJQUM1RSxPQUFPLEVBQUUsUUFBUSxFQUFFLFFBQVEsRUFBRSxHQUFHLEVBQUUsV0FBVyxFQUFFLENBQUM7QUFDakQsQ0FBQztBQWxCRCxzREFrQkMifQ==