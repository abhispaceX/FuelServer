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
exports.handleComponentUpdate = exports.handleDeviceUpdate = exports.deProvisionDevice = exports.provisionDevice = exports.handleDeviceCreateMany = exports.handleDeviceCreate = exports.sha256 = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const deviceLogger_1 = require("../../core/utils/logger/deviceLogger");
const services_1 = require("../../core/services");
const ctrl_iot_policy_1 = require("../mqtt/ctrl-iot-policy");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../../core/prisma");
const crypto = __importStar(require("crypto"));
const action_1 = require("./action");
const ctrl_iot_firmware_1 = require("../mqtt/ctrl-iot-firmware");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
let credentials;
if (process.env.NODE_ENV === 'production') {
    credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    };
}
const iotClient = new client_iot_1.IoTClient({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: credentials
});
function sha256(data) {
    const hash = crypto.createHash("sha256");
    hash.update(data);
    return hash.digest("hex");
}
exports.sha256 = sha256;
async function handleDeviceCreate(data, clusterId) {
    try {
        data = {
            deviceName: data.deviceName,
            projectId: data.projectId,
            segmentId: data.segmentId,
            itemId: data.itemId,
            foreignId: data.foreignId,
            gatewayForeignId: data.gatewayForeignId,
            serialNumber: data.serialNumber,
            metadata: data.metadata,
            locationId: data.locationId,
            coordinates: data.coordinates,
        };
        const { device, item, project, vendor, components, connectionPolicy } = await prisma_1.mongo.$transaction(async (transaction) => {
            let item = await (0, services_1.srvcItemReadById)(data.itemId);
            if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
                throw new errorHandler_1.ServerError("Invalid Item Id, No Item Found. A Device Must be Associated with a Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (item.gatewayId && !data.gatewayForeignId) {
                throw new errorHandler_1.ServerError("Device's Item contains Gateway, provide its Gateway Serial Number", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (data.segmentId) {
                let segment = await (0, services_1.srvcSegmentReadById)(data.segmentId);
                if (!segment)
                    throw new errorHandler_1.ServerError("Invalid Segment id, This Segment Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                else {
                    let duplicateDevice = await (0, services_1.srvcDeviceReadFirst)({
                        where: {
                            deviceName: data.deviceName,
                            segmentId: data.segmentId,
                        },
                    });
                    if (duplicateDevice)
                        throw new errorHandler_1.ServerError("A Device already exist with same Name and Segment Id", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
            }
            if (data.locationId) {
                let location = await (0, services_1.srvcLocationReadById)(data.locationId);
                if (!location) {
                    throw new errorHandler_1.ServerError("Invalid Location id, This Location Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
            }
            if ((data.coordinates && data.coordinates.length > 2) || data.coordinates?.length == 1) {
                throw new errorHandler_1.ServerError("Cordinates are not properly structure, Send it in the format [ lon, lat ].", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            let vendor = await (0, services_1.srvcVendorReadById)(item.ItemType?.vendorId);
            let project = await (0, services_1.srvcProjectReadById)(data.projectId);
            if (!project) {
                throw new errorHandler_1.ServerError("Invalid Project Id, No Project Found. A Device Must be Associated with a Project", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            let device = await (0, services_1.srvcDeviceCreate)({
                data: {
                    deviceName: data.deviceName,
                    projectId: data.projectId,
                    segmentId: data.segmentId,
                    clusterId: clusterId,
                    foreignId: data.foreignId,
                    gatewayForeignId: data.gatewayForeignId,
                    serialNumber: data.serialNumber,
                    metadata: data.metadata,
                    deviceStatus: "INACTIVE",
                    itemId: item.id,
                    locationId: data.locationId,
                    coordinates: data.coordinates,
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
                throw new errorHandler_1.ServerError("Something went wrong when setting up the connection Policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
            let createdComponents = components.map((component) => {
                return { ...component, Device: undefined };
            });
            let createdConnectionPolicy = { ...connectionPolicy, Device: undefined };
            if (data.segmentId) {
                await (0, services_1.srvcSegmentUpdate)({
                    where: {
                        id: data.segmentId,
                    },
                    data: {
                        DeviceIds: {
                            push: device.id,
                        },
                    },
                });
            }
            return { device, item, project, vendor, components: createdComponents, connectionPolicy: createdConnectionPolicy };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy)
            throw new errorHandler_1.ServerError("Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        if (!device && !components) {
            throw new errorHandler_1.ServerError("Problem Occured when creating a Device, Try again.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        (0, services_1.srvcDeviceCache)({ device: device, components: components, vendor: vendor, project: project, connectionPolicy: connectionPolicy }, "CREATE");
        if (components) {
            components.map((component) => {
                (0, services_1.srvcTransactionCacheByObject)(component.Transactions);
            });
        }
        serverLogger_1.serverLogger.info("Device Successfully Generated: " + device.id, {
            documentId: device.id,
            documentName: device.deviceName,
            documentType: "DEVICE",
            operation: "CREATE",
            ref: {
                id: device.id,
                itemId: device.itemId,
                deviceStatus: device.deviceStatus,
                provisionState: device.provisionState,
                clusterId: device.clusterId,
                projectId: device.projectId,
            },
        });
        let updatedDevice = { ...device, ConnectionPolicy: connectionPolicy };
        (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.trace("Device Successfully Generated: " + device.id, {
            documentId: device.id,
            documentName: device.deviceName,
            operation: "CREATE",
        });
        return { device, components, connectionPolicy };
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceCreate = handleDeviceCreate;
async function handleDeviceCreateMany(params, clusterId) {
    try {
        let devices = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(params.data.map(async (e) => {
                e = {
                    deviceName: e.deviceName,
                    projectId: e.projectId,
                    segmentId: e.segmentId,
                    itemId: e.itemId,
                    gatewayForeignId: e.gatewayForeignId,
                    foreignId: e.foreignId,
                    serialNumber: e.serialNumber,
                    metadata: e.metadata,
                    locationId: e.locationId,
                    coordinates: e.coordinates,
                };
                let item = await (0, services_1.srvcItemReadById)(e.itemId);
                if (!item || !item.ItemType || !item.ItemConfiguration || !item.CommunicationPolicy || !item.vendorId)
                    throw new errorHandler_1.ServerError("Invalid Item Id, No Item Found. A Device Must be Associated with a Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (item.gatewayId && e.gatewayForeignId) {
                    throw new errorHandler_1.ServerError("Device's Item contains Gateway, provide its Gateway Serial Number", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                if (e.segmentId) {
                    let segment = await (0, services_1.srvcSegmentReadById)(e.segmentId);
                    if (!segment)
                        throw new errorHandler_1.ServerError("Invalid Segment id, This Segment Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    else {
                        let duplicateDevice = await (0, services_1.srvcDeviceReadFirst)({
                            where: {
                                deviceName: e.deviceName,
                                segmentId: e.segmentId,
                            },
                        });
                        if (duplicateDevice)
                            throw new errorHandler_1.ServerError("A Device already exist with same Name and Segment Id", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    }
                }
                if (e.locationId) {
                    let location = await (0, services_1.srvcLocationReadById)(e.locationId);
                    if (!location) {
                        throw new errorHandler_1.ServerError("Invalid Location id, This Location Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    }
                }
                if ((e.coordinates && e.coordinates.length > 2) || e.coordinates?.length == 1) {
                    throw new errorHandler_1.ServerError("Cordinates are not properly structure, Send it in the format [ lon, lat ].", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                let vendor = await (0, services_1.srvcVendorReadById)(item.ItemType?.vendorId);
                let project = await (0, services_1.srvcProjectReadById)(e.projectId);
                if (!project) {
                    throw new errorHandler_1.ServerError("Invalid Project Id, No Project Found. A Device Must be Associated with a Project", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                let device = await (0, services_1.srvcDeviceCreate)({
                    data: {
                        deviceName: e.deviceName,
                        projectId: e.projectId,
                        segmentId: e.segmentId,
                        foreignId: e.foreignId,
                        gatewayForeignId: e.gatewayForeignId,
                        serialNumber: e.serialNumber,
                        metadata: e.metadata,
                        clusterId: clusterId,
                        deviceStatus: "INACTIVE",
                        itemId: item.id,
                        locationId: e.locationId,
                        coordinates: e.coordinates,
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
                    throw new errorHandler_1.ServerError("Something went wrong when setting up the connection Policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
                    throw new errorHandler_1.ServerError("Invalid Item, This Item is not structured appropriately to generate a Device. A Device Must be Associated with a Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!device && !components) {
                    throw new errorHandler_1.ServerError("Problem Occured when creating a Device, Try again.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                serverLogger_1.serverLogger.info("Device Successfully Generated: " + device.id, {
                    documentId: device.id,
                    documentName: device.deviceName,
                    documentType: "DEVICE",
                    operation: "CREATE",
                    ref: {
                        id: device.id,
                        itemId: device.itemId,
                        deviceStatus: device.deviceStatus,
                        provisionState: device.provisionState,
                        clusterId: device.clusterId,
                        projectId: device.projectId,
                    },
                });
                let updatedDevice = { ...device, ConnectionPolicy: connectionPolicy };
                (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.trace("Device Successfully Generated: " + device.id, {
                    documentId: device.id,
                    documentName: device.deviceName,
                    operation: "CREATE",
                });
                let createdConnectionPolicy = { ...connectionPolicy, Device: undefined };
                if (e.segmentId) {
                    await (0, services_1.srvcSegmentUpdate)({
                        where: {
                            id: e.segmentId,
                        },
                        data: {
                            DeviceIds: {
                                push: device.id,
                            },
                        },
                    });
                }
                return { device, components, connectionPolicy: createdConnectionPolicy };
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
            throw new errorHandler_1.ServerError("Provisioning Failed. Invalid Device Id, Device Could not be found.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (!device.ConnectionPolicy) {
            throw new errorHandler_1.ServerError("Provisioning Failed. Invalid Device, Could not find associated Connection Policy for this Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let item = await (0, services_1.srvcItemReadById)(device.itemId);
        if (!item) {
            throw new errorHandler_1.ServerError("Provisioning Failed. Invalid Device, Could not find associated Item for this Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let vendor = await (0, services_1.srvcVendorReadById)(item?.vendorId);
        if (!vendor) {
            throw new errorHandler_1.ServerError("Provisioning Failed. Invalid Vendor Id, could not create a Device Sync Link", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let certificate = await (0, services_1.srvcCertificateRead)({ where: { connectionPolicyId: device.ConnectionPolicy.id } });
        if (!certificate || !certificate.certificatePEM || !certificate.certificateARN) {
            throw new errorHandler_1.ServerError("Something went wrong when creating the Device, Invalid Certificate Generation.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "IN_PROGRESS" } });
        if (!item || !item.ItemType) {
            throw new errorHandler_1.ServerError("Invalid ItemType. Something went wrong when creating this Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (device.ConnectionPolicy.connectionType === "MQTT") {
            let thing = await (0, ctrl_iot_thing_1.createThing)({
                thingName: device.id,
                thingTypeName: `${item.itemTypeId}`,
                attributes: { projectId: device.projectId, clusterId: vendor.clusterId, itemId: item.id, vendorId: vendor.id },
            });
            if (!thing || !thing.thingName) {
                throw new errorHandler_1.ServerError("Something went wrong when creating the Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
                await (0, ctrl_iot_thing_1.addThingToThingGroup)(thing.thingName, `${item.id}`);
            }
            if (isThingGroupExist.project) {
                await (0, ctrl_iot_thing_1.addThingToThingGroup)(thing.thingName, `${device.projectId}`);
            }
            await (0, ctrl_iot_policy_1.attachPolicyToDevice)("Test-Policy-ACS", certificate.certificateARN);
            let confUrl = process.env.FUELSERVERURL + "/hooks/aws/rule/shadow/" + device.id;
            await (0, ctrl_iot_rule_1.createRuleDestination)(confUrl);
            await (0, ctrl_iot_rule_1.createIoTRuleWithHttpAction)({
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
                device: device,
                deviceId: device.id,
                operation: {
                    removeQuotes: (string) => {
                        return string;
                    },
                },
            };
            if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
                await Promise.all(communicationPolicy?.Messages.map(async (e) => {
                    if (e.commandType === "PUBLISH" && e.topic && e.isTopicUnique && !e.payloadCentricTopic) {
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
        serverLogger_1.serverLogger.info("Device Provisioned Successfully" + device.id, {
            documentId: updatedDevice.id,
            documentName: updatedDevice.deviceName,
            documentType: "DEVICE",
            operation: "PROVISION",
            ref: {
                id: updatedDevice.id,
                itemId: updatedDevice.itemId,
                deviceStatus: updatedDevice.deviceStatus,
                provisionState: updatedDevice.provisionState,
                clusterId: updatedDevice.clusterId,
                projectId: updatedDevice.projectId,
            },
        });
        (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.trace("Device Provisioned Successfully" + updatedDevice.id, {
            documentId: updatedDevice.id,
            documentName: updatedDevice.deviceName,
            operation: "PROVISION",
        });
        return updatedDevice;
    }
    catch (err) {
        if (device) {
            let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "FAILED" } });
            (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.error("Device Provision Failed", {
                documentId: updatedDevice?.id,
                documentName: updatedDevice?.deviceName,
                operation: "PROVISION_FAILED",
            });
        }
        throw err;
    }
}
exports.provisionDevice = provisionDevice;
async function deProvisionDevice(device) {
    try {
        if (!device || !device.ConnectionPolicy)
            throw new errorHandler_1.ServerError("Invalid Device.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            let name = device.ConnectionPolicy?.connectionString;
            if (global.wssDict[name]) {
                let wss = global.wssDict[name];
                wss.close(() => {
                    serverLogger_1.serverLogger.info("WebSocket Server for ${name} successfully De-Provisioned." + device.id, {
                        documentId: device.id,
                        documentName: device.deviceName,
                        operation: "DEPROVISION",
                        ref: {
                            wss: { name },
                            device: { wss: { name }, device: { id: device.id, connectionPolicyId: device?.ConnectionPolicy?.id } },
                        },
                    });
                    (0, deviceLogger_1.getDeviceLogger)(device)?.trace(`WebSocket Server successfully De-Provisioned.`, {
                        documentId: device?.id,
                        documentName: device?.deviceName,
                        operation: "DEPROVISION",
                    });
                });
                global.wssDict[name] = undefined;
            }
        }
        if (device.ConnectionPolicy.connectionType === "MQTT") {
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
        serverLogger_1.serverLogger.info("Device De-Provisioned Successfully" + updatedDevice.id, {
            documentId: updatedDevice.id,
            documentName: updatedDevice.deviceName,
            documentType: "DEVICE",
            operation: "DEPROVISION",
            ref: {
                device: { updatedDevice: { id: updatedDevice.id, connectionPolicyId: updatedDevice?.ConnectionPolicy?.id } },
            },
        });
        (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.trace(`Device De-Provisioned Successfully`, {
            documentId: updatedDevice?.id,
            documentName: updatedDevice?.deviceName,
            operation: "DEPROVISION",
        });
        return updatedDevice;
    }
    catch (err) {
        (0, deviceLogger_1.getDeviceLogger)(device)?.error("Device De-Provisioning Unsuccessful, something went wrong.");
        throw err;
    }
}
exports.deProvisionDevice = deProvisionDevice;
async function handleDeviceUpdate(params) {
    params.data = {
        deviceName: params.data.deviceName,
        projectId: params.data.projectId,
        segmentId: params.data.segmentId,
        provisionState: params.data.provisionState,
        deviceStatus: params.data.deviceStatus,
        metadata: params.data.metadata,
        locationId: params.data.locationId,
        coordinates: params.data.coordinates,
        serialNumber: params.data.serialNumber,
        foreignId: params.data.foreignId,
        gatewayForeignId: params.data.gatewayForeignId,
    };
    try {
        if (!params.device)
            throw new errorHandler_1.ServerError("No Device Found", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (params.data.locationId && params.device.locationId !== params.data.locationId) {
            let location = await (0, services_1.srvcLocationReadById)(params.data.locationId);
            if (!location) {
                throw new errorHandler_1.ServerError("Invalid Location id, This Location Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
        }
        let project = null;
        if (params.data.projectId && params.device.projectId !== params.data.projectId) {
            project = await (0, services_1.srvcProjectReadById)(params.data.projectId);
            if (!project) {
                throw new errorHandler_1.ServerError("Invalid Project id, This Project Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
        }
        if (params.data.segmentId && params.data.segmentId !== params.device.segmentId) {
            let segment = await (0, services_1.srvcSegmentReadById)(params.data.segmentId);
            if (!segment)
                throw new errorHandler_1.ServerError("Invalid Segment id, This Segment Does not exist. Create one.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            else {
                let duplicateDevice = await (0, services_1.srvcDeviceReadFirst)({
                    where: {
                        deviceName: params.data.deviceName,
                        segmentId: params.data.segmentId,
                    },
                });
                if (duplicateDevice)
                    throw new errorHandler_1.ServerError("A Device already exist with same Name and Segment Id", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
        }
        if ((params.data.coordinates && params.data.coordinates.length > 2) || params.data.coordinates?.length == 1) {
            throw new errorHandler_1.ServerError("Cordinates are not properly structure, Send it in the format [ lon, lat ].", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (project) {
            await iotClient.send(new client_iot_1.RemoveThingFromThingGroupCommand({ thingName: params.device.id, thingGroupName: params.device.projectId }));
            await (0, ctrl_iot_thing_1.addThingToThingGroup)(params.device.id, `${params.device.projectId}`);
            let vendor = await (0, services_1.srvcVendorReadById)(params.device.Item.vendorId);
            if (!vendor) {
                throw new errorHandler_1.ServerError("Invalid Item, No Vendor Id. Error When linking New Project.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            if (params.device.Item.gatewayId && !params.device.gatewayForeignId && !params.data.gatewayForeignId) {
                throw new errorHandler_1.ServerError("Device's Item contains Gateway, provide its Gateway Serial Number", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            await (0, ctrl_iot_thing_1.updateThing)({
                thingName: params.device.id,
                attributes: {
                    projectId: params.device.projectId,
                    itemId: params.device.itemId,
                    clusterId: vendor?.clusterId,
                    vendorId: vendor.id,
                },
            });
            if (params.data.provisionState) {
                if (params.data.provisionState !== "COMPLETED") {
                    await deProvisionDevice(params.device);
                }
                else {
                    await provisionDevice(params.device);
                }
            }
        }
        if (params?.device?.metadata && params?.data?.metadata?.action === "APPEND") {
            params.data.metadata = { ...params.device.metadata, ...params.data.metadata.data };
        }
        else {
            params.data.metadata = params?.data?.metadata?.data;
        }
        let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: params.device.id }, data: { ...params.data } });
        if (params.data.segmentId && params.data.segmentId !== params.device.segmentId) {
            await (0, services_1.srvcSegmentUpdate)({
                where: {
                    id: params.data.segmentId,
                },
                data: {
                    DeviceIds: {
                        push: params.device.id,
                    },
                },
            });
        }
        serverLogger_1.serverLogger.info("Device Updated Successfully" + updatedDevice.id, {
            documentId: updatedDevice.id,
            documentName: updatedDevice.deviceName,
            documentType: "DEVICE",
            operation: "UPDATE",
            ref: {
                device: { updatedDevice: { id: updatedDevice.id, connectionPolicyId: updatedDevice?.ConnectionPolicy?.id } },
            },
        });
        (0, deviceLogger_1.getDeviceLogger)(updatedDevice)?.trace(`Device Updated Successfully`, {
            documentId: updatedDevice?.id,
            documentName: updatedDevice?.deviceName,
            operation: "UPDATE",
        });
        return updatedDevice;
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceUpdate = handleDeviceUpdate;
async function handleComponentUpdate(component, data) {
    try {
        data = {
            associationType: data.associationType,
            foreignId: data.foreignId,
        };
        let updatedComponent = await (0, services_1.srvcComponentUpdate)({
            where: {
                id: component?.id,
            },
            data: data,
        });
        return updatedComponent;
    }
    catch (err) {
        throw err;
    }
}
exports.handleComponentUpdate = handleComponentUpdate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtZGV2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQ0Esb0RBTTZCO0FBRTdCLDJEQVFnQztBQUNoQyx5REFBMEc7QUFDMUcsdUVBQW9FO0FBQ3BFLHVFQUF1RTtBQUN2RSxrREEwQjZCO0FBRzdCLDZEQUErRDtBQUMvRCxnRUFBK0I7QUFDL0IsOENBQTBDO0FBQzFDLCtDQUFpQztBQUNqQyxxQ0FBcUQ7QUFDckQsaUVBQW1FO0FBQ25FLHVFQUE0RjtBQWlCNUYsSUFBSSxXQUE4QyxDQUFDO0FBRW5ELElBQUksT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEtBQUssWUFBWSxFQUFFLENBQUM7SUFDM0MsV0FBVyxHQUFHO1FBQ2IsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsaUJBQWlCLElBQUksRUFBRTtRQUNoRCxlQUFlLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsSUFBSSxFQUFFO0tBQ3hELENBQUM7QUFDSCxDQUFDO0FBRUQsTUFBTSxTQUFTLEdBQUcsSUFBSSxzQkFBUyxDQUFDO0lBQy9CLE1BQU0sRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtJQUN0QyxXQUFXLEVBQUUsV0FBVztDQUN4QixDQUFDLENBQUM7QUFFSCxTQUFnQixNQUFNLENBQUMsSUFBWTtJQUNsQyxNQUFNLElBQUksR0FBRyxNQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQ3pDLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDbEIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzNCLENBQUM7QUFKRCx3QkFJQztBQUVNLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxJQUF3QixFQUFFLFNBQWlCO0lBQ25GLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7WUFDekIsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1lBQ3pCLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtZQUNuQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7WUFDekIsZ0JBQWdCLEVBQUUsSUFBSSxDQUFDLGdCQUFnQjtZQUN2QyxZQUFZLEVBQUUsSUFBSSxDQUFDLFlBQVk7WUFDL0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7U0FDN0IsQ0FBQztRQUNGLE1BQU0sRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxNQUFNLEVBQUUsVUFBVSxFQUFFLGdCQUFnQixFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUMvRixLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxJQUFJLEdBQXlCLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDckUsSUFBSSxDQUFDLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLElBQUksQ0FBQyxJQUFJLENBQUMsbUJBQW1CLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUTtnQkFDcEcsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDBFQUEwRSxFQUMxRSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0gsSUFBSSxJQUFJLENBQUMsU0FBUyxJQUFJLENBQUMsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7Z0JBQzlDLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG1FQUFtRSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUNsSSxDQUFDO1lBQ0QsSUFBSSxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7Z0JBQ3BCLElBQUksT0FBTyxHQUFHLE1BQU0sSUFBQSw4QkFBbUIsRUFBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7Z0JBQ3hELElBQUksQ0FBQyxPQUFPO29CQUNYLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhEQUE4RCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztxQkFDeEgsQ0FBQztvQkFDTCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUM7d0JBQy9DLEtBQUssRUFBRTs0QkFDTixVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7NEJBQzNCLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUzt5QkFDekI7cUJBQ0QsQ0FBQyxDQUFDO29CQUNILElBQUksZUFBZTt3QkFDbEIsTUFBTSxJQUFJLDBCQUFXLENBQUMsc0RBQXNELEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUN0SCxDQUFDO1lBQ0YsQ0FBQztZQUNELElBQUksSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO2dCQUNyQixJQUFJLFFBQVEsR0FBRyxNQUFNLElBQUEsK0JBQW9CLEVBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFDO2dCQUMzRCxJQUFJLENBQUMsUUFBUSxFQUFFLENBQUM7b0JBQ2YsTUFBTSxJQUFJLDBCQUFXLENBQUMsZ0VBQWdFLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUMvSCxDQUFDO1lBQ0YsQ0FBQztZQUNELElBQUksQ0FBQyxJQUFJLENBQUMsV0FBVyxJQUFJLElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxJQUFJLElBQUksQ0FBQyxXQUFXLEVBQUUsTUFBTSxJQUFJLENBQUMsRUFBRSxDQUFDO2dCQUN4RixNQUFNLElBQUksMEJBQVcsQ0FDcEIsNEVBQTRFLEVBQzVFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxNQUFNLEdBQW1ELE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxJQUFJLENBQUMsUUFBUSxFQUFFLFFBQVEsQ0FBQyxDQUFDO1lBQy9HLElBQUksT0FBTyxHQUE0QixNQUFNLElBQUEsOEJBQW1CLEVBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQ2pGLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztnQkFDZCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsa0ZBQWtGLEVBQ2xGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxNQUFNLEdBQXlCLE1BQU0sSUFBQSwyQkFBZ0IsRUFDeEQ7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtvQkFDM0IsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO29CQUN6QixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7b0JBQ3pCLFNBQVMsRUFBRSxTQUFTO29CQUNwQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7b0JBQ3pCLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7b0JBQ3ZDLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtvQkFDL0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO29CQUN2QixZQUFZLEVBQUUsVUFBVTtvQkFDeEIsTUFBTSxFQUFFLElBQUksQ0FBQyxFQUFFO29CQUNmLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtvQkFDM0IsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO29CQUM3QixXQUFXLEVBQUU7d0JBQ1osVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO3dCQUMzQixZQUFZLEVBQUUsSUFBSSxDQUFDLFlBQVk7d0JBQy9CLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUTt3QkFDeEIsT0FBTyxFQUFFLElBQUksQ0FBQyxXQUFXO3dCQUN6QixRQUFRLEVBQUUsSUFBSSxDQUFDLElBQUk7d0JBQ25CLE1BQU0sRUFBRSxNQUFNLEVBQUUsSUFBSTtxQkFDcEI7aUJBQ0Q7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO1lBQ0YsSUFBSSxtQkFBbUIsR0FHakIsRUFBRSxDQUFDO1lBQ1QsSUFBSSxjQUFjLEdBQUcsSUFBSSxDQUFDLGlCQUFpQixFQUFFLGNBQWMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLGlCQUFpQixFQUFFLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3pHLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxjQUFjLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztnQkFDekMsbUJBQW1CLENBQUMsSUFBSSxDQUFDO29CQUN4QixlQUFlLEVBQUUsQ0FBQyxHQUFHLENBQUM7b0JBQ3RCLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtpQkFDbkIsQ0FBQyxDQUFDO1lBQ0osQ0FBQztZQUNELElBQUksVUFBVSxHQUFHLE1BQU0sSUFBQSxrQ0FBdUIsRUFBQyxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxFQUFFLFdBQVcsQ0FBQyxDQUFDO1lBQzNGLElBQUksY0FBYyxHQUFHLE1BQU0sSUFBQSxrQ0FBaUIsRUFBQyxJQUFJLENBQUMsQ0FBQztZQUNuRCxJQUFJLGdCQUFnQixHQUFHLElBQUksSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxXQUFXLEVBQUUsV0FBVyxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUM7WUFDakcsSUFBSSxjQUFjLEdBQUcsR0FBRyxFQUFFO2dCQUN6QixJQUFJLElBQUksSUFBSSxJQUFJLENBQUMsbUJBQW1CLENBQUMsUUFBUSxLQUFLLE1BQU07b0JBQUUsT0FBTyxNQUFNLENBQUM7Z0JBQ3hFLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLEtBQUssV0FBVztvQkFBRSxPQUFPLFdBQVcsQ0FBQztnQkFDbEYsSUFBSSxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsUUFBUSxLQUFLLE1BQU0sSUFBSSxJQUFJLENBQUMsbUJBQW1CLENBQUMsUUFBUSxLQUFLLFFBQVEsQ0FBQztvQkFBRSxPQUFPLEtBQUssQ0FBQztnQkFDM0gsSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsS0FBSyxTQUFTO29CQUFFLE9BQU8sV0FBVyxDQUFDO1lBQ2pGLENBQUMsQ0FBQztZQUNGLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxJQUFBLHFDQUEwQixFQUN0RDtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsZ0JBQWdCLEVBQUUsZ0JBQWdCO29CQUNsQyxxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO29CQUNqRCxVQUFVLEVBQUUsTUFBTSxDQUFDLEVBQUU7b0JBQ3JCLGlCQUFpQixFQUFFLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRO29CQUNwRCxjQUFjLEVBQUUsY0FBYyxFQUFFO29CQUNoQyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7aUJBQ25CO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLElBQUksQ0FBQyxnQkFBZ0I7Z0JBQ3BCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDZEQUE2RCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUM1SCxNQUFNLFdBQVcsR0FBRyxzQkFBRyxDQUFDLElBQUksQ0FDM0I7Z0JBQ0MsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2dCQUNuQixnQkFBZ0IsRUFBRSxnQkFBZ0I7Z0JBQ2xDLGNBQWMsRUFBRSxjQUFjLENBQUMsY0FBYztnQkFDN0MsYUFBYSxFQUFFLGNBQWMsQ0FBQyxhQUFhO2dCQUMzQyxjQUFjLEVBQUUsY0FBYyxDQUFDLGNBQWM7Z0JBQzdDLFVBQVUsRUFBRSxjQUFjLENBQUMsT0FBTyxFQUFFLFVBQVU7Z0JBQzlDLFNBQVMsRUFBRSxjQUFjLENBQUMsT0FBTyxFQUFFLFNBQVM7Z0JBQzVDLGtCQUFrQixFQUFFLGdCQUFnQixDQUFDLEVBQUU7YUFDdkMsRUFDRCxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVksQ0FDeEIsQ0FBQztZQUNGLElBQUksV0FBVyxHQUFHLE1BQU0sSUFBQSxnQ0FBcUIsRUFDNUM7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLGNBQWMsRUFBRSxjQUFjLENBQUMsY0FBYztvQkFDN0MsYUFBYSxFQUFFLGNBQWMsQ0FBQyxhQUFhO29CQUMzQyxjQUFjLEVBQUUsY0FBYyxDQUFDLGNBQWM7b0JBQzdDLFVBQVUsRUFBRSxjQUFjLENBQUMsT0FBTyxFQUFFLFVBQVU7b0JBQzlDLFNBQVMsRUFBRSxjQUFjLENBQUMsT0FBTyxFQUFFLFNBQVM7b0JBQzVDLGtCQUFrQixFQUFFLGdCQUFnQixDQUFDLEVBQUU7b0JBQ3ZDLFdBQVcsRUFBRSxXQUFXO2lCQUN4QjthQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFFRixJQUFJLFlBQVksR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUUsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxDQUFDO1lBQy9ELGdCQUFnQixHQUFHLE1BQU0sSUFBQSxxQ0FBMEIsRUFDbEQ7Z0JBQ0MsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxnQkFBZ0IsQ0FBQyxFQUFFO2lCQUN2QjtnQkFDRCxJQUFJLEVBQUU7b0JBQ0wsTUFBTSxFQUFFLFdBQVc7b0JBQ25CLGFBQWEsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGdCQUFnQjtvQkFDM0Msa0JBQWtCLEVBQUUsTUFBTSxDQUFDLFVBQVU7b0JBQ3JDLGtCQUFrQixFQUFFLFlBQVk7b0JBQ2hDLGtCQUFrQixFQUFFLE1BQU0sQ0FBQyxZQUFZLEdBQUcsNkNBQTZDO2lCQUN2RjthQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDRixNQUFNLFlBQVksR0FBRztnQkFDcEI7b0JBQ0MsUUFBUSxFQUFFLG1CQUFtQjtvQkFDN0IsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTTtpQkFDeEI7Z0JBQ0Q7b0JBQ0MsUUFBUSxFQUFFLDJCQUEyQjtvQkFDckMsSUFBSSxFQUFFLFdBQVcsQ0FBQyxjQUFjO2lCQUNoQztnQkFDRDtvQkFDQyxRQUFRLEVBQUUsbUJBQW1CO29CQUM3QixJQUFJLEVBQUUsV0FBVyxDQUFDLFNBQVM7aUJBQzNCO2dCQUNEO29CQUNDLFFBQVEsRUFBRSxvQkFBb0I7b0JBQzlCLElBQUksRUFBRSxXQUFXLENBQUMsVUFBVTtpQkFDNUI7YUFDRCxDQUFDO1lBQ0YsTUFBTSxJQUFBLDBDQUFzQixFQUFDLFlBQVksRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLE1BQU0sQ0FBQyxDQUFDO1lBQzlELElBQUksaUJBQWlCLEdBQUcsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFO2dCQUNwRCxPQUFPLEVBQUUsR0FBRyxTQUFTLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO1lBQzVDLENBQUMsQ0FBQyxDQUFDO1lBQ0gsSUFBSSx1QkFBdUIsR0FBRyxFQUFFLEdBQUcsZ0JBQWdCLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO1lBQ3pFLElBQUksSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO2dCQUNwQixNQUFNLElBQUEsNEJBQWlCLEVBQUM7b0JBQ3ZCLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLFNBQVM7cUJBQ2xCO29CQUNELElBQUksRUFBRTt3QkFDTCxTQUFTLEVBQUU7NEJBQ1YsSUFBSSxFQUFFLE1BQU0sQ0FBQyxFQUFFO3lCQUNmO3FCQUNEO2lCQUNELENBQUMsQ0FBQztZQUNKLENBQUM7WUFDRCxPQUFPLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxpQkFBaUIsRUFBRSxnQkFBZ0IsRUFBRSx1QkFBdUIsRUFBRSxDQUFDO1FBQ3BILENBQUMsRUFDRDtZQUNDLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLEtBQUs7U0FDZCxDQUNELENBQUM7UUFDRixJQUFJLENBQUMsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsSUFBSSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsSUFBSSxDQUFDLElBQUksQ0FBQyxtQkFBbUI7WUFDbEYsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdIQUF3SCxFQUN4SCx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1lBQzVCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG9EQUFvRCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUNuSCxDQUFDO1FBRUQsSUFBQSwwQkFBZSxFQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUUsVUFBVSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxnQkFBZ0IsRUFBRSxFQUFFLFFBQVEsQ0FBQyxDQUFDO1FBQzVJLElBQUksVUFBVSxFQUFFLENBQUM7WUFDaEIsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLFNBQWMsRUFBRSxFQUFFO2dCQUNqQyxJQUFBLHVDQUE0QixFQUFDLFNBQVMsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUN0RCxDQUFDLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsR0FBRyxNQUFNLENBQUMsRUFBRSxFQUFFO1lBQ2hFLFVBQVUsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNyQixZQUFZLEVBQUUsTUFBTSxDQUFDLFVBQVU7WUFDL0IsWUFBWSxFQUFFLFFBQVE7WUFDdEIsU0FBUyxFQUFFLFFBQVE7WUFDbkIsR0FBRyxFQUFFO2dCQUNKLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRTtnQkFDYixNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU07Z0JBQ3JCLFlBQVksRUFBRSxNQUFNLENBQUMsWUFBWTtnQkFDakMsY0FBYyxFQUFFLE1BQU0sQ0FBQyxjQUFjO2dCQUNyQyxTQUFTLEVBQUUsTUFBTSxDQUFDLFNBQVM7Z0JBQzNCLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUzthQUMzQjtTQUNELENBQUMsQ0FBQztRQUNILElBQUksYUFBYSxHQUFHLEVBQUUsR0FBRyxNQUFNLEVBQUUsZ0JBQWdCLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQztRQUN0RSxJQUFBLDhCQUFlLEVBQUMsYUFBYSxDQUFDLEVBQUUsS0FBSyxDQUFDLGlDQUFpQyxHQUFHLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDcEYsVUFBVSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ3JCLFlBQVksRUFBRSxNQUFNLENBQUMsVUFBVTtZQUMvQixTQUFTLEVBQUUsUUFBUTtTQUNuQixDQUFDLENBQUM7UUFDSCxPQUFPLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO0lBQ2pELENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXZQRCxnREF1UEM7QUFFTSxLQUFLLFVBQVUsc0JBQXNCLENBQUMsTUFBc0MsRUFBRSxTQUFpQjtJQUNyRyxJQUFJLENBQUM7UUFDSixJQUFJLE9BQU8sR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3JDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLE1BQU0sQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFNLEVBQUUsRUFBRTtnQkFDaEMsQ0FBQyxHQUFHO29CQUNILFVBQVUsRUFBRSxDQUFDLENBQUMsVUFBVTtvQkFDeEIsU0FBUyxFQUFFLENBQUMsQ0FBQyxTQUFTO29CQUN0QixTQUFTLEVBQUUsQ0FBQyxDQUFDLFNBQVM7b0JBQ3RCLE1BQU0sRUFBRSxDQUFDLENBQUMsTUFBTTtvQkFDaEIsZ0JBQWdCLEVBQUUsQ0FBQyxDQUFDLGdCQUFnQjtvQkFDcEMsU0FBUyxFQUFFLENBQUMsQ0FBQyxTQUFTO29CQUN0QixZQUFZLEVBQUUsQ0FBQyxDQUFDLFlBQVk7b0JBQzVCLFFBQVEsRUFBRSxDQUFDLENBQUMsUUFBUTtvQkFDcEIsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVO29CQUN4QixXQUFXLEVBQUUsQ0FBQyxDQUFDLFdBQVc7aUJBQzFCLENBQUM7Z0JBRUYsSUFBSSxJQUFJLEdBQXlCLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxDQUFDLENBQUMsTUFBTSxDQUFDLENBQUM7Z0JBQ2xFLElBQUksQ0FBQyxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsSUFBSSxDQUFDLGlCQUFpQixJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVE7b0JBQ3BHLE1BQU0sSUFBSSwwQkFBVyxDQUNwQiwwRUFBMEUsRUFDMUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxJQUFJLElBQUksQ0FBQyxTQUFTLElBQUksQ0FBQyxDQUFDLGdCQUFnQixFQUFFLENBQUM7b0JBQzFDLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixtRUFBbUUsRUFDbkUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxDQUFDO2dCQUNELElBQUksQ0FBQyxDQUFDLFNBQVMsRUFBRSxDQUFDO29CQUNqQixJQUFJLE9BQU8sR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDO29CQUNyRCxJQUFJLENBQUMsT0FBTzt3QkFDWCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsOERBQThELEVBQzlELHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7eUJBQ0UsQ0FBQzt3QkFDTCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUM7NEJBQy9DLEtBQUssRUFBRTtnQ0FDTixVQUFVLEVBQUUsQ0FBQyxDQUFDLFVBQVU7Z0NBQ3hCLFNBQVMsRUFBRSxDQUFDLENBQUMsU0FBUzs2QkFDdEI7eUJBQ0QsQ0FBQyxDQUFDO3dCQUNILElBQUksZUFBZTs0QkFDbEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNEQUFzRCxFQUN0RCx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO29CQUNKLENBQUM7Z0JBQ0YsQ0FBQztnQkFDRCxJQUFJLENBQUMsQ0FBQyxVQUFVLEVBQUUsQ0FBQztvQkFDbEIsSUFBSSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztvQkFDeEQsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO3dCQUNmLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixnRUFBZ0UsRUFDaEUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztvQkFDSCxDQUFDO2dCQUNGLENBQUM7Z0JBQ0QsSUFBSSxDQUFDLENBQUMsQ0FBQyxXQUFXLElBQUksQ0FBQyxDQUFDLFdBQVcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxNQUFNLElBQUksQ0FBQyxFQUFFLENBQUM7b0JBQy9FLE1BQU0sSUFBSSwwQkFBVyxDQUNwQiw0RUFBNEUsRUFDNUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxDQUFDO2dCQUNELElBQUksTUFBTSxHQUFtRCxNQUFNLElBQUEsNkJBQWtCLEVBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQztnQkFDL0csSUFBSSxPQUFPLEdBQTRCLE1BQU0sSUFBQSw4QkFBbUIsRUFBQyxDQUFDLENBQUMsU0FBUyxDQUFDLENBQUM7Z0JBQzlFLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztvQkFDZCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsa0ZBQWtGLEVBQ2xGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7Z0JBQ0gsQ0FBQztnQkFDRCxJQUFJLE1BQU0sR0FBeUIsTUFBTSxJQUFBLDJCQUFnQixFQUN4RDtvQkFDQyxJQUFJLEVBQUU7d0JBQ0wsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVO3dCQUN4QixTQUFTLEVBQUUsQ0FBQyxDQUFDLFNBQVM7d0JBQ3RCLFNBQVMsRUFBRSxDQUFDLENBQUMsU0FBUzt3QkFDdEIsU0FBUyxFQUFFLENBQUMsQ0FBQyxTQUFTO3dCQUN0QixnQkFBZ0IsRUFBRSxDQUFDLENBQUMsZ0JBQWdCO3dCQUNwQyxZQUFZLEVBQUUsQ0FBQyxDQUFDLFlBQVk7d0JBQzVCLFFBQVEsRUFBRSxDQUFDLENBQUMsUUFBUTt3QkFDcEIsU0FBUyxFQUFFLFNBQVM7d0JBQ3BCLFlBQVksRUFBRSxVQUFVO3dCQUN4QixNQUFNLEVBQUUsSUFBSSxDQUFDLEVBQUU7d0JBQ2YsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVO3dCQUN4QixXQUFXLEVBQUUsQ0FBQyxDQUFDLFdBQVc7d0JBQzFCLFdBQVcsRUFBRTs0QkFDWixVQUFVLEVBQUUsQ0FBQyxDQUFDLFVBQVU7NEJBQ3hCLFlBQVksRUFBRSxDQUFDLENBQUMsWUFBWTs0QkFDNUIsUUFBUSxFQUFFLElBQUksRUFBRSxRQUFROzRCQUN4QixPQUFPLEVBQUUsSUFBSSxDQUFDLFdBQVc7NEJBQ3pCLFFBQVEsRUFBRSxJQUFJLENBQUMsSUFBSTs0QkFDbkIsTUFBTSxFQUFFLE1BQU0sRUFBRSxJQUFJO3lCQUNwQjtxQkFDRDtpQkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLElBQUksbUJBQW1CLEdBR2pCLEVBQUUsQ0FBQztnQkFDVCxJQUFJLGNBQWMsR0FBRyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsY0FBYyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3pHLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxjQUFjLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztvQkFDekMsbUJBQW1CLENBQUMsSUFBSSxDQUFDO3dCQUN4QixlQUFlLEVBQUUsQ0FBQzt3QkFDbEIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO3FCQUNuQixDQUFDLENBQUM7Z0JBQ0osQ0FBQztnQkFDRCxJQUFJLFVBQVUsR0FBRyxNQUFNLElBQUEsa0NBQXVCLEVBQUMsRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsRUFBRSxXQUFXLENBQUMsQ0FBQztnQkFDM0YsSUFBSSxjQUFjLEdBQUcsTUFBTSxJQUFBLGtDQUFpQixFQUFDLElBQUksQ0FBQyxDQUFDO2dCQUNuRCxJQUFJLGdCQUFnQixHQUFHLElBQUksSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxXQUFXLEVBQUUsV0FBVyxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUM7Z0JBQ2pHLElBQUksY0FBYyxHQUFHLEdBQUcsRUFBRTtvQkFDekIsSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsS0FBSyxNQUFNO3dCQUFFLE9BQU8sTUFBTSxDQUFDO29CQUN4RSxJQUFJLElBQUksSUFBSSxJQUFJLENBQUMsbUJBQW1CLENBQUMsUUFBUSxLQUFLLFdBQVc7d0JBQUUsT0FBTyxXQUFXLENBQUM7b0JBQ2xGLElBQUksSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsS0FBSyxRQUFRLENBQUM7d0JBQzNHLE9BQU8sS0FBSyxDQUFDO29CQUNkLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLEtBQUssU0FBUzt3QkFBRSxPQUFPLFdBQVcsQ0FBQztnQkFDakYsQ0FBQyxDQUFDO2dCQUNGLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxJQUFBLHFDQUEwQixFQUN0RDtvQkFDQyxJQUFJLEVBQUU7d0JBQ0wsZ0JBQWdCLEVBQUUsZ0JBQWdCO3dCQUNsQyxxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO3dCQUNqRCxVQUFVLEVBQUUsTUFBTSxDQUFDLEVBQUU7d0JBQ3JCLGlCQUFpQixFQUFFLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRO3dCQUNwRCxjQUFjLEVBQUUsY0FBYyxFQUFFO3dCQUNoQyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7cUJBQ25CO2lCQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7Z0JBQ0YsSUFBSSxDQUFDLGdCQUFnQjtvQkFDcEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDZEQUE2RCxFQUM3RCx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILE1BQU0sV0FBVyxHQUFHLHNCQUFHLENBQUMsSUFBSSxDQUMzQjtvQkFDQyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7b0JBQ25CLGdCQUFnQixFQUFFLGdCQUFnQjtvQkFDbEMsY0FBYyxFQUFFLGNBQWMsQ0FBQyxjQUFjO29CQUM3QyxhQUFhLEVBQUUsY0FBYyxDQUFDLGFBQWE7b0JBQzNDLGNBQWMsRUFBRSxjQUFjLENBQUMsY0FBYztvQkFDN0MsVUFBVSxFQUFFLGNBQWMsQ0FBQyxPQUFPLEVBQUUsVUFBVTtvQkFDOUMsU0FBUyxFQUFFLGNBQWMsQ0FBQyxPQUFPLEVBQUUsU0FBUztvQkFDNUMsa0JBQWtCLEVBQUUsZ0JBQWdCLENBQUMsRUFBRTtpQkFDdkMsRUFDRCxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVksQ0FDeEIsQ0FBQztnQkFDRixJQUFJLFdBQVcsR0FBRyxNQUFNLElBQUEsZ0NBQXFCLEVBQzVDO29CQUNDLElBQUksRUFBRTt3QkFDTCxjQUFjLEVBQUUsY0FBYyxDQUFDLGNBQWM7d0JBQzdDLGFBQWEsRUFBRSxjQUFjLENBQUMsYUFBYTt3QkFDM0MsY0FBYyxFQUFFLGNBQWMsQ0FBQyxjQUFjO3dCQUM3QyxVQUFVLEVBQUUsY0FBYyxDQUFDLE9BQU8sRUFBRSxVQUFVO3dCQUM5QyxTQUFTLEVBQUUsY0FBYyxDQUFDLE9BQU8sRUFBRSxTQUFTO3dCQUM1QyxrQkFBa0IsRUFBRSxnQkFBZ0IsQ0FBQyxFQUFFO3dCQUN2QyxXQUFXLEVBQUUsV0FBVztxQkFDeEI7aUJBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixJQUFJLFlBQVksR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUUsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxDQUFDO2dCQUMvRCxnQkFBZ0IsR0FBRyxNQUFNLElBQUEscUNBQTBCLEVBQ2xEO29CQUNDLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsZ0JBQWdCLENBQUMsRUFBRTtxQkFDdkI7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLE1BQU0sRUFBRSxXQUFXO3dCQUNuQixhQUFhLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0I7d0JBQzNDLGtCQUFrQixFQUFFLE1BQU0sQ0FBQyxVQUFVO3dCQUNyQyxrQkFBa0IsRUFBRSxZQUFZO3dCQUNoQyxrQkFBa0IsRUFBRSxNQUFNLENBQUMsWUFBWSxHQUFHLDZDQUE2QztxQkFDdkY7aUJBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixNQUFNLFlBQVksR0FBRztvQkFDcEI7d0JBQ0MsUUFBUSxFQUFFLG1CQUFtQjt3QkFDN0IsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTTtxQkFDeEI7b0JBQ0Q7d0JBQ0MsUUFBUSxFQUFFLDJCQUEyQjt3QkFDckMsSUFBSSxFQUFFLFdBQVcsQ0FBQyxjQUFjO3FCQUNoQztvQkFDRDt3QkFDQyxRQUFRLEVBQUUsbUJBQW1CO3dCQUM3QixJQUFJLEVBQUUsV0FBVyxDQUFDLFNBQVM7cUJBQzNCO29CQUNEO3dCQUNDLFFBQVEsRUFBRSxvQkFBb0I7d0JBQzlCLElBQUksRUFBRSxXQUFXLENBQUMsVUFBVTtxQkFDNUI7aUJBQ0QsQ0FBQztnQkFDRixNQUFNLElBQUEsMENBQXNCLEVBQUMsWUFBWSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsTUFBTSxDQUFDLENBQUM7Z0JBQzlELElBQUksQ0FBQyxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsSUFBSSxDQUFDLGlCQUFpQixJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQjtvQkFDbEYsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdIQUF3SCxFQUN4SCx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILElBQUksQ0FBQyxNQUFNLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztvQkFDNUIsTUFBTSxJQUFJLDBCQUFXLENBQUMsb0RBQW9ELEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUNuSCxDQUFDO2dCQUNELDJCQUFZLENBQUMsSUFBSSxDQUFDLGlDQUFpQyxHQUFHLE1BQU0sQ0FBQyxFQUFFLEVBQUU7b0JBQ2hFLFVBQVUsRUFBRSxNQUFNLENBQUMsRUFBRTtvQkFDckIsWUFBWSxFQUFFLE1BQU0sQ0FBQyxVQUFVO29CQUMvQixZQUFZLEVBQUUsUUFBUTtvQkFDdEIsU0FBUyxFQUFFLFFBQVE7b0JBQ25CLEdBQUcsRUFBRTt3QkFDSixFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUU7d0JBQ2IsTUFBTSxFQUFFLE1BQU0sQ0FBQyxNQUFNO3dCQUNyQixZQUFZLEVBQUUsTUFBTSxDQUFDLFlBQVk7d0JBQ2pDLGNBQWMsRUFBRSxNQUFNLENBQUMsY0FBYzt3QkFDckMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxTQUFTO3dCQUMzQixTQUFTLEVBQUUsTUFBTSxDQUFDLFNBQVM7cUJBQzNCO2lCQUNELENBQUMsQ0FBQztnQkFDSCxJQUFJLGFBQWEsR0FBRyxFQUFFLEdBQUcsTUFBTSxFQUFFLGdCQUFnQixFQUFFLGdCQUFnQixFQUFFLENBQUM7Z0JBQ3RFLElBQUEsOEJBQWUsRUFBQyxhQUFhLENBQUMsRUFBRSxLQUFLLENBQUMsaUNBQWlDLEdBQUcsTUFBTSxDQUFDLEVBQUUsRUFBRTtvQkFDcEYsVUFBVSxFQUFFLE1BQU0sQ0FBQyxFQUFFO29CQUNyQixZQUFZLEVBQUUsTUFBTSxDQUFDLFVBQVU7b0JBQy9CLFNBQVMsRUFBRSxRQUFRO2lCQUNuQixDQUFDLENBQUM7Z0JBQ0gsSUFBSSx1QkFBdUIsR0FBRyxFQUFFLEdBQUcsZ0JBQWdCLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxDQUFDO2dCQUN6RSxJQUFJLENBQUMsQ0FBQyxTQUFTLEVBQUUsQ0FBQztvQkFDakIsTUFBTSxJQUFBLDRCQUFpQixFQUFDO3dCQUN2QixLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxTQUFTO3lCQUNmO3dCQUNELElBQUksRUFBRTs0QkFDTCxTQUFTLEVBQUU7Z0NBQ1YsSUFBSSxFQUFFLE1BQU0sQ0FBQyxFQUFFOzZCQUNmO3lCQUNEO3FCQUNELENBQUMsQ0FBQztnQkFDSixDQUFDO2dCQUNELE9BQU8sRUFBRSxNQUFNLEVBQUUsVUFBVSxFQUFFLGdCQUFnQixFQUFFLHVCQUF1QixFQUFFLENBQUM7WUFDMUUsQ0FBQyxDQUFDLENBQ0YsQ0FBQztZQUNGLE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7UUFFRixPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLEVBQUU7WUFDdEIsSUFBSSxNQUFNLENBQUMsTUFBTSxLQUFLLFdBQVcsRUFBRSxDQUFDO2dCQUNuQyxJQUFBLDBCQUFlLEVBQ2QsRUFBRSxNQUFNLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLEVBQUUsVUFBVSxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxFQUFFLGdCQUFnQixFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsZ0JBQWdCLEVBQUUsRUFDckgsYUFBYSxDQUNiLENBQUM7WUFDSCxDQUFDO2lCQUFNLElBQUksTUFBTSxDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksTUFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUMxRCxNQUFNLENBQUMsTUFBTSxHQUFHLEVBQUUsT0FBTyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxDQUFDO1lBQ2hGLENBQUM7WUFDRCxPQUFPLE1BQU0sQ0FBQztRQUNmLENBQUMsQ0FBQyxDQUFDO1FBQ0gsT0FBTyxPQUFPLENBQUM7SUFDaEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBM1FELHdEQTJRQztBQUVNLEtBQUssVUFBVSxlQUFlLENBQUMsTUFBOEI7SUFDbkUsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ2IsTUFBTSxJQUFJLDBCQUFXLENBQUMsb0VBQW9FLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1FBQ25JLENBQUM7UUFDRCxJQUFJLENBQUMsTUFBTSxDQUFDLGdCQUFnQixFQUFFLENBQUM7WUFDOUIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLG1HQUFtRyxFQUNuRyx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksSUFBSSxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDakQsSUFBSSxDQUFDLElBQUksRUFBRSxDQUFDO1lBQ1gsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNGQUFzRixFQUN0Rix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxJQUFJLEVBQUUsUUFBUSxDQUFDLENBQUM7UUFDdEQsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ2IsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDZFQUE2RSxFQUM3RSx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksV0FBVyxHQUFHLE1BQU0sSUFBQSw4QkFBbUIsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGtCQUFrQixFQUFFLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDM0csSUFBSSxDQUFDLFdBQVcsSUFBSSxDQUFDLFdBQVcsQ0FBQyxjQUFjLElBQUksQ0FBQyxXQUFXLENBQUMsY0FBYyxFQUFFLENBQUM7WUFDaEYsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLGdGQUFnRixFQUNoRix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEVBQUUsY0FBYyxFQUFFLGFBQWEsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUM5RixJQUFJLENBQUMsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQzdCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlFQUFpRSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUNoSSxDQUFDO1FBQ0QsSUFBSSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsY0FBYyxLQUFLLE1BQU0sRUFBRSxDQUFDO1lBQ3ZELElBQUksS0FBSyxHQUFHLE1BQU0sSUFBQSw0QkFBVyxFQUFDO2dCQUM3QixTQUFTLEVBQUUsTUFBTSxDQUFDLEVBQUU7Z0JBQ3BCLGFBQWEsRUFBRSxHQUFHLElBQUksQ0FBQyxVQUFVLEVBQUU7Z0JBQ25DLFVBQVUsRUFBRSxFQUFFLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUyxFQUFFLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUyxFQUFFLE1BQU0sRUFBRSxJQUFJLENBQUMsRUFBRSxFQUFFLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFO2FBQzlHLENBQUMsQ0FBQztZQUNILElBQUksQ0FBQyxLQUFLLElBQUksQ0FBQyxLQUFLLENBQUMsU0FBUyxFQUFFLENBQUM7Z0JBQ2hDLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGdEQUFnRCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUMvRyxDQUFDO1lBQ0QsOEJBQThCO1lBQzlCLCtDQUErQztZQUMvQyxxQkFBcUI7WUFDckIseUNBQXlDO1lBQ3pDLE1BQU07WUFDTixNQUFNLElBQUEscUNBQW9CLEVBQUM7Z0JBQzFCLFNBQVMsRUFBRSxLQUFLLENBQUMsU0FBUztnQkFDMUIsU0FBUyxFQUFFLFdBQVcsQ0FBQyxjQUFjO2FBQ3JDLENBQUMsQ0FBQztZQUNILElBQUksV0FBVyxHQUFHLE1BQU0sSUFBQSxnQ0FBZSxFQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQzVDLElBQUksaUJBQWlCLEdBQUcsRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQztZQUN4RCxJQUFJLFdBQVcsRUFBRSxXQUFXLEVBQUUsQ0FBQztnQkFDOUIsS0FBSyxJQUFJLFVBQVUsSUFBSSxXQUFXLEVBQUUsV0FBVyxFQUFFLENBQUM7b0JBQ2pELElBQUksVUFBVSxFQUFFLFNBQVMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxTQUFTLEVBQUUsRUFBRSxDQUFDO3dCQUNyRCxpQkFBaUIsQ0FBQyxTQUFTLENBQUMsR0FBRyxJQUFJLENBQUM7b0JBQ3JDLENBQUM7b0JBQ0QsSUFBSSxVQUFVLEVBQUUsU0FBUyxLQUFLLEdBQUcsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7d0JBQzVDLGlCQUFpQixDQUFDLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQztvQkFDbEMsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELElBQUksaUJBQWlCLENBQUMsSUFBSSxFQUFFLENBQUM7Z0JBQzVCLE1BQU0sSUFBQSxxQ0FBb0IsRUFBQyxLQUFLLENBQUMsU0FBUyxFQUFFLEdBQUcsSUFBSSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7WUFDM0QsQ0FBQztZQUNELElBQUksaUJBQWlCLENBQUMsT0FBTyxFQUFFLENBQUM7Z0JBQy9CLE1BQU0sSUFBQSxxQ0FBb0IsRUFBQyxLQUFLLENBQUMsU0FBUyxFQUFFLEdBQUcsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUM7WUFDcEUsQ0FBQztZQUNELE1BQU0sSUFBQSxzQ0FBb0IsRUFBQyxpQkFBaUIsRUFBRSxXQUFXLENBQUMsY0FBYyxDQUFDLENBQUM7WUFDMUUsSUFBSSxPQUFPLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLEdBQUcseUJBQXlCLEdBQUcsTUFBTSxDQUFDLEVBQUUsQ0FBQztZQUNoRixNQUFNLElBQUEscUNBQXFCLEVBQUMsT0FBTyxDQUFDLENBQUM7WUFDckMsTUFBTSxJQUFBLDJDQUEyQixFQUFDO2dCQUNqQyxRQUFRLEVBQUUsS0FBSztnQkFDZixRQUFRLEVBQUUsdUJBQXVCLE1BQU0sQ0FBQyxFQUFFLEVBQUU7Z0JBQzVDLEdBQUcsRUFBRSw4QkFBOEIsTUFBTSxDQUFDLEVBQUUsaUJBQWlCO2dCQUM3RCxHQUFHLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLEdBQUcseUJBQXlCLEdBQUcsTUFBTSxDQUFDLEVBQUUsR0FBRyxXQUFXO2dCQUNwRixlQUFlLEVBQUUsT0FBTztnQkFDeEIsT0FBTyxFQUFFLEVBQUU7YUFDWCxDQUFDLENBQUM7WUFDSCxJQUFJLG1CQUFtQixHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxJQUFJLENBQUMscUJBQXFCLENBQUMsQ0FBQztZQUM1RixNQUFNLElBQUksR0FBd0I7Z0JBQ2pDLCtEQUErRDtnQkFDL0QsTUFBTSxFQUFFLE1BQU07Z0JBQ2QsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2dCQUNuQixTQUFTLEVBQUU7b0JBQ1YsWUFBWSxFQUFFLENBQUMsTUFBVyxFQUFFLEVBQUU7d0JBQzdCLE9BQU8sTUFBTSxDQUFDO29CQUNmLENBQUM7aUJBQ0Q7YUFDRCxDQUFDO1lBQ0YsSUFBSSxtQkFBbUIsRUFBRSxRQUFRLElBQUksbUJBQW1CLEVBQUUsUUFBUSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDL0UsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixtQkFBbUIsRUFBRSxRQUFRLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUEwQixFQUFFLEVBQUU7b0JBQ3RFLElBQUksQ0FBQyxDQUFDLFdBQVcsS0FBSyxTQUFTLElBQUksQ0FBQyxDQUFDLEtBQUssSUFBSSxDQUFDLENBQUMsYUFBYSxJQUFJLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixFQUFFLENBQUM7d0JBQ3pGLElBQUksYUFBYSxHQUFHLElBQUEsa0NBQXlCLEVBQUMsQ0FBQyxDQUFDLEtBQUssRUFBRSxJQUFJLENBQUMsQ0FBQyxNQUFNLENBQUM7d0JBQ3BFLGFBQWEsR0FBRyxhQUFhLENBQUMsT0FBTyxDQUFDLGNBQWMsRUFBRSxjQUFjLENBQUMsQ0FBQzt3QkFDdEUsSUFBSSxHQUFHLEdBQUcsTUFBTSxJQUFBLDJDQUEyQixFQUFDOzRCQUMzQyxRQUFRLEVBQUUsS0FBSzs0QkFDZixRQUFRLEVBQUUsaUJBQWlCLE1BQU0sQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDLEVBQUUsRUFBRTs0QkFDOUMsR0FBRyxFQUFFLGtCQUFrQixhQUFhLEdBQUc7NEJBQ3ZDLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsR0FBRywyQkFBMkIsTUFBTSxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUMsRUFBRSxFQUFFOzRCQUMvRSxlQUFlLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLEdBQUcsMkJBQTJCLE1BQU0sQ0FBQyxFQUFFLEVBQUU7NEJBQ25GLE9BQU8sRUFBRSxFQUFFO3lCQUNYLENBQUMsQ0FBQztvQkFDSixDQUFDO2dCQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxtQkFBbUIsRUFBRSxvQkFBb0IsSUFBSSxtQkFBbUIsRUFBRSxvQkFBb0IsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ3ZHLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsbUJBQW1CLEVBQUUsb0JBQW9CLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxtQkFBbUIsRUFBRSxFQUFFO29CQUMzRSxJQUFJLGFBQWEsR0FBRyxJQUFBLGtDQUF5QixFQUFDLG1CQUFtQixFQUFFLElBQUksQ0FBQyxDQUFDLE1BQU0sQ0FBQztvQkFDaEYsSUFBSSxtQkFBbUIsRUFBRSxFQUFFLEVBQUUsQ0FBQzt3QkFDN0IsSUFBSSxHQUFHLEdBQUcsTUFBTSxJQUFBLDJDQUEyQixFQUFDOzRCQUMzQyxRQUFRLEVBQUUsS0FBSzs0QkFDZixRQUFRLEVBQUUsaUJBQWlCLE1BQU0sQ0FBQyxFQUFFLElBQUksbUJBQW1CLENBQUMsRUFDM0QsU0FBUyxtQkFBbUIsQ0FBQyxvQkFBb0IsQ0FBQyxPQUFPLENBQUMsbUJBQW1CLENBQUMsRUFBRTs0QkFDakYsR0FBRyxFQUFFLGtCQUFrQixhQUFhLEdBQUc7NEJBQ3ZDLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsR0FBRywwQ0FBMEMsTUFBTSxDQUFDLEVBQUUsSUFBSSxtQkFBbUIsQ0FBQyxFQUFFLEVBQUU7NEJBQ2hILGVBQWUsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsR0FBRywwQ0FBMEMsTUFBTSxDQUFDLEVBQUUsRUFBRTs0QkFDbEcsT0FBTyxFQUFFLEVBQUU7eUJBQ1gsQ0FBQyxDQUFDO29CQUNKLENBQUM7Z0JBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztZQUNILENBQUM7UUFDRixDQUFDO1FBQ0QsSUFBSSxhQUFhLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxjQUFjLEVBQUUsV0FBVyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQ2hILDJCQUFZLENBQUMsSUFBSSxDQUFDLGlDQUFpQyxHQUFHLE1BQU0sQ0FBQyxFQUFFLEVBQUU7WUFDaEUsVUFBVSxFQUFFLGFBQWEsQ0FBQyxFQUFFO1lBQzVCLFlBQVksRUFBRSxhQUFhLENBQUMsVUFBVTtZQUN0QyxZQUFZLEVBQUUsUUFBUTtZQUN0QixTQUFTLEVBQUUsV0FBVztZQUN0QixHQUFHLEVBQUU7Z0JBQ0osRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFO2dCQUNwQixNQUFNLEVBQUUsYUFBYSxDQUFDLE1BQU07Z0JBQzVCLFlBQVksRUFBRSxhQUFhLENBQUMsWUFBWTtnQkFDeEMsY0FBYyxFQUFFLGFBQWEsQ0FBQyxjQUFjO2dCQUM1QyxTQUFTLEVBQUUsYUFBYSxDQUFDLFNBQVM7Z0JBQ2xDLFNBQVMsRUFBRSxhQUFhLENBQUMsU0FBUzthQUNsQztTQUNELENBQUMsQ0FBQztRQUNILElBQUEsOEJBQWUsRUFBQyxhQUFhLENBQUMsRUFBRSxLQUFLLENBQUMsaUNBQWlDLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRTtZQUMzRixVQUFVLEVBQUUsYUFBYSxDQUFDLEVBQUU7WUFDNUIsWUFBWSxFQUFFLGFBQWEsQ0FBQyxVQUFVO1lBQ3RDLFNBQVMsRUFBRSxXQUFXO1NBQ3RCLENBQUMsQ0FBQztRQUNILE9BQU8sYUFBYSxDQUFDO0lBQ3RCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxNQUFNLEVBQUUsQ0FBQztZQUNaLElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEVBQUUsY0FBYyxFQUFFLFFBQVEsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUM3RyxJQUFBLDhCQUFlLEVBQUMsYUFBYSxDQUFDLEVBQUUsS0FBSyxDQUFDLHlCQUF5QixFQUFFO2dCQUNoRSxVQUFVLEVBQUUsYUFBYSxFQUFFLEVBQUU7Z0JBQzdCLFlBQVksRUFBRSxhQUFhLEVBQUUsVUFBVTtnQkFDdkMsU0FBUyxFQUFFLGtCQUFrQjthQUM3QixDQUFDLENBQUM7UUFDSixDQUFDO1FBQ0QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQW5LRCwwQ0FtS0M7QUFFTSxLQUFLLFVBQVUsaUJBQWlCLENBQUMsTUFBOEI7SUFDckUsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDLE1BQU0sQ0FBQyxnQkFBZ0I7WUFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxpQkFBaUIsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDeEgsSUFBSSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsaUJBQWlCLEtBQUssV0FBVyxJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxjQUFjLEtBQUssV0FBVyxFQUFFLENBQUM7WUFDekgsSUFBSSxJQUFJLEdBQVcsTUFBTSxDQUFDLGdCQUFnQixFQUFFLGdCQUFnQixDQUFDO1lBQzdELElBQUksTUFBTSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsRUFBRSxDQUFDO2dCQUMxQixJQUFJLEdBQUcsR0FBb0IsTUFBTSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDaEQsR0FBRyxDQUFDLEtBQUssQ0FBQyxHQUFHLEVBQUU7b0JBQ2QsMkJBQVksQ0FBQyxJQUFJLENBQUMsMkRBQTJELEdBQUcsTUFBTSxDQUFDLEVBQUUsRUFBRTt3QkFDMUYsVUFBVSxFQUFFLE1BQU0sQ0FBQyxFQUFFO3dCQUNyQixZQUFZLEVBQUUsTUFBTSxDQUFDLFVBQVU7d0JBQy9CLFNBQVMsRUFBRSxhQUFhO3dCQUN4QixHQUFHLEVBQUU7NEJBQ0osR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFOzRCQUNiLE1BQU0sRUFBRSxFQUFFLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLE1BQU0sRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLGtCQUFrQixFQUFFLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxFQUFFLEVBQUUsRUFBRTt5QkFDdEc7cUJBQ0QsQ0FBQyxDQUFDO29CQUNILElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxLQUFLLENBQUMsK0NBQStDLEVBQUU7d0JBQy9FLFVBQVUsRUFBRSxNQUFNLEVBQUUsRUFBRTt3QkFDdEIsWUFBWSxFQUFFLE1BQU0sRUFBRSxVQUFVO3dCQUNoQyxTQUFTLEVBQUUsYUFBYTtxQkFDeEIsQ0FBQyxDQUFDO2dCQUNKLENBQUMsQ0FBQyxDQUFDO2dCQUNILE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLEdBQUcsU0FBUyxDQUFDO1lBQ2xDLENBQUM7UUFDRixDQUFDO1FBQ0QsSUFBSSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsY0FBYyxLQUFLLE1BQU0sRUFBRSxDQUFDO1lBQ3ZELE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLDZDQUFnQyxDQUFDLEVBQUUsU0FBUyxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsY0FBYyxFQUFFLE1BQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDcEgsTUFBTSxTQUFTLENBQUMsSUFBSSxDQUFDLElBQUksNkNBQWdDLENBQUMsRUFBRSxTQUFTLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxjQUFjLEVBQUUsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2SCxNQUFNLElBQUEsNkJBQWEsRUFBQyx1QkFBdUIsTUFBTSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7WUFDeEQsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsMENBQStCLEVBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsQ0FBQyxDQUFDO1lBQ25HLElBQUksbUJBQW1CLEVBQUUsUUFBUSxJQUFJLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQy9FLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsbUJBQW1CLEVBQUUsUUFBUSxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBMEIsRUFBRSxFQUFFO29CQUN0RSxJQUFJLENBQUMsQ0FBQyxXQUFXLEtBQUssU0FBUyxJQUFJLENBQUMsQ0FBQyxLQUFLLEVBQUUsQ0FBQzt3QkFDNUMsTUFBTSxJQUFBLDZCQUFhLEVBQUMsaUJBQWlCLE1BQU0sQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7b0JBQzNELENBQUM7Z0JBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztZQUNILENBQUM7WUFDRCxJQUFJLFNBQVMsR0FBUSxTQUFTLENBQUM7WUFDL0IsR0FBRyxDQUFDO2dCQUNILE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSw2Q0FBZ0MsQ0FBQyxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDO2dCQUN4RixNQUFNLGlCQUFpQixHQUFHLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO2dCQUNqRSxJQUFJLGlCQUFpQixDQUFDLG9CQUFvQixFQUFFLENBQUM7b0JBQzVDLE1BQU0sSUFBSSxHQUFHLGlCQUFpQixDQUFDLG9CQUFvQixDQUFDLElBQUksQ0FDdkQsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxjQUFjLEVBQUUsZUFBZSxLQUFLLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxHQUFHLHlCQUF5QixHQUFHLE1BQU0sQ0FBQyxFQUFFLENBQzlHLENBQUM7b0JBQ0YsSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDO3dCQUN0QixrRUFBa0U7d0JBQ2xFLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLDhDQUFpQyxDQUFDLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLENBQUM7b0JBQ2hGLENBQUM7Z0JBQ0YsQ0FBQztnQkFDRCxTQUFTLEdBQUcsaUJBQWlCLENBQUMsU0FBUyxDQUFDO1lBQ3pDLENBQUMsUUFBUSxTQUFTLEVBQUU7WUFDcEIsSUFBSSxXQUFXLEdBQUcsTUFBTSxJQUFBLDhCQUFtQixFQUFDO2dCQUMzQyxLQUFLLEVBQUUsRUFBRSxrQkFBa0IsRUFBRSxNQUFNLENBQUMsZ0JBQWdCLEVBQUUsRUFBRSxFQUFFO2dCQUMxRCxNQUFNLEVBQUUsRUFBRSxjQUFjLEVBQUUsSUFBSSxFQUFFO2FBQ2hDLENBQUMsQ0FBQztZQUNILElBQUksV0FBVyxJQUFJLFdBQVcsQ0FBQyxjQUFjLEVBQUUsQ0FBQztnQkFDL0MsTUFBTSwyQkFBMkIsR0FBRyxJQUFJLHdDQUEyQixDQUFDO29CQUNuRSxTQUFTLEVBQUUsTUFBTSxDQUFDLEVBQUU7b0JBQ3BCLFNBQVMsRUFBRSxXQUFXLENBQUMsY0FBYztpQkFDckMsQ0FBQyxDQUFDO2dCQUNILE1BQU0sUUFBUSxHQUFHLE1BQU0sU0FBUyxDQUFDLElBQUksQ0FBQywyQkFBMkIsQ0FBQyxDQUFDO1lBQ3BFLENBQUM7WUFDRCxNQUFNLElBQUEsNEJBQVcsRUFBQyxFQUFFLFNBQVMsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUM3QyxDQUFDO1FBQ0QsSUFBSSxhQUFhLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxjQUFjLEVBQUUsU0FBUyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQzlHLDJCQUFZLENBQUMsSUFBSSxDQUFDLG9DQUFvQyxHQUFHLGFBQWEsQ0FBQyxFQUFFLEVBQUU7WUFDMUUsVUFBVSxFQUFFLGFBQWEsQ0FBQyxFQUFFO1lBQzVCLFlBQVksRUFBRSxhQUFhLENBQUMsVUFBVTtZQUN0QyxZQUFZLEVBQUUsUUFBUTtZQUN0QixTQUFTLEVBQUUsYUFBYTtZQUN4QixHQUFHLEVBQUU7Z0JBQ0osTUFBTSxFQUFFLEVBQUUsYUFBYSxFQUFFLEVBQUUsRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsa0JBQWtCLEVBQUUsYUFBYSxFQUFFLGdCQUFnQixFQUFFLEVBQUUsRUFBRSxFQUFFO2FBQzVHO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBQSw4QkFBZSxFQUFDLGFBQWEsQ0FBQyxFQUFFLEtBQUssQ0FBQyxvQ0FBb0MsRUFBRTtZQUMzRSxVQUFVLEVBQUUsYUFBYSxFQUFFLEVBQUU7WUFDN0IsWUFBWSxFQUFFLGFBQWEsRUFBRSxVQUFVO1lBQ3ZDLFNBQVMsRUFBRSxhQUFhO1NBQ3hCLENBQUMsQ0FBQztRQUNILE9BQU8sYUFBYSxDQUFDO0lBQ3RCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxFQUFFLEtBQUssQ0FBQyw0REFBNEQsQ0FBQyxDQUFDO1FBQzdGLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUF4RkQsOENBd0ZDO0FBRU0sS0FBSyxVQUFVLGtCQUFrQixDQUFDLE1BZXhDO0lBQ0EsTUFBTSxDQUFDLElBQUksR0FBRztRQUNiLFVBQVUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVU7UUFDbEMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUztRQUNoQyxTQUFTLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTO1FBQ2hDLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWM7UUFDMUMsWUFBWSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsWUFBWTtRQUN0QyxRQUFRLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRO1FBQzlCLFVBQVUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVU7UUFDbEMsV0FBVyxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVztRQUNwQyxZQUFZLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxZQUFZO1FBQ3RDLFNBQVMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVM7UUFDaEMsZ0JBQWdCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxnQkFBZ0I7S0FDOUMsQ0FBQztJQUVGLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlCQUFpQixFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUNuRyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxJQUFJLE1BQU0sQ0FBQyxNQUFNLENBQUMsVUFBVSxLQUFLLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDbkYsSUFBSSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7WUFDbEUsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO2dCQUNmLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGdFQUFnRSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUMvSCxDQUFDO1FBQ0YsQ0FBQztRQUNELElBQUksT0FBTyxHQUE0QixJQUFJLENBQUM7UUFDNUMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsSUFBSSxNQUFNLENBQUMsTUFBTSxDQUFDLFNBQVMsS0FBSyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO1lBQ2hGLE9BQU8sR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUMzRCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7Z0JBQ2QsTUFBTSxJQUFJLDBCQUFXLENBQUMsOERBQThELEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1lBQzdILENBQUM7UUFDRixDQUFDO1FBQ0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsS0FBSyxNQUFNLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDO1lBQ2hGLElBQUksT0FBTyxHQUFHLE1BQU0sSUFBQSw4QkFBbUIsRUFBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQy9ELElBQUksQ0FBQyxPQUFPO2dCQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhEQUE4RCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztpQkFDckksQ0FBQztnQkFDTCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsOEJBQW1CLEVBQUM7b0JBQy9DLEtBQUssRUFBRTt3QkFDTixVQUFVLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVO3dCQUNsQyxTQUFTLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTO3FCQUNoQztpQkFDRCxDQUFDLENBQUM7Z0JBQ0gsSUFBSSxlQUFlO29CQUNsQixNQUFNLElBQUksMEJBQVcsQ0FBQyxzREFBc0QsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7WUFDdEgsQ0FBQztRQUNGLENBQUM7UUFDRCxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxXQUFXLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVyxFQUFFLE1BQU0sSUFBSSxDQUFDLEVBQUUsQ0FBQztZQUM3RyxNQUFNLElBQUksMEJBQVcsQ0FBQyw0RUFBNEUsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDM0ksQ0FBQztRQUNELElBQUksT0FBTyxFQUFFLENBQUM7WUFDYixNQUFNLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSw2Q0FBZ0MsQ0FBQyxFQUFFLFNBQVMsRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUUsRUFBRSxjQUFjLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDckksTUFBTSxJQUFBLHFDQUFvQixFQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsRUFBRSxFQUFFLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDO1lBQzNFLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxNQUFNLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUNuRSxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQ2IsTUFBTSxJQUFJLDBCQUFXLENBQUMsNkRBQTZELEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1lBQzVILENBQUM7WUFDRCxJQUFJLE1BQU0sQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsZ0JBQWdCLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7Z0JBQ3RHLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG1FQUFtRSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUNsSSxDQUFDO1lBQ0QsTUFBTSxJQUFBLDRCQUFXLEVBQUM7Z0JBQ2pCLFNBQVMsRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUU7Z0JBQzNCLFVBQVUsRUFBRTtvQkFDWCxTQUFTLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTO29CQUNsQyxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxNQUFNO29CQUM1QixTQUFTLEVBQUUsTUFBTSxFQUFFLFNBQVM7b0JBQzVCLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtpQkFDbkI7YUFDRCxDQUFDLENBQUM7WUFFSCxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7Z0JBQ2hDLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLEtBQUssV0FBVyxFQUFFLENBQUM7b0JBQ2hELE1BQU0saUJBQWlCLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO2dCQUN4QyxDQUFDO3FCQUFNLENBQUM7b0JBQ1AsTUFBTSxlQUFlLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO2dCQUN0QyxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7UUFDRCxJQUFJLE1BQU0sRUFBRSxNQUFNLEVBQUUsUUFBUSxJQUFJLE1BQU0sRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLE1BQU0sS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUM3RSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxFQUFFLEdBQUksTUFBTSxDQUFDLE1BQU0sQ0FBQyxRQUFnQyxFQUFFLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxFQUFFLENBQUM7UUFDN0csQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxNQUFNLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLENBQUM7UUFDckQsQ0FBQztRQUNELElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLEdBQUcsTUFBTSxDQUFDLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUMxRyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxLQUFLLE1BQU0sQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDaEYsTUFBTSxJQUFBLDRCQUFpQixFQUFDO2dCQUN2QixLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUztpQkFDekI7Z0JBQ0QsSUFBSSxFQUFFO29CQUNMLFNBQVMsRUFBRTt3QkFDVixJQUFJLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFO3FCQUN0QjtpQkFDRDthQUNELENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQyw2QkFBNkIsR0FBRyxhQUFhLENBQUMsRUFBRSxFQUFFO1lBQ25FLFVBQVUsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUM1QixZQUFZLEVBQUUsYUFBYSxDQUFDLFVBQVU7WUFDdEMsWUFBWSxFQUFFLFFBQVE7WUFDdEIsU0FBUyxFQUFFLFFBQVE7WUFDbkIsR0FBRyxFQUFFO2dCQUNKLE1BQU0sRUFBRSxFQUFFLGFBQWEsRUFBRSxFQUFFLEVBQUUsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLGtCQUFrQixFQUFFLGFBQWEsRUFBRSxnQkFBZ0IsRUFBRSxFQUFFLEVBQUUsRUFBRTthQUM1RztTQUNELENBQUMsQ0FBQztRQUNILElBQUEsOEJBQWUsRUFBQyxhQUFhLENBQUMsRUFBRSxLQUFLLENBQUMsNkJBQTZCLEVBQUU7WUFDcEUsVUFBVSxFQUFFLGFBQWEsRUFBRSxFQUFFO1lBQzdCLFlBQVksRUFBRSxhQUFhLEVBQUUsVUFBVTtZQUN2QyxTQUFTLEVBQUUsUUFBUTtTQUNuQixDQUFDLENBQUM7UUFDSCxPQUFPLGFBQWEsQ0FBQztJQUN0QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUE5SEQsZ0RBOEhDO0FBRU0sS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxTQUFvQyxFQUNwQyxJQUFzRTtJQUV0RSxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7WUFDckMsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1NBQ3pCLENBQUM7UUFDRixJQUFJLGdCQUFnQixHQUFHLE1BQU0sSUFBQSw4QkFBbUIsRUFBQztZQUNoRCxLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLFNBQVMsRUFBRSxFQUFFO2FBQ2pCO1lBQ0QsSUFBSSxFQUFFLElBQUk7U0FDVixDQUFDLENBQUM7UUFDSCxPQUFPLGdCQUFnQixDQUFDO0lBQ3pCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQW5CRCxzREFtQkMifQ==