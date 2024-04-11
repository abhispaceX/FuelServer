"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleDeviceUpdate = exports.deProvisionDevice = exports.provisionDevice = exports.handleDeviceCreateMany = exports.handleDeviceCreate = void 0;
const client_iot_1 = require("@aws-sdk/client-iot");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
const ctrl_iot_policy_1 = require("../mqtt/ctrl-iot-policy");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../../data/prisma");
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
            (0, services_1.srvcConnectionPolicyUpdate)({
                where: {
                    id: connectionPolicy.id,
                },
                data: {
                    apiKey: accessToken,
                    authorizerUrl: process.env.AWS_IOT_AUTH_URL,
                    authorizerClientId: device.deviceName,
                    authorizerPassword: accessToken,
                    authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot_authorizer",
                },
            });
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
                (0, services_1.srvcConnectionPolicyUpdate)({
                    where: {
                        id: connectionPolicy.id,
                    },
                    data: {
                        apiKey: accessToken,
                        authorizerUrl: process.env.AWS_IOT_AUTH_URL,
                        authorizerClientId: device.deviceName,
                        authorizerPassword: accessToken,
                        authorizerUsername: device.serialNumber + "?x-amz-customauthorizer-name=iot_authorizer",
                    },
                });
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
        if (!device)
            throw new Error("Invalid Device Id, Device Could not be found.");
        let item = await (0, services_1.srvcItemReadById)(device.itemId);
        if (!item)
            throw new Error("Invalid Device, Could not find associated Item for this Device.");
        if (!device.ConnectionPolicy)
            throw new Error("Invalid Device, Could not find associated Connection Policy for this Device.");
        let vendor = await (0, services_1.srvcVendorReadById)(item?.vendorId);
        if (!vendor)
            throw new Error("Invalid Vendor Id, could not create a Device Sync Link");
        let certificate = await (0, services_1.srvcCertificateRead)({ where: { connectionPolicyId: device.ConnectionPolicy.id } });
        if (!certificate || !certificate.certificatePEM || !certificate.certificateARN)
            throw new Error("Something went wrong when creating the Device, Invalid Certificate Generation.");
        await (0, services_1.srvcDeviceUpdate)({ where: { id: device.id }, data: { provisionState: "IN_PROGRESS" } });
        if (!item || !item.ItemType)
            throw new Error("Invalid ItemType. Something went wrong when creating this Item.");
        if (device.ConnectionPolicy.connectionType === "MQTT") {
            let thing = await (0, ctrl_iot_thing_1.createThing)({
                thingName: device.id,
                thingTypeName: `${item.itemTypeId}`,
                attributes: { projectId: device.projectId, organizationId: vendor.organizationId, itemId: item.id, vendorId: vendor.id },
            });
            if (!thing || !thing.thingName)
                throw new Error("Something went wrong when creating the Device.");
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
            if (communicationPolicy?.Messages && communicationPolicy?.Messages.length > 0) {
                await Promise.all(communicationPolicy?.Messages.map(async (e) => {
                    if (e.commandType === "PUBLISH" && e.topic) {
                        let modifiedTopic = e.topic.replace("@{deviceId}", device.id);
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
        let updatedDevice = await (0, services_1.srvcDeviceUpdate)({ where: { id: params.device.id }, data: { ...params.data } });
        return updatedDevice;
    }
    catch (err) {
        throw err;
    }
}
exports.handleDeviceUpdate = handleDeviceUpdate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtZGV2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUNBLG9EQU02QjtBQUU3QiwyREFRZ0M7QUFDaEMseURBQTBHO0FBQzFHLHVFQUFxRjtBQUVyRixrREFtQjZCO0FBRzdCLDZEQUErRDtBQUMvRCxnRUFBK0I7QUFDL0IsOENBQTBDO0FBV25DLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxJQUF3QixFQUFFLGNBQXNCO0lBQ3hGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7WUFDekIsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO1lBQ25CLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtZQUMvQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1NBQzNCLENBQUM7UUFDRixNQUFNLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLFVBQVUsRUFBRSxnQkFBZ0IsRUFBRSxXQUFXLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQzVHLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksR0FBeUIsTUFBTSxJQUFBLDJCQUFnQixFQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUNyRSxJQUFJLENBQUMsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsSUFBSSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsSUFBSSxDQUFDLElBQUksQ0FBQyxtQkFBbUIsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRO2dCQUNwRyxNQUFNLElBQUksS0FBSyxDQUFDLDBFQUEwRSxDQUFDLENBQUM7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