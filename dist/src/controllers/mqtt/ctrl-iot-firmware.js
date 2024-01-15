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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pb3QtZmlybXdhcmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvbXF0dC9jdHJsLWlvdC1maXJtd2FyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFFQSwyREFBK087QUFDL08sbUVBQWtHO0FBQ2xHLDhDQUFvRDtBQUVwRCw0REFBb0M7QUFFcEMscUNBQTZCO0FBQzdCLG1DQUFnQztBQUNoQyxxREFBMkQ7QUFFM0QsSUFBSSxRQUFRLEdBQUcsT0FBTyxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBRW5DLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO0FBRXpDLGlEQUFpRDtBQUNqRCxvQkFBVSxDQUFDLGNBQWMsQ0FBQyxLQUFLLEVBQUUsVUFBVSxLQUFhO0lBQ3ZELE9BQU8sSUFBSSxvQkFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN6QyxDQUFDLENBQUMsQ0FBQztBQUVILE1BQU0sWUFBWSxHQUFHLElBQUEsd0NBQWdCLEdBQUUsQ0FBQztBQUV4QyxNQUFNLGNBQWMsR0FBRyxJQUFBLDBDQUFrQixHQUFFLENBQUM7QUFFNUMsTUFBTSxhQUFhLEdBQUcsSUFBQSx5Q0FBaUIsR0FBRSxDQUFDO0FBRTFDOzs7Ozs7Ozs7O0dBVUc7QUFDSSxNQUFNLHVCQUF1QixHQUFHLEtBQUssRUFBRSxHQUFZLEVBQUUsRUFBRTtJQUM3RCxJQUFJLENBQUM7UUFDSixJQUFJLG1CQUFtQixFQUFFLGlCQUFpQixFQUFFLGlCQUFpQixDQUFDO1FBQzlELE1BQU0sc0JBQXNCLEdBQUcsb0JBQVUsQ0FBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDbEUsTUFBTSxvQkFBb0IsR0FBRyxvQkFBVSxDQUFDLE9BQU8sQ0FBQyxZQUFZLENBQUMsQ0FBQztRQUM5RCxNQUFNLHFCQUFxQixHQUFHLG9CQUFVLENBQUMsT0FBTyxDQUFDLGFBQWEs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