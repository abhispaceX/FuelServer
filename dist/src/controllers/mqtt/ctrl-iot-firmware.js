"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFirmwareToS3 = exports.downloadRecentFirmware = exports.generateArduinoFirmware = void 0;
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
                if (messagingPolicy.topic.includes("{deviceId}")) {
                    topicName = splitTopic[3] === "" ? "device" : splitTopic[3];
                    topicObject[topicName] = messagingPolicy.topic.replace("{deviceId}", device?.id || "");
                    topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                }
                else if (messagingPolicy.topic.includes("{groupName}") && device?.id) {
                    let thingGroups = await (0, ctrl_iot_thing_1.listThingGroupsForThing)(device?.id);
                    if (thingGroups.thingGroups) {
                        thingGroups.thingGroups.forEach((thingGroup) => {
                            topicName = splitTopic[3] === "" ? thingGroup.groupName || "" : splitTopic[3];
                            topicObject[topicName] = messagingPolicy.topic.replace("{groupName}", thingGroup.groupName || "");
                            topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                        });
                    }
                }
                else {
                    topicName = splitTopic[3] === "" ? "device" : splitTopic[3];
                    topicObject[topicName] = messagingPolicy.topic;
                    topicCondition += (0, ctrl_iot_template_1.topicConditionTemplate)(topicName);
                }
                topicFunction += (0, ctrl_iot_template_1.topicTemplate)(topicName, condition);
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
                    let paramRead = ``;
                    if (itemConfigParameter.type === "COMPONENT" && itemConfigParameter.componentNumber) {
                        let componentId = componentArray[itemConfigParameter.componentNumber || 0];
                        if (!componentPinObject[componentId])
                            componentPinObject[componentId] = {};
                        componentPinObject[componentId][itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                        componentState += (0, ctrl_iot_template_1.componentReadFunction)(itemConfigParameter.Parameter.name, itemConfigParameter.componentNumber);
                    }
                    else {
                        devicePinObject[itemConfigParameter.Parameter.name] = itemConfigParameter.pins;
                        deviceState += (0, ctrl_iot_template_1.deviceReadFunction)(itemConfigParameter.Parameter.name);
                    }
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
                COMPONENT_COUNT: device.Item.ItemConfiguration?.componentCount,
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
                OTA_FUNCTION: (0, ctrl_iot_template_1.otaTemplate)(),
                SYNC_FUNCTION: (0, ctrl_iot_template_1.syncTemplate)(),
                BOOT_FUNCTION: (0, ctrl_iot_template_1.bootTemplate)(),
                LOCK_FUNCTION: (0, ctrl_iot_template_1.lockTemplate)(),
                TOPIC_FUNCTIONS: topicFunction,
                WRITE_FUNCTIONS: writeFunctions,
                READ_FUNCTIONS: readFunctions,
                PIN_FUNCTION: (0, ctrl_iot_template_1.getPinsTemplate)(),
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
        const recentFile = s3Objects.Contents?.reduce((prev, current) => {
            let prevTime = prev?.LastModified || 0;
            let currentTime = current?.LastModified || 0;
            return prevTime > currentTime ? prev : current;
        });
        // Download and add each file to the zip stream
        // let folders = s3Objects.Contents?.map((e, i) => {return {key: e.Key, lastModified: e.LastModified?.getTime()}})
        // let mostRecentFolder =
        if (recentFile && recentFile.Key) {
            const fileStream = s3.getObject({ Bucket: bucket, Key: recentFile.Key }).createReadStream();
            archive.append(fileStream, { name: recentFile.Key });
        }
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSwyREFBK087QUFDL08sbUVBQWtHO0FBQ2xHLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFFcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQyxxREFBMkQ7QUFFM0QsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sWUFBWSxHQUFHLElBQUEsd0NBQWdCLEdBQUUsQ0FBQztBQUV4QyxNQUFNLGNBQWMsR0FBRyxJQUFBLDBDQUFrQixHQUFFLENBQUM7QUFFNUMsTUFBTSxhQUFhLEdBQUcsSUFBQSx5Q0FBaUIsR0FBRSxDQUFDO0FBRTFDOzs7Ozs7Ozs7O0dBVUc7QUFDSSxNQUFNLHVCQUF1QixHQUFHLEtBQUssRUFBRSxHQUFZLEVBQUUsRUFBRTtJQUM3RCxJQUFJO1FBQ0gsSUFBSSxtQkFBbUIsRUFBRSxpQkFBaUIsRUFBRSxpQkFBaUIsQ0FBQztRQUM5RCxNQUFNLHNCQUFzQixHQUFHLG9CQUFVLENBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQ2xFLE1BQU0sb0JBQW9CLEdBQUcsb0JBQVUsQ0FBQyxPQUFPLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDOUQsTUFBTSxxQkFBcUIsR0FBRyxvQkFBVSxDQUFDLE9BQU8sQ0FBQyxhQUFhLENBQUMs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