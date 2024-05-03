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
exports.handleDeviceUpdate = exports.deProvisionDevice = exports.provisionDevice = exports.handleDeviceCreateMany = exports.handleDeviceCreate = exports.sha256 = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
const ctrl_iot_policy_1 = require("../mqtt/ctrl-iot-policy");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../../data/prisma");
const crypto = __importStar(require("crypto"));
const action_1 = require("./action");
const ctrl_iot_firmware_1 = require("../mqtt/ctrl-iot-firmware");
function sha256(data) {
    const hash = crypto.createHash("sha256");
    hash.update(data);
    return hash.digest("hex");
}
exports.sha256 = sha256;
async function handleDeviceCreate(data, organizationId) {
    try {
        data = {
            deviceName: data.deviceName,
            projectId: data.projectId,
            itemId: data.itemId,
            serialNumber: data.serialNumber,
            metadata: data.metadata,
            locationId: data.locationId,
        };
        const { device, item, project, vendor, components, connectionPolicy, certificate } = await prisma_1.mongo.$transaction(async (transaction) => {
            let item = await (0, services_1.srvcItemReadById)(data.itemId);
            if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
                throw new Error("Invalid Item Id, No Item Found. A Device Must be Associated with a Item.");
            if (data.locationId) {
                let location = await (0, services_1.srvcLocationReadById)(data.locationId);
                if (!location) {
                    throw new Error("Invalid Location id, This Location Does not exist. Create one.");
                }
            }
            let vendor = await (0, services_1.srvcVendorReadById)(item.ItemType?.vendorId);
            let project = await (0, services_1.srvcProjectReadById)(data.projectId);
            if (!project) {
                throw new Error("Invalid Project Id, No Project Found. A Device Must be Associated with a Project");
            }
            let device = await (0, services_1.srvcDeviceCreate)({
                data: {
                    deviceName: data.deviceName,
                    projectId: data.projectId,
                    organizationId: organizationId,
                    serialNumber: data.serialNumber,
                    metadata: data.metadata,
                    deviceStatus: "INACTIVE",
                    itemId: item.id,
                    locationId: data.locationId,
                    deviceState: {
                        deviceName: data.deviceName,
                        serialNumber: data.serialNumber,
                        itemCode: item?.itemCode,
                        version: item.itemVersion,
                        itemName: item.name,
                        vendor: vendor?.name,
                    },
                },
            }, transaction);
            let componentCreateData = [];
            let componentCount = item.ItemConfiguration?.componentCount ? item.ItemConfiguration?.componentCount : 1;
            for (let i = 0; i < componentCount; i++) {
                componentCreateData.push({
                    componentNumber: i + 1,
                    deviceId: device.id,
                });
            }
            let components = await (0, services_1.srvcComponentCreateMany)({ data: componentCreateData }, transaction);
            let awsCertificate = await (0, ctrl_iot_thing_1.createCertificate)(true);
            let connectionString = `/${item.CommunicationPolicy.protocol.toLowerCase()}/device/${device.id}`;
            let connectionType = () => {
                if (item && item.CommunicationPolicy.protocol === "MQTT")
                    return "MQTT";
                if (item && item.CommunicationPolicy.protocol === "WEBSOCKET")
                    return "WEBSOCKET";
                if (item && (item.CommunicationPolicy.protocol === "HTTP" || item.CommunicationPolicy.protocol === "ZIGBEE"))
                    return "API";
                if (item && item.CommunicationPolicy.protocol === "BLEMESH")
                    return "BLUETOOTH";
            };
            let connectionPolicy = await (0, services_1.srvcConnectionPolicyCreate)({
                data: {
                    connectionString: connectionString,
                    communicationPolicyId: item.communicationPolicyId,
                    shadowName: device.id,
                    communicationType: item.CommunicationPolicy.protocol,
                    connectionType: connectionType(),
                    deviceId: device.id,
                },
            }, transaction);
            if (!connectionPolicy)
                throw new Error("Something went wrong when setting up the connection Policy.");
            const accessToken = jsonwebtoken_1.default.sign({
                deviceId: device.id,
                connectionString: connectionString,
                certificateARN: awsCertificate.certificateArn,
                certificateId: awsCertificate.certificateId,
                certificatePEM: awsCertificate.certificatePem,
                privateKey: awsCertificate.keyPair?.PrivateKey,
                publicKey: awsCertificate.keyPair?.PublicKey,
                connectionPolicyId: connectionPolicy.id,
            }, process.env.AUTH_SECRET);
            let certificate = await (0, services_1.srvcCertificateCreate)({
                data: {
                    certificateARN: awsCertificate.certificateArn,
                    certificateId: awsCertificate.certificateId,
                    certificatePEM: awsCertificate.certificatePem,
                    privateKey: awsCertificate.keyPair?.PrivateKey,
                    publicKey: awsCertificate.keyPair?.PublicKey,
                    connectionPolicyId: connectionPolicy.id,
                    accessToken: accessToken,
                },
            }, transaction);
            let passwordHash = sha256(device.id + process.env.AUTH_SECRET);
            connectionPolicy = await (0, services_1.srvcConnectionPolicyUpdate)({
                where: {
                    id: connectionPolicy.id,
                },
                data: {
                    apiKey: accessToken,
                    authorizerUrl: process.env.AWS_IOT_AUTH_URL,
                    authorizerClientId: device.deviceName,
                    authorizerPassword: passwordHash,
                    authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot-authorizer",
                },
            }, transaction);
            const certificates = [
                {
                    fileName: "caCertificate.pem",
                    code: process.env.CACERT,
                },
                {
                    fileName: "clientCertificate.pem.crt",
                    code: certificate.certificatePEM,
                },
                {
                    fileName: "publicKey.pem.key",
                    code: certificate.publicKey,
                },
                {
                    fileName: "privateKey.pem.key",
                    code: certificate.privateKey,
                },
            ];
            await (0, ctrl_iot_firmware_1.uploadCertificatesToS3)(certificates, device.id, "file");
            return { device, item, project, vendor, components, connectionPolicy, certificate };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
            throw new Error("Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.");
        if (!device && !components) {
            throw new Error("Problem Occured when creating a Device, Try again.");
        }
        (0, services_1.srvcDeviceCache)({ device: device, components: components, vendor: vendor, project: project, connectionPolicy: connectionPolicy }, "CREATE");
        if (components) {
            components.map((component) => {
                (0, services_1.srvcTransactionCacheByObject)(component.Transactions);
            });
        }
        serverLogger_1.serverLogger.info("Device Successfully Generated: " + device.id);
        return { device, components, connectionPolicy, certificate };
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceCreate = handleDeviceCreate;
async function handleDeviceCreateMany(params, organizationId) {
    try {
        let devices = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(params.data.map(async (e) => {
                e = {
                    deviceName: e.deviceName,
                    projectId: e.projectId,
                    itemId: e.itemId,
                    serialNumber: e.serialNumber,
                    metadata: e.metadata,
                    locationId: e.locationId,
                };
                let item = await (0, services_1.srvcItemReadById)(e.itemId);
                if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
                    throw new Error("Invalid Item Id, No Item Found. A Device Must be Associated with a Item.");
                if (e.locationId) {
                    let location = await (0, services_1.srvcLocationReadById)(e.locationId);
                    if (!location) {
                        throw new Error("Invalid Location id, This Location Does not exist. Create one.");
                    }
                }
                let vendor = await (0, services_1.srvcVendorReadById)(item.ItemType?.vendorId);
                let project = await (0, services_1.srvcProjectReadById)(e.projectId);
                if (!project) {
                    throw new Error("Invalid Project Id, No Project Found. A Device Must be Associated with a Project");
                }
                let device = await (0, services_1.srvcDeviceCreate)({
                    data: {
                        deviceName: e.deviceName,
                        projectId: e.projectId,
                        serialNumber: e.serialNumber,
                        metadata: e.metadata,
                        organizationId: organizationId,
                        deviceStatus: "INACTIVE",
                        itemId: item.id,
                        locationId: e.locationId,
                        deviceState: {
                            deviceName: e.deviceName,
                            serialNumber: e.serialNumber,
                            itemCode: item?.itemCode,
                            version: item.itemVersion,
                            itemName: item.name,
                            vendor: vendor?.name,
                        },
                    },
                }, transaction);
                let componentCreateData = [];
                let componentCount = item.ItemConfiguration?.componentCount ? item.ItemConfiguration?.componentCount : 1;
                for (let i = 1; i < componentCount; i++) {
                    componentCreateData.push({
                        componentNumber: i,
                        deviceId: device.id,
                    });
                }
                let components = await (0, services_1.srvcComponentCreateMany)({ data: componentCreateData }, transaction);
                let awsCertificate = await (0, ctrl_iot_thing_1.createCertificate)(true);
                let connectionString = `/${item.CommunicationPolicy.protocol.toLowerCase()}/device/${device.id}`;
                let connectionType = () => {
                    if (item && item.CommunicationPolicy.protocol === "MQTT")
                        return "MQTT";
                    if (item && item.CommunicationPolicy.protocol === "WEBSOCKET")
                        return "WEBSOCKET";
                    if (item && (item.CommunicationPolicy.protocol === "HTTP" || item.CommunicationPolicy.protocol === "ZIGBEE"))
                        return "API";
                    if (item && item.CommunicationPolicy.protocol === "BLEMESH")
                        return "BLUETOOTH";
                };
                let connectionPolicy = await (0, services_1.srvcConnectionPolicyCreate)({
                    data: {
                        connectionString: connectionString,
                        communicationPolicyId: item.communicationPolicyId,
                        shadowName: device.id,
                        communicationType: item.CommunicationPolicy.protocol,
                        connectionType: connectionType(),
                        deviceId: device.id,
                    },
                }, transaction);
                if (!connectionPolicy)
                    throw new Error("Something went wrong when setting up the connection Policy.");
                const accessToken = jsonwebtoken_1.default.sign({
                    deviceId: device.id,
                    connectionString: connectionString,
                    certificateARN: awsCertificate.certificateArn,
                    certificateId: awsCertificate.certificateId,
                    certificatePEM: awsCertificate.certificatePem,
                    privateKey: awsCertificate.keyPair?.PrivateKey,
                    publicKey: awsCertificate.keyPair?.PublicKey,
                    connectionPolicyId: connectionPolicy.id,
                }, process.env.AUTH_SECRET);
                let certificate = await (0, services_1.srvcCertificateCreate)({
                    data: {
                        certificateARN: awsCertificate.certificateArn,
                        certificateId: awsCertificate.certificateId,
                        certificatePEM: awsCertificate.certificatePem,
                        privateKey: awsCertificate.keyPair?.PrivateKey,
                        publicKey: awsCertificate.keyPair?.PublicKey,
                        connectionPolicyId: connectionPolicy.id,
                        accessToken: accessToken,
                    },
                }, transaction);
                let passwordHash = sha256(device.id + process.env.AUTH_SECRET);
                connectionPolicy = await (0, services_1.srvcConnectionPolicyUpdate)({
                    where: {
                        id: connectionPolicy.id,
                    },
                    data: {
                        apiKey: accessToken,
                        authorizerUrl: process.env.AWS_IOT_AUTH_URL,
                        authorizerClientId: device.deviceName,
                        authorizerPassword: passwordHash,
                        authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot-authorizer",
                    },
                }, transaction);
                const certificates = [
                    {
                        fileName: "caCertificate.pem",
                        code: process.env.CACERT,
                    },
                    {
                        fileName: "clientCertificate.pem.crt",
                        code: certificate.certificatePEM,
                    },
                    {
                        fileName: "publicKey.pem.key",
                        code: certificate.publicKey,
                    },
                    {
                        fileName: "privateKey.pem.key",
                        code: certificate.privateKey,
                    },
                ];
                await (0, ctrl_iot_firmware_1.uploadCertificatesToS3)(certificates, device.id, "file");
                if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
                    throw new Error("Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.");
                if (!device && !components) {
                    throw new Error("Problem Occured when creating a Device, Try again.");
                }
                serverLogger_1.serverLogger.info("Device Successfully Generated: " + device.id);
                return { device, components, connectionPolicy, certificate };
            }));
            return resp;
        }, { maxWait: 3000, timeout: 10000 });
        devices.map((device) => {
            if (device.status === "fulfilled") {
                (0, services_1.srvcDeviceCache)({ device: device.value.device, components: device.value.components, connectionPolicy: device.value.connectionPolicy }, "CREATE_MANY");
            }
            else if (device.status === "rejected" && device.reason) {
                device.reason = { message: device.reason.message, stack: device.reason.stack };
            }
            return device;
        });
        return devices;
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceCreateMany = handleDeviceCreateMany;
async function provisionDevice(device) {
    try {
        if (!device) {
            serverLogger_1.serverLogger.error("Invalid Device Id, Device Could not be found.");
            throw new Error("Invalid Device Id, Device Could not be found.");
        }
        let item = await (0, services_1.srvcItemReadById)(device.itemId);
        if (!item) {
            serverLogger_1.serverLogger.error("Invalid Device, Could not find associated Item for this Device.");
            throw new Error("Invalid Device, Could not find associated Item for this Device.");
        }
        if (!device.ConnectionPolicy) {
            serverLogger_1.serverLogger.error("Invalid Device, Could not find associated Connection Policy for this Device.");
            throw new Error("Invalid Device, Could not find associated Connection Policy for this Device.");
        }
        let vendor = await (0, services_1.srvcVendorReadById)(item?.vendorId);
        if (!vendor) {
            serverLogger_1.serverLogger.error("Invalid Vendor Id, could not create a Device Sync Link");
            throw new Error("Invalid Vendor Id, could not create a Device Sync Link");
        }
        let certificate = await (0, services_1.srvcCertificateRead)({ where: { connectionPolicyId: device.ConnectionPolicy.id } });
        if (!certificate || !certificate.certificatePEM || !certificate.certificateARN) {
            if (device?.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("Something went wrong when creating the Device, Invalid Certificate Generation.");
            throw new Error("Something went wrong when creating the Device, Invalid Certificate Generation.");
        }
        await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "IN_PROGRESS" } });
        if (!item || !item.ItemType) {
            if (device?.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("Invalid ItemType. Something went wrong when creating this Item.");
            throw new Error("Invalid ItemType. Something went wrong when creating this Item.");
        }
        if (device.ConnectionPolicy.connectionType === "MQTT") {
            let thing = await (0, ctrl_iot_thing_1.createThing)({
                thingName: device.id,
                thingTypeName: `${item.itemTypeId}`,
                attributes: { projectId: device.projectId, organizationId: vendor.organizationId, itemId: item.id, vendorId: vendor.id },
            });
            if (!thing || !thing.thingName) {
                if (device?.ConnectionPolicy?.connectionString)
                    (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("Something went wrong when creating the Device.");
                throw new Error("Something went wrong when creating the Device.");
            }
            // await registerCertificate({
            // 	certificatePem: certificate.certificatePEM,
            // 	status: "ACTIVE",
            // 	caCertificatePem: process.env.CACERT,
            // });
            await (0, ctrl_iot_thing_1.attachThingPrincipal)({
                thingName: thing.thingName,
                principal: certificate.certificateARN,
            });
            let thingGroups = await (0, ctrl_iot_thing_1.listThingGroups)({});
            let isThingGroupExist = { project: false, item: false };
            if (thingGroups?.thingGroups) {
                for (let thingGroup of thingGroups?.thingGroups) {
                    if (thingGroup?.groupName === `${device.projectId}`) {
                        isThingGroupExist["project"] = true;
                    }
                    if (thingGroup?.groupName === `${item.id}`) {
                        isThingGroupExist["item"] = true;
                    }
                }
            }
            if (isThingGroupExist.item) {
                let {} = await (0, ctrl_iot_thing_1.addThingToThingGroup)(thing.thingName, `${item.id}`);
            }
            if (isThingGroupExist.project) {
                await (0, ctrl_iot_thing_1.addThingToThingGroup)(thing.thingName, `${device.projectId}`);
            }
            await (0, ctrl_iot_policy_1.attachPolicyToDevice)("Test-Policy-ACS", certificate.certificateARN);
            let confUrl = process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id;
            await (0, ctrl_iot_rule_1.createRuleDestination)(confUrl);
            let shadowArn = await (0, ctrl_iot_rule_1.createIoTRuleWithHttpAction)({
                ruleType: "url",
                ruleName: `https_shadow_update_${device.id}`,
                sql: `SELECT * FROM '$aws/things/${device.id}/shadow/update'`,
                url: process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id + "/reported",
                confirmationUrl: confUrl,
                roleArn: "",
            });
            let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(item.communicationPolicyId);
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
                deviceId: device.id,
                operation: {
                    removeQuotes: (string) => {
                        return string;
                    },
                },
            };
            if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
                await Promise.all(communicationPolicy?.Messages.map(async (e) => {
                    if (e.commandType === "PUBLISH" && e.topic && (e.isTopicUnique && !e.payloadCentricTopic)) {
                        let modifiedTopic = (0, action_1.fillPayloadTemplateValues)(e.topic, data).result;
                        modifiedTopic = modifiedTopic.replace("mqtt/device/", "$aws/things/");
                        let arn = await (0, ctrl_iot_rule_1.createIoTRuleWithHttpAction)({
                            ruleType: "url",
                            ruleName: `https_publish_${device.id}_${e.id}`,
                            sql: `SELECT * FROM '${modifiedTopic}'`,
                            url: process.env.FUELSERVERURL + `/hooks/aws/rule/publish/${device.id}/${e.id}`,
                            confirmationUrl: process.env.FUELSERVERURL + `/hooks/aws/rule/publish/${device.id}`,
                            roleArn: "",
                        });
                    }
                }));
            }
            if (communicationPolicy?.payloadCentricTopics && communicationPolicy?.payloadCentricTopics.length > 0) {
                await Promise.all(communicationPolicy?.payloadCentricTopics.map(async (payloadCentricTopic) => {
                    let modifiedTopic = (0, action_1.fillPayloadTemplateValues)(payloadCentricTopic, data).result;
                    if (communicationPolicy?.id) {
                        let arn = await (0, ctrl_iot_rule_1.createIoTRuleWithHttpAction)({
                            ruleType: "url",
                            ruleName: `https_publish_${device.id}_${communicationPolicy.id}_Topic${communicationPolicy.payloadCentricTopics.indexOf(payloadCentricTopic)}`,
                            sql: `SELECT * FROM '${modifiedTopic}'`,
                            url: process.env.FUELSERVERURL + `/hooks/aws/rule/payloadCentric/publish/${device.id}/${communicationPolicy.id}`,
                            confirmationUrl: process.env.FUELSERVERURL + `/hooks/aws/rule/payloadCentric/publish/${device.id}`,
                            roleArn: "",
                        });
                    }
                }));
            }
        }
        let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "COMPLETED" } });
        return updatedDevice;
    }
    catch (err) {
        if (device)
            await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "FAILED" } });
        serverLogger_1.serverLogger.error(err);
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error(err);
        throw err;
    }
}
exports.provisionDevice = provisionDevice;
async function deProvisionDevice(device) {
    try {
        if (!device || !device.ConnectionPolicy)
            throw new Error("Invalid Device.");
        if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            let name = device.ConnectionPolicy?.connectionString;
            if (global.wssDict[name]) {
                let wss = global.wssDict[name];
                wss.close(() => {
                    serverLogger_1.serverLogger.info(`WebSocket Server for ${name} successfully De-Provisioned.`);
                });
                global.wssDict[name] = undefined;
            }
        }
        if (device.ConnectionPolicy.connectionType === "MQTT") {
            const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
            await iotClient.send(new client_iot_1.RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.itemId }));
            await iotClient.send(new client_iot_1.RemoveThingFromThingGroupCommand({ thingName: device.id, thingGroupName: device.projectId }));
            await (0, ctrl_iot_rule_1.deleteIoTRule)(`https_shadow_update_${device.id}`);
            let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(device.Item.communicationPolicyId);
            if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
                await Promise.all(communicationPolicy?.Messages.map(async (e) => {
                    if (e.commandType === "PUBLISH" && e.topic) {
                        await (0, ctrl_iot_rule_1.deleteIoTRule)(`https_publish_${device.id}_${e.id}`);
                    }
                }));
            }
            let nextToken = undefined;
            do {
                const listRulesCommand = new client_iot_1.ListTopicRuleDestinationsCommand({ nextToken: nextToken });
                const listRulesResponse = await iotClient.send(listRulesCommand);
                if (listRulesResponse.destinationSummaries) {
                    const rule = listRulesResponse.destinationSummaries.find((r) => r.httpUrlSummary?.confirmationUrl === process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id);
                    if (rule && rule.arn) {
                        // If the rule is found, get its ARN using the DescribeRuleCommand
                        await iotClient.send(new client_iot_1.DeleteTopicRuleDestinationCommand({ arn: rule.arn }));
                    }
                }
                nextToken = listRulesResponse.nextToken;
            } while (nextToken);
            let certificate = await (0, services_1.srvcCertificateRead)({
                where: { connectionPolicyId: device.ConnectionPolicy?.id },
                select: { certificateARN: true },
            });
            if (certificate && certificate.certificateARN) {
                const detachThingPrincipalCommand = new client_iot_1.DetachThingPrincipalCommand({
                    thingName: device.id,
                    principal: certificate.certificateARN,
                });
                const response = await iotClient.send(detachThingPrincipalCommand);
            }
            await (0, ctrl_iot_thing_1.deleteThing)({ thingName: device.id });
        }
        let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "PENDING" } });
        return updatedDevice;
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error(err);
        throw err;
    }
}
exports.deProvisionDevice = deProvisionDevice;
async function handleDeviceUpdate(params) {
    params.data = {
        deviceName: params.data.deviceName,
        projectId: params.data.projectId,
        provisionState: params.data.provisionState,
        deviceStatus: params.data.deviceStatus,
        metadata: params.data.metadata,
        locationId: params.data.locationId,
        serialNumber: params.data.serialNumber,
    };
    try {
        if (!params.device)
            throw new Error("");
        if (params.data.locationId && params.device.locationId !== params.data.locationId) {
            let location = await (0, services_1.srvcLocationReadById)(params.data.locationId);
            if (!location)
                throw new Error("Invalid Location id, This Location Does not exist. Create one.");
        }
        if (params.data.projectId && params.device.projectId !== params.data.projectId) {
            let project = await (0, services_1.srvcProjectReadById)(params.data.projectId);
            if (!project)
                throw new Error("Invalid Project id, This Project Does not exist. Create one.");
            const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
            await iotClient.send(new client_iot_1.RemoveThingFromThingGroupCommand({ thingName: params.device.id, thingGroupName: params.device.projectId }));
            await (0, ctrl_iot_thing_1.addThingToThingGroup)(params.device.id, `${params.device.projectId}`);
            let vendor = await (0, services_1.srvcVendorReadById)(params.device.Item.vendorId);
            if (!vendor)
                throw new Error("Invalid Item, No Vendor Id. Error When linking New Project.");
            await (0, ctrl_iot_thing_1.updateThing)({
                thingName: params.device.id,
                attributes: {
                    projectId: params.device.projectId,
                    itemId: params.device.itemId,
                    organizationId: vendor?.organizationId,
                    vendorId: vendor.id,
                },
            });
        }
        if (params.data.provisionState) {
            if (params.data.provisionState !== "COMPLETED") {
                await deProvisionDevice(params.device);
            }
            else {
                await provisionDevice(params.device);
            }
        }
        if (params?.device?.metadata && params?.data?.metadata?.action === "APPEND") {
            params.data.metadata = { ...params.device.metadata, ...params.data.metadata.data };
        }
        else {
            params.data.metadata = params?.data?.metadata?.data;
        }
        let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: params.device.id }, data: { ...params.data } });
        return updatedDevice;
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceUpdate = handleDeviceUpdate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtZGV2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQ0Esb0RBTTZCO0FBRTdCLDJEQVFnQztBQUNoQyx5REFBMEc7QUFDMUcsdUVBQXFGO0FBRXJGLGtEQW1CNkI7QUFHN0IsNkRBQStEO0FBQy9ELGdFQUErQjtBQUMvQiw4Q0FBMEM7QUFDMUMsK0NBQWlDO0FBQ2pDLHFDQUFxRDtBQUNyRCxpRUFBbUU7QUFXbkUsU0FBZ0IsTUFBTSxDQUFDLElBQVk7SUFDbEMsTUFBTSxJQUFJLEdBQUcsTUFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUN6QyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2xCLE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMzQixDQUFDO0FBSkQsd0JBSUM7QUFFTSxLQUFLLFVBQVUsa0JBQWtCLENBQUMsSUFBd0IsRUFBRSxjQUFzQjtJQUN4RixJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7WUFDM0IsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1lBQ3pCLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtZQUNuQixZQUFZLEVBQUUsSUFBSSxDQUFDLFlBQVk7WUFDL0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtTQUMzQixDQUFDO1FBQ0YsTUFBTSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUUsZ0JBQWdCLEVBQUUsV0FBVyxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUM1RyxLQUFLLEVBQUUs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