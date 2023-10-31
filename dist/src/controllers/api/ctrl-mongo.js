"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ctrlCreateManyTransaction = exports.ctrlCreateTransaction = exports.ctrlUpdateManyMessagingPolicy = exports.ctrlUpdateMessagingPolicy = exports.ctrlDeleteManyMessagingPolicy = exports.ctrlDeleteMessagingPolicy = exports.ctrlReadManyMessagingPolicy = exports.ctrlReadMessagingPolicy = exports.ctrlCreateManyMessagingPolicy = exports.ctrlCreateMessagingPolicy = exports.ctrlUpdateManyItemType = exports.ctrlUpdateItemType = exports.ctrlDeleteManyItemType = exports.ctrlDeleteItemType = exports.ctrlReadManyItemType = exports.ctrlReadItemType = exports.ctrlCreateManyItemType = exports.ctrlCreateItemType = exports.ctrlUpdateManyItem = exports.ctrlUpdateItem = exports.ctrlDeleteManyItem = exports.ctrlDeleteItem = exports.ctrlReadManyItem = exports.ctrlReadItem = exports.ctrlCreateManyItem = exports.ctrlCreateItem = exports.ctrlUpdateManyDevice = exports.ctrlUpdateDevice = exports.ctrlDeleteManyDevice = exports.ctrlDeleteDevice = exports.ctrlReadManyDevice = exports.ctrlReadDevice = exports.ctrlCreateManyDevice = exports.ctrlCreateDevice = exports.ctrlUpdateManyCommunicationPolicy = exports.ctrlUpdateCommunicationPolicy = exports.ctrlDeleteManyCommunicationPolicy = exports.ctrlDeleteCommunicationPolicy = exports.ctrlReadManyCommunicationPolicy = exports.ctrlReadCommunicationPolicy = exports.ctrlCreateManyCommunicationPolicy = exports.ctrlCreateCommunicationPolicy = exports.ctrlUpdateManyAction = exports.ctrlUpdateAction = exports.ctrlDeleteManyAction = exports.ctrlDeleteAction = exports.ctrlReadManyAction = exports.ctrlReadAction = exports.ctrlCreateManyAction = exports.ctrlCreateAction = void 0;
exports.ctrlUpdateManyTransaction = exports.ctrlUpdateTransaction = exports.ctrlDeleteManyTransaction = exports.ctrlDeleteTransaction = exports.ctrlReadManyTransaction = exports.ctrlReadTransaction = void 0;
const srvc_action_1 = require("../../data/services/srvc-action");
const srvc_communicationPolicy_1 = require("../../data/services/srvc-communicationPolicy");
const srvc_device_1 = require("../../data/services/srvc-device");
const srvc_item_1 = require("../../data/services/srvc-item");
const srvc_itemType_1 = require("../../data/services/srvc-itemType");
const srvc_messagingPolicy_1 = require("../../data/services/srvc-messagingPolicy");
const srvc_transaction_1 = require("../../data/services/srvc-transaction");
const ctr_iot_thing_1 = require("../mqtt/ctr-iot-thing");
const srvc_connectionPolicy_1 = require("../../data/services/srvc-connectionPolicy");
const ctr_iot_shadow_1 = require("../mqtt/ctr-iot-shadow");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
async function ctrlCreateAction(data) {
    try {
        let action = await (0, srvc_action_1.createOneAction)(data);
        serverLogger_1.serverLogger.info("Action Successfully Generated: " + action.id);
        return action;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateAction = ctrlCreateAction;
async function ctrlCreateManyAction(data) {
    try {
        let actions = await (0, srvc_action_1.createManyAction)(data);
        serverLogger_1.serverLogger.info(actions.length + " Actions Successfully Generated");
        return actions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyAction = ctrlCreateManyAction;
async function ctrlReadAction(data) {
    try {
        let action = await (0, srvc_action_1.readOneAction)(data);
        serverLogger_1.serverLogger.info("Action Retrieved Successfully: " + action?.id);
        return action;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadAction = ctrlReadAction;
async function ctrlReadManyAction(data) {
    try {
        let actions = await (0, srvc_action_1.readManyAction)(data);
        serverLogger_1.serverLogger.info(actions.length + " Actions Successfully Retrieved");
        return actions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyAction = ctrlReadManyAction;
async function ctrlDeleteAction(data) {
    try {
        let action = await (0, srvc_action_1.deleteOneAction)(data);
        serverLogger_1.serverLogger.info("Action Deleted Successfully: " + action.id);
        return action;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteAction = ctrlDeleteAction;
async function ctrlDeleteManyAction(data) {
    try {
        let actions = await (0, srvc_action_1.deleteManyAction)(data);
        serverLogger_1.serverLogger.info(actions.count + " Actions Deleted Successfully: ");
        return actions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyAction = ctrlDeleteManyAction;
async function ctrlUpdateAction(data) {
    try {
        let action = await (0, srvc_action_1.updateOneAction)(data);
        serverLogger_1.serverLogger.info("Action Updated Successfully: " + action.id);
        return action;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateAction = ctrlUpdateAction;
async function ctrlUpdateManyAction(data) {
    try {
        let actions = await (0, srvc_action_1.updateManyAction)(data);
        serverLogger_1.serverLogger.info(actions.count + " Actions Updated Successfully: ");
        return actions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyAction = ctrlUpdateManyAction;
async function ctrlCreateCommunicationPolicy(data) {
    try {
        let communicationPolicy = await (0, srvc_communicationPolicy_1.createOneCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info("CommunicationPolicy Successfully Generated: " + communicationPolicy.id);
        return communicationPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateCommunicationPolicy = ctrlCreateCommunicationPolicy;
async function ctrlCreateManyCommunicationPolicy(data) {
    try {
        let communicationPolicies = await (0, srvc_communicationPolicy_1.createManyCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info(communicationPolicies.length + " CommunicationPolicies Successfully Generated");
        return communicationPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyCommunicationPolicy = ctrlCreateManyCommunicationPolicy;
async function ctrlReadCommunicationPolicy(data) {
    try {
        let communicationPolicy = await (0, srvc_communicationPolicy_1.readOneCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info("CommunicationPolicy Retrieved Successfully: " + communicationPolicy?.id);
        return communicationPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadCommunicationPolicy = ctrlReadCommunicationPolicy;
async function ctrlReadManyCommunicationPolicy(data) {
    try {
        let communicationPolicies = await (0, srvc_communicationPolicy_1.readManyCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info(communicationPolicies.length + " CommunicationPolicies Successfully Retrieved");
        return communicationPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyCommunicationPolicy = ctrlReadManyCommunicationPolicy;
async function ctrlDeleteCommunicationPolicy(data) {
    try {
        let communicationPolicy = await (0, srvc_communicationPolicy_1.deleteOneCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
        return communicationPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteCommunicationPolicy = ctrlDeleteCommunicationPolicy;
async function ctrlDeleteManyCommunicationPolicy(data) {
    try {
        let communicationPolicies = await (0, srvc_communicationPolicy_1.deleteManyCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info(communicationPolicies.count + " CommunicationPolicies Deleted Successfully: ");
        return communicationPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyCommunicationPolicy = ctrlDeleteManyCommunicationPolicy;
async function ctrlUpdateCommunicationPolicy(data) {
    try {
        if (!data.bootMessage.id || !data.statusValidateMessage.id || !data.terminateMessage.id) {
            let messagingPolicy = await prisma_1.mongo.communicationPolicy.findUnique({
                where: {
                    id: data.communicationPolicy.where.id,
                },
                select: {
                    BootMessage: true,
                    StatusValidateMessage: true,
                    TerminateMessage: true
                }
            });
            if (data.bootMessage && messagingPolicy?.BootMessage.length !== 0) {
                throw "BootMessage already exist in CommunicationPolicy " + data.communicationPolicy.where.id;
            }
            if (data.statusValidateMessage && messagingPolicy?.StatusValidateMessage.length !== 0) {
                throw "StatusValidateMessage already exist in CommunicationPolicy " + data.communicationPolicy.where.id;
            }
            if (data.terminateMessage && messagingPolicy?.TerminateMessage.length !== 0) {
                throw "TerminateMessage already exist in CommunicationPolicy " + data.communicationPolicy.where.id;
            }
        }
        let communicationPolicy = await (0, srvc_communicationPolicy_1.updateOneCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info("CommunicationPolicy Updated Successfully: " + communicationPolicy.id);
        return communicationPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateCommunicationPolicy = ctrlUpdateCommunicationPolicy;
async function ctrlUpdateManyCommunicationPolicy(data) {
    try {
        let communicationPolicies = await (0, srvc_communicationPolicy_1.updateManyCommunicationPolicy)(data);
        serverLogger_1.serverLogger.info(communicationPolicies.count + " CommunicationPolicies Updated Successfully: ");
        return communicationPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyCommunicationPolicy = ctrlUpdateManyCommunicationPolicy;
async function ctrlCreateDevice(data) {
    try {
        let device = await (0, srvc_device_1.createOneDevice)(data);
        let item = await prisma_1.mongo.item.findFirst({ where: { id: device.itemId }, include: { ItemType: true } });
        let thing = await (0, ctr_iot_thing_1.createThing)({ thingName: device.deviceName, thingTypeName: item?.ItemType?.name });
        if (thing.thingName && item && item.ItemType) {
            let shadow = await (0, ctr_iot_shadow_1.getThingShadow)(thing.thingName);
            let certificate = await (0, ctr_iot_thing_1.createCertificate)();
            if (certificate && certificate.certificatePem) {
                let registerCert = await (0, ctr_iot_thing_1.registerCertificate)({ certificatePem: certificate.certificatePem, status: "ACTIVE" });
                if (registerCert && registerCert.certificateArn) {
                    let attachCert = await (0, ctr_iot_thing_1.attachThingPrincipal)({ thingName: thing.thingName, principal: registerCert.certificateArn });
                    let communicationPolicy = await (0, srvc_connectionPolicy_1.createOneConnectionPolicy)({
                        connectionPolicy: {
                            data: {
                                connectionString: "",
                                CommunicationPolicy: { connect: { id: device.communicationPolicyId } },
                                shadowName: thing.thingName,
                                Certificate: {
                                    create: {
                                        certificateARN: certificate.certificateArn,
                                        certificateId: certificate.certificateId,
                                        certificatePEM: certificate.certificatePem,
                                        privateKey: certificate.keyPair?.PrivateKey,
                                        publicKey: certificate.keyPair?.PublicKey,
                                    },
                                },
                                Device: { connect: { id: device.id } },
                                protocol: "MQTT",
                                connectionType: "MQTT",
                            },
                        },
                    });
                    await (0, ctr_iot_thing_1.addThingToThingGroup)(thing.thingName, `item-${item.name}-${item.vendor}`);
                    await (0, ctr_iot_thing_1.addThingToThingGroup)(thing.thingName, `item-${item.ItemType.name}-${item.ItemType.vendorId}`);
                    let projectGroup = await (0, ctr_iot_thing_1.createThingGroup)({ thingGroupName: `project-${device?.projectId}` });
                    await (0, ctr_iot_thing_1.addThingToThingGroup)(thing.thingName, `project-${device?.projectId}`);
                }
            }
        }
        serverLogger_1.serverLogger.info("Device Successfully Generated: " + device.id);
        return device;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateDevice = ctrlCreateDevice;
async function ctrlCreateManyDevice(data) {
    try {
        let devices = await (0, srvc_device_1.createManyDevice)(data);
        serverLogger_1.serverLogger.info(devices.length + " Devices Successfully Generated");
        return devices;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyDevice = ctrlCreateManyDevice;
async function ctrlReadDevice(data) {
    try {
        let device = await (0, srvc_device_1.readOneDevice)(data);
        serverLogger_1.serverLogger.info("Device Retrieved Successfully: " + device?.id);
        return device;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadDevice = ctrlReadDevice;
async function ctrlReadManyDevice(data) {
    try {
        let devices = await (0, srvc_device_1.readManyDevice)(data);
        serverLogger_1.serverLogger.info(devices.length + " Devices Successfully Retrieved");
        return devices;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyDevice = ctrlReadManyDevice;
async function ctrlDeleteDevice(data) {
    try {
        let device = await (0, srvc_device_1.deleteOneDevice)(data);
        serverLogger_1.serverLogger.info("Device Deleted Successfully: " + device.id);
        return device;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteDevice = ctrlDeleteDevice;
async function ctrlDeleteManyDevice(data) {
    try {
        let devices = await (0, srvc_device_1.deleteManyDevice)(data);
        serverLogger_1.serverLogger.info(devices.count + " Devices Deleted Successfully: ");
        return devices;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyDevice = ctrlDeleteManyDevice;
async function ctrlUpdateDevice(data) {
    try {
        let device = await (0, srvc_device_1.updateOneDevice)(data);
        serverLogger_1.serverLogger.info("Device Updated Successfully: " + device.id);
        return device;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateDevice = ctrlUpdateDevice;
async function ctrlUpdateManyDevice(data) {
    try {
        let devices = await (0, srvc_device_1.updateManyDevice)(data);
        serverLogger_1.serverLogger.info(devices.count + " Devices Updated Successfully: ");
        return devices;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyDevice = ctrlUpdateManyDevice;
async function ctrlCreateItem(data) {
    try {
        let attributes = {};
        let item = await (0, srvc_item_1.createOneItem)(data);
        let configuration = await prisma_1.mongo.configuration.findFirst({ where: { id: item.configuration }, select: { parameter: true } });
        let parameters = await prisma_1.mongo.parameter.findMany({
            where: {
                id: {
                    in: configuration?.parameter,
                },
            },
        });
        parameters.map((e) => {
            if (e.type) {
                if (e.type !== "STRING") {
                    if (e.type === "JSON" || e.type === "STRING_ARRAY") {
                        attributes[e.name] = JSON.stringify(e.value ? [e.type] : Object);
                        return;
                    }
                    else {
                        attributes[e.name] = String(e.value);
                        return;
                    }
                }
                attributes[e.name] = e.value[e.type];
                return;
            }
            else
                return;
        });
        let tags = item.tags.map((e, i) => {
            return { Key: `${i}`, Value: `${e}` };
        });
        let itemThingGroup = await (0, ctr_iot_thing_1.createThingGroup)({
            thingGroupName: `item-${item.name}-${item.vendor}`,
            description: item.description || "",
            tags: tags,
            attributes: attributes,
        });
        serverLogger_1.serverLogger.info("Item Successfully Generated: " + item.id);
        return { item, itemThingGroup };
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateItem = ctrlCreateItem;
async function ctrlCreateManyItem(data) {
    try {
        let items = await (0, srvc_item_1.createManyItem)(data);
        serverLogger_1.serverLogger.info(items.length + " Items Successfully Generated");
        return items;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyItem = ctrlCreateManyItem;
async function ctrlReadItem(data) {
    try {
        let item = await (0, srvc_item_1.readOneItem)(data);
        serverLogger_1.serverLogger.info("Item Retrieved Successfully: " + item?.id);
        return item;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadItem = ctrlReadItem;
async function ctrlReadManyItem(data) {
    try {
        let items = await (0, srvc_item_1.readManyItem)(data);
        serverLogger_1.serverLogger.info(items.length + " Items Successfully Retrieved");
        return items;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyItem = ctrlReadManyItem;
async function ctrlDeleteItem(data) {
    try {
        let item = await (0, srvc_item_1.deleteOneItem)(data);
        serverLogger_1.serverLogger.info("Item Deleted Successfully: " + item.id);
        return item;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteItem = ctrlDeleteItem;
async function ctrlDeleteManyItem(data) {
    try {
        let items = await (0, srvc_item_1.deleteManyItem)(data);
        serverLogger_1.serverLogger.info(items.count + " Items Deleted Successfully: ");
        return items;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyItem = ctrlDeleteManyItem;
async function ctrlUpdateItem(data) {
    try {
        let item = await (0, srvc_item_1.updateOneItem)(data);
        serverLogger_1.serverLogger.info("Item Updated Successfully: " + item.id);
        return item;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateItem = ctrlUpdateItem;
async function ctrlUpdateManyItem(data) {
    try {
        let items = await (0, srvc_item_1.updateManyItem)(data);
        serverLogger_1.serverLogger.info(items.count + " Items Updated Successfully: ");
        return items;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyItem = ctrlUpdateManyItem;
async function ctrlCreateItemType(data) {
    try {
        let itemType = await (0, srvc_itemType_1.createOneItemType)(data);
        let attributes = {};
        let parameters = await prisma_1.mongo.parameter.findMany({
            where: {
                id: {
                    in: itemType.attribute
                },
            },
        });
        parameters.map((e) => {
            if (e.type) {
                if (e.type !== "STRING") {
                    if (e.type === "JSON" || e.type === "STRING_ARRAY") {
                        attributes[e.name] = JSON.stringify(e.value ? [e.type] : Object);
                        return;
                    }
                    else {
                        attributes[e.name] = String(e.value ? [e.type] : Object);
                        return;
                    }
                }
                attributes[e.name] = e.value[e.type];
                return;
            }
            else
                return;
        });
        const keys = Object.keys(attributes);
        const first3Keys = keys.slice(0, 3);
        const reducedAttr = {};
        for (const key of first3Keys) {
            reducedAttr[key] = attributes[key];
        }
        let thingType = await (0, ctr_iot_thing_1.createThingType)({
            thingTypeName: `${itemType.name}-${itemType.vendorId}`,
            description: itemType.description || "",
            tags: [{ Key: "vendor", Value: itemType.vendorId }],
            attributes: reducedAttr,
        });
        let thingGroup = await (0, ctr_iot_thing_1.createThingGroup)({
            thingGroupName: `itemType-${itemType.name}-${itemType.vendorId}`,
            description: itemType.description || "",
            tags: [{ Key: "vendor", Value: itemType.vendorId }],
            attributes: reducedAttr,
        });
        serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
        return { itemType, thingGroup, thingType };
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateItemType = ctrlCreateItemType;
async function ctrlCreateManyItemType(data) {
    try {
        let itemTypes = await (0, srvc_itemType_1.createManyItemType)(data);
        serverLogger_1.serverLogger.info(itemTypes.length + " ItemTypes Successfully Generated");
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyItemType = ctrlCreateManyItemType;
async function ctrlReadItemType(data) {
    try {
        let itemType = await (0, srvc_itemType_1.readOneItemType)(data);
        serverLogger_1.serverLogger.info("ItemType Retrieved Successfully: " + itemType?.id);
        return itemType;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadItemType = ctrlReadItemType;
async function ctrlReadManyItemType(data) {
    try {
        let itemTypes = await (0, srvc_itemType_1.readManyItemType)(data);
        serverLogger_1.serverLogger.info(itemTypes.length + " ItemTypes Successfully Retrieved");
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyItemType = ctrlReadManyItemType;
async function ctrlDeleteItemType(data) {
    try {
        let itemType = await (0, srvc_itemType_1.deleteOneItemType)(data);
        serverLogger_1.serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
        return itemType;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteItemType = ctrlDeleteItemType;
async function ctrlDeleteManyItemType(data) {
    try {
        let itemTypes = await (0, srvc_itemType_1.deleteManyItemType)(data);
        serverLogger_1.serverLogger.info(itemTypes.count + " ItemTypes Deleted Successfully: ");
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyItemType = ctrlDeleteManyItemType;
async function ctrlUpdateItemType(data) {
    try {
        let itemType = await (0, srvc_itemType_1.updateOneItemType)(data);
        serverLogger_1.serverLogger.info("ItemType Updated Successfully: " + itemType.id);
        return itemType;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateItemType = ctrlUpdateItemType;
async function ctrlUpdateManyItemType(data) {
    try {
        let itemTypes = await (0, srvc_itemType_1.updateManyItemType)(data);
        serverLogger_1.serverLogger.info(itemTypes.count + " ItemTypes Updated Successfully: ");
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyItemType = ctrlUpdateManyItemType;
async function ctrlCreateMessagingPolicy(data) {
    try {
        let messagingPolicy = await (0, srvc_messagingPolicy_1.createOneMessagingPolicy)(data);
        serverLogger_1.serverLogger.info("MessagingPolicy Successfully Generated: " + messagingPolicy.id);
        return messagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateMessagingPolicy = ctrlCreateMessagingPolicy;
async function ctrlCreateManyMessagingPolicy(data) {
    try {
        let messagingPolicies = await (0, srvc_messagingPolicy_1.createManyMessagingPolicy)(data);
        serverLogger_1.serverLogger.info(messagingPolicies.length + " MessagingPolicies Successfully Generated");
        return messagingPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyMessagingPolicy = ctrlCreateManyMessagingPolicy;
async function ctrlReadMessagingPolicy(data) {
    try {
        let messagingPolicy = await (0, srvc_messagingPolicy_1.readOneMessagingPolicy)(data);
        serverLogger_1.serverLogger.info("MessagingPolicy Retrieved Successfully: " + messagingPolicy?.id);
        return messagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadMessagingPolicy = ctrlReadMessagingPolicy;
async function ctrlReadManyMessagingPolicy(data) {
    try {
        let messagingPolicies = await (0, srvc_messagingPolicy_1.readManyMessagingPolicy)(data);
        serverLogger_1.serverLogger.info(messagingPolicies.length + " MessagingPolicies Successfully Retrieved");
        return messagingPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyMessagingPolicy = ctrlReadManyMessagingPolicy;
async function ctrlDeleteMessagingPolicy(data) {
    try {
        let messagingPolicy = await (0, srvc_messagingPolicy_1.deleteOneMessagingPolicy)(data);
        serverLogger_1.serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
        return messagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteMessagingPolicy = ctrlDeleteMessagingPolicy;
async function ctrlDeleteManyMessagingPolicy(data) {
    try {
        let messagingPolicies = await (0, srvc_messagingPolicy_1.deleteManyMessagingPolicy)(data);
        serverLogger_1.serverLogger.info(messagingPolicies.count + " MessagingPolicies Deleted Successfully: ");
        return messagingPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyMessagingPolicy = ctrlDeleteManyMessagingPolicy;
async function ctrlUpdateMessagingPolicy(data) {
    try {
        let messagingPolicy = await (0, srvc_messagingPolicy_1.updateOneMessagingPolicy)(data);
        serverLogger_1.serverLogger.info("MessagingPolicy Updated Successfully: " + messagingPolicy.id);
        return messagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateMessagingPolicy = ctrlUpdateMessagingPolicy;
async function ctrlUpdateManyMessagingPolicy(data) {
    try {
        let messagingPolicies = await (0, srvc_messagingPolicy_1.updateManyMessagingPolicy)(data);
        serverLogger_1.serverLogger.info(messagingPolicies.count + " MessagingPolicies Updated Successfully: ");
        return messagingPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyMessagingPolicy = ctrlUpdateManyMessagingPolicy;
async function ctrlCreateTransaction(data) {
    try {
        let transaction = await (0, srvc_transaction_1.createOneTransaction)(data);
        serverLogger_1.serverLogger.info("Transaction Successfully Generated: " + transaction.id);
        return transaction;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateTransaction = ctrlCreateTransaction;
async function ctrlCreateManyTransaction(data) {
    try {
        let transactions = await (0, srvc_transaction_1.createManyTransaction)(data);
        serverLogger_1.serverLogger.info(transactions.length + " Transactions Successfully Generated");
        return transactions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlCreateManyTransaction = ctrlCreateManyTransaction;
async function ctrlReadTransaction(data) {
    try {
        let transaction = await (0, srvc_transaction_1.readOneTransaction)(data);
        serverLogger_1.serverLogger.info("Transaction Retrieved Successfully: " + transaction?.id);
        return transaction;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadTransaction = ctrlReadTransaction;
async function ctrlReadManyTransaction(data) {
    try {
        let transactions = await (0, srvc_transaction_1.readManyTransaction)(data);
        serverLogger_1.serverLogger.info(transactions.length + " Transactions Successfully Retrieved");
        return transactions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlReadManyTransaction = ctrlReadManyTransaction;
async function ctrlDeleteTransaction(data) {
    try {
        let transaction = await (0, srvc_transaction_1.deleteOneTransaction)(data);
        serverLogger_1.serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
        return transaction;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteTransaction = ctrlDeleteTransaction;
async function ctrlDeleteManyTransaction(data) {
    try {
        let transactions = await (0, srvc_transaction_1.deleteManyTransaction)(data);
        serverLogger_1.serverLogger.info(transactions.count + " Transactions Deleted Successfully: ");
        return transactions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlDeleteManyTransaction = ctrlDeleteManyTransaction;
async function ctrlUpdateTransaction(data) {
    try {
        let transaction = await (0, srvc_transaction_1.updateOneTransaction)(data);
        serverLogger_1.serverLogger.info("Transaction Updated Successfully: " + transaction.id);
        return transaction;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateTransaction = ctrlUpdateTransaction;
async function ctrlUpdateManyTransaction(data) {
    try {
        let transactions = await (0, srvc_transaction_1.updateManyTransaction)(data);
        serverLogger_1.serverLogger.info(transactions.count + " Transactions Updated Successfully: ");
        return transactions;
    }
    catch (err) {
        throw err;
    }
}
exports.ctrlUpdateManyTransaction = ctrlUpdateManyTransaction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1tb25nby5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1tb25nby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7O0FBQUEsaUVBZXlDO0FBQ3pDLDJGQWVzRDtBQUN0RCxpRUFleUM7QUFDekMsNkRBZXVDO0FBQ3ZDLHFFQWUyQztBQUMzQyxtRkFla0Q7QUFDbEQsMkVBZThDO0FBQzlDLHlEQVErQjtBQUMvQixxRkFBaUg7QUFHakgsMkRBQXdEO0FBQ3hELDhDQUEwQztBQUMxQyx1RUFBb0U7QUFFN0QsS0FBSyxVQUFVLGdCQUFnQixDQUFDLElBQXFCO0lBQzNELElBQUk7UUFDSCxJQUFJLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWUsRUFBQyxJQUFJLENBQUMsQ0FBQztRQUN6QywyQkFBWSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsR0FBRyxNQUFNLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDakUsT0FBTyxNQUFNLENBQUM7S0FDZDtJQUFDLE9BQU8sR0FBRyxFQUFFO1FBQ2IsTUFBTSxHQUFHLENBQUM7S0FDVjtBQUNGLENBQUM7QUFSRCw0Q0FRQztBQUVNLEtBQUssVUFBVSxvQkFBb0IsQ0FBQyxJQUF1QjtJQUNqRSxJQUFJO1FBQ0gsSUFBSSxPQUFPLEdBQUcsTUFBTSxJQUFBLDhCQUFnQixFQUFDLElBQUksQ0FBQyxDQUFDO1FBQzNDLDJCQUFZLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLEdBQUcsaUNBQWlDLENBQUMsQ0FBQztRQUN0RSxPQUFPLE9BQU8sQ0FBQztLQUNmO0lBQUMsT0FBTyxHQUFHLEVBQUU7UUFDYixNQUFNLEdBQUcsQ0FBQztLQUNWO0FBQ0YsQ0FBQztBQVJELG9EQVFDO0FBRU0sS0FBSyxVQUFVLGNBQWMsQ0FBQyxJQUFtQjtJQUN2RCxJQUFJO1FBQ0gsSUFBSSxNQUFNLEdBQUcsTUFBTSxJQUFBLDJCQUFhLEVBQUMsSUFBSSxDQUFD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