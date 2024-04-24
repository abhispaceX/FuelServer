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
                    authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot_authorizer",
                },
            }, transaction);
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
                        authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot_authorizer",
                    },
                }, transaction);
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
                    if (e.commandType === "PUBLISH" && e.topic) {
                        let modifiedTopic = "";
                        if (e.payloadCentricTopic)
                            modifiedTopic = (0, action_1.fillPayloadTemplateValues)(e.payloadCentricTopic, data).result;
                        else
                            modifiedTopic = (0, action_1.fillPayloadTemplateValues)(e.topic, data).result;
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
            const listRulesCommand = new client_iot_1.ListTopicRuleDestinationsCommand({});
            const listRulesResponse = await iotClient.send(listRulesCommand);
            if (listRulesResponse.destinationSummaries) {
                const rule = listRulesResponse.destinationSummaries.find((r) => r.httpUrlSummary?.confirmationUrl === process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id);
                if (rule && rule.arn) {
                    // If the rule is found, get its ARN using the DescribeRuleCommand
                    await iotClient.send(new client_iot_1.DeleteTopicRuleDestinationCommand({ arn: rule.arn }));
                }
            }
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtZGV2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQ0Esb0RBTTZCO0FBRTdCLDJEQVFnQztBQUNoQyx5REFBMEc7QUFDMUcsdUVBQXFGO0FBRXJGLGtEQW1CNkI7QUFHN0IsNkRBQStEO0FBQy9ELGdFQUErQjtBQUMvQiw4Q0FBMEM7QUFDMUMsK0NBQWlDO0FBQ2pDLHFDQUFxRDtBQVdyRCxTQUFnQixNQUFNLENBQUMsSUFBWTtJQUNsQyxNQUFNLElBQUksR0FBRyxNQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQ3pDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDbEIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzNCLENBQUM7QUFKRCx3QkFJQztBQUVNLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxJQUF3QixFQUFFLGNBQXNCO0lBQ3hGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7WUFDekIsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO1lBQ25CLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtZQUMvQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1NBQzNCLENBQUM7UUFDRixNQUFNLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxnQkFBZ0IsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQzVHLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFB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