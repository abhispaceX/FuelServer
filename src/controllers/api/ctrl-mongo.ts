import {
    CreateOneAction,
    DeleteOneAction,
    ReadManyAction,
    ReadOneAction,
    UpdateManyAction,
    UpdateOneAction,
    createManyAction,
    createOneAction,
    deleteManyAction,
    deleteOneAction,
    readManyAction,
    readOneAction,
    updateManyAction,
    updateOneAction,
} from "../../data/services/srvc-action"
import {
    CreateOneCommunicationPolicy,
    DeleteOneCommunicationPolicy,
    ReadManyCommunicationPolicy,
    ReadOneCommunicationPolicy,
    UpdateManyCommunicationPolicy,
    UpdateOneCommunicationPolicy,
    createManyCommunicationPolicy,
    createOneCommunicationPolicy,
    deleteManyCommunicationPolicy,
    deleteOneCommunicationPolicy,
    readManyCommunicationPolicy,
    readOneCommunicationPolicy,
    updateManyCommunicationPolicy,
    updateOneCommunicationPolicy,
} from "../../data/services/srvc-communicationPolicy"
import {
    CreateOneDevice,
    DeleteOneDevice,
    ReadManyDevice,
    ReadOneDevice,
    UpdateManyDevice,
    UpdateOneDevice,
    createManyDevice,
    createOneDevice,
    deleteManyDevice,
    deleteOneDevice,
    readManyDevice,
    readOneDevice,
    updateManyDevice,
    updateOneDevice,
} from "../../data/services/srvc-device"
import {
    CreateOneItem,
    DeleteOneItem,
    ReadManyItem,
    ReadOneItem,
    UpdateManyItem,
    UpdateOneItem,
    createManyItem,
    createOneItem,
    deleteManyItem,
    deleteOneItem,
    readManyItem,
    readOneItem,
    updateManyItem,
    updateOneItem,
} from "../../data/services/srvc-item"
import {
    CreateOneItemType,
    DeleteOneItemType,
    ReadManyItemType,
    ReadOneItemType,
    UpdateManyItemType,
    UpdateOneItemType,
    createManyItemType,
    createOneItemType,
    deleteManyItemType,
    deleteOneItemType,
    readManyItemType,
    readOneItemType,
    updateManyItemType,
    updateOneItemType,
} from "../../data/services/srvc-itemType"
import {
    CreateOneMessagingPolicy,
    DeleteOneMessagingPolicy,
    ReadManyMessagingPolicy,
    ReadOneMessagingPolicy,
    UpdateManyMessagingPolicy,
    UpdateOneMessagingPolicy,
    createManyMessagingPolicy,
    createOneMessagingPolicy,
    deleteManyMessagingPolicy,
    deleteOneMessagingPolicy,
    readManyMessagingPolicy,
    readOneMessagingPolicy,
    updateManyMessagingPolicy,
    updateOneMessagingPolicy,
} from "../../data/services/srvc-messagingPolicy"
import {
    CreateOneTransaction,
    DeleteOneTransaction,
    ReadManyTransaction,
    ReadOneTransaction,
    UpdateManyTransaction,
    UpdateOneTransaction,
    createManyTransaction,
    createOneTransaction,
    deleteManyTransaction,
    deleteOneTransaction,
    readManyTransaction,
    readOneTransaction,
    updateManyTransaction,
    updateOneTransaction,
} from "../../data/services/srvc-transaction"
import {
    ReadOneOrganization,
    readOneOrganization,
} from "../../data/services/srvc-organization"
import {
    addThingToThingGroup,
    attachThingPrincipal,
    createCertificate,
    createThing,
    createThingGroup,
    createThingType,
    listThingGroups,
    registerCertificate,
    updateThing,
    updateThingGroup,
} from "../mqtt/ctr-iot-thing"
import {
    createOneConnectionPolicy,
    updateOneConnectionPolicy,
} from "../../data/services/srvc-connectionPolicy"
import express, { NextFunction, Request, Response } from "express"
import { getThingShadow, updateThingShadow } from "../mqtt/ctr-iot-shadow"

import { Configuration } from "../../data/prisma/generated/mongoClient/index"
import { attachPolicyToDevice } from "../mqtt/ctr-iot-policy"
import { createIoTRuleWithHttpAction } from "../mqtt/ctr-iot-rule"
import { mongo } from "../../data/prisma"
import { readOneProject } from "../../data/services/srvc-project"
import { readOneVendor } from "../../data/services/srvc-vendor"
import { serverLogger } from "../../middleware/logger/serverLogger"
import { updateOneParameter } from "../../data/services"

export async function ctrlCreateAction(data: CreateOneAction): Promise<Object> {
    try {
        let action = await createOneAction(data)
        serverLogger.info("Action Successfully Generated: " + action.id)
        return action
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyAction(data: CreateOneAction[]) {
    try {
        let actions = await createManyAction(data)
        serverLogger.info(actions.length + " Actions Successfully Generated")
        return actions
    } catch (err) {
        throw err
    }
}

export async function ctrlReadAction(data: ReadOneAction) {
    try {
        let action = await readOneAction(data)
        serverLogger.info("Action Retrieved Successfully: " + action?.id)
        return action
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyAction(data: ReadManyAction) {
    try {
        let actions = await readManyAction(data)
        serverLogger.info(actions.length + " Actions Successfully Retrieved")
        return actions
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteAction(data: DeleteOneAction) {
    try {
        let action: any = await deleteOneAction(data)
        serverLogger.info("Action Deleted Successfully: " + action.id)
        return action
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyAction(data: DeleteOneAction[]) {
    try {
        let actions: any = await deleteManyAction(data)
        serverLogger.info(actions.count + " Actions Deleted Successfully: ")
        return actions
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateAction(data: UpdateOneAction) {
    try {
        let action: any = await updateOneAction(data)
        serverLogger.info("Action Updated Successfully: " + action.id)
        return action
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyAction(data: UpdateManyAction) {
    try {
        let actions = await updateManyAction(data)
        serverLogger.info(actions.count + " Actions Updated Successfully: ")
        return actions
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateCommunicationPolicy(
    data: CreateOneCommunicationPolicy
): Promise<Object> {
    try {
        let communicationPolicy = await createOneCommunicationPolicy(data)
        serverLogger.info(
            "CommunicationPolicy Successfully Generated: " +
                communicationPolicy.id
        )
        return communicationPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyCommunicationPolicy(
    data: CreateOneCommunicationPolicy[]
) {
    try {
        let communicationPolicies = await createManyCommunicationPolicy(data)
        serverLogger.info(
            communicationPolicies.length +
                " CommunicationPolicies Successfully Generated"
        )
        return communicationPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlReadCommunicationPolicy(
    data: ReadOneCommunicationPolicy
) {
    try {
        let communicationPolicy = await readOneCommunicationPolicy(data)
        serverLogger.info(
            "CommunicationPolicy Retrieved Successfully: " +
                communicationPolicy?.id
        )
        return communicationPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyCommunicationPolicy(
    data: ReadManyCommunicationPolicy
) {
    try {
        let communicationPolicies = await readManyCommunicationPolicy(data)
        serverLogger.info(
            communicationPolicies.length +
                " CommunicationPolicies Successfully Retrieved"
        )
        return communicationPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteCommunicationPolicy(
    data: DeleteOneCommunicationPolicy
) {
    try {
        let communicationPolicy: any = await deleteOneCommunicationPolicy(data)
        serverLogger.info(
            "CommunicationPolicy Deleted Successfully: " +
                communicationPolicy.id
        )
        return communicationPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyCommunicationPolicy(
    data: DeleteOneCommunicationPolicy[]
) {
    try {
        let communicationPolicies: any = await deleteManyCommunicationPolicy(
            data
        )
        serverLogger.info(
            communicationPolicies.count +
                " CommunicationPolicies Deleted Successfully: "
        )
        return communicationPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateCommunicationPolicy(
    data: UpdateOneCommunicationPolicy
) {
    try {
        if (
            (data.bootMessage ||
                data.statusValidateMessage ||
                data.terminateMessage) &&
            (!data.bootMessage?.where ||
                !data.statusValidateMessage?.where ||
                !data.terminateMessage?.where)
        ) {
            let messagingPolicy = await mongo.communicationPolicy.findUnique({
                where: {
                    id: data.communicationPolicy.where.id,
                },
                select: {
                    BootMessages: true,
                    StatusValidateMessages: true,
                    TerminateMessages: true,
                },
            })
            if (
                data.bootMessage &&
                !data.bootMessage.where &&
                messagingPolicy?.BootMessages.length !== 0
            ) {
                throw (
                    "BootMessage already exist in CommunicationPolicy " +
                    data.communicationPolicy.where.id
                )
            }
            if (
                data.statusValidateMessage &&
                !data.statusValidateMessage.where &&
                messagingPolicy?.StatusValidateMessages.length !== 0
            ) {
                throw (
                    "StatusValidateMessage already exist in CommunicationPolicy " +
                    data.communicationPolicy.where.id
                )
            }
            if (
                data.terminateMessage &&
                !data.terminateMessage.where &&
                messagingPolicy?.TerminateMessages.length !== 0
            ) {
                throw (
                    "TerminateMessage already exist in CommunicationPolicy " +
                    data.communicationPolicy.where.id
                )
            }
        }
        let communicationPolicy: any = await updateOneCommunicationPolicy(data)
        serverLogger.info(
            "CommunicationPolicy Updated Successfully: " +
                communicationPolicy.id
        )
        return communicationPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyCommunicationPolicy(
    data: UpdateManyCommunicationPolicy
) {
    try {
        let communicationPolicies = await updateManyCommunicationPolicy(data)
        serverLogger.info(
            communicationPolicies.count +
                " CommunicationPolicies Updated Successfully: "
        )
        return communicationPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateDevice(data: CreateOneDevice): Promise<Object> {
    try {
        let device = await createOneDevice(data)
        let project = await readOneProject({
            project: {
                where: { id: device.projectId },
                select: { organizationId: true },
            },
        })
        let organization
        if (project?.organizationId) {
            organization = await readOneOrganization({
                where: { id: project?.organizationId },
                select: { name: true },
            })
        }
        let item = await mongo.item.findFirst({
            where: { id: device.itemId },
            include: { ItemType: true },
        })
        let vendor = await readOneVendor({
            vendor: {
                where: { id: item?.ItemType?.vendorId },
                select: { name: true },
            },
        })
        let thing = await createThing({
            thingName: device.id,
            thingTypeName: `${organization?.name}-${vendor?.name}-${item?.ItemType?.name}`,
        })
        if (thing.thingName && item && item.ItemType) {
            let payload = {
                state: {
                    desired: {
                        welcome: "aws-iot",
                    },
                },
            }
            let shadow = await updateThingShadow(thing.thingName, payload)
            let certificate = await createCertificate()
            if (certificate && certificate.certificatePem) {
                //let registerCert = await registerCertificate({ certificatePem: certificate.certificatePem, status: "ACTIVE", caCertificatePem: process.env.CA_CERT });
                if (certificate && certificate.certificateArn) {
                    let attachCert = await attachThingPrincipal({
                        thingName: thing.thingName,
                        principal: certificate.certificateArn,
                    })
                    let connectionPolicy = await createOneConnectionPolicy({
                        connectionPolicy: {
                            data: {
                                connectionString: "",
                                CommunicationPolicy: {
                                    connect: {
                                        id: device.communicationPolicyId,
                                    },
                                },
                                shadowName: thing.thingName,
                                Certificate: {
                                    create: {
                                        certificateARN:
                                            certificate.certificateArn,
                                        certificateId:
                                            certificate.certificateId,
                                        certificatePEM:
                                            certificate.certificatePem,
                                        privateKey:
                                            certificate.keyPair?.PrivateKey,
                                        publicKey:
                                            certificate.keyPair?.PublicKey,
                                    },
                                },
                                Device: { connect: { id: device.id } },
                                protocol: "MQTT",
                                connectionType: "MQTT",
                            },
                        },
                    })
                    await addThingToThingGroup(
                        thing.thingName,
                        `${organization?.name}-${vendor?.name}-item-${item.name}`
                    )
                    await addThingToThingGroup(
                        thing.thingName,
                        `${organization?.name}-${vendor?.name}-item-type-${item.ItemType.name}`
                    )
                    let thingGroups = await listThingGroups({})
                    let isThingGroupExist = false
                    if (thingGroups?.thingGroups) {
                        for (let thingGroup of thingGroups?.thingGroups) {
                            if (
                                thingGroup?.groupName ===
                                `${organization?.name}-project-${device?.projectId}`
                            ) {
                                isThingGroupExist = true
                                break
                            }
                        }
                    }
                    if (!isThingGroupExist) {
                        await createThingGroup({
                            thingGroupName: `${organization?.name}-project-${device?.projectId}`,
                        })
                    }
                    await addThingToThingGroup(
                        thing.thingName,
                        `${organization?.name}-project-${device?.projectId}`
                    )
                    await attachPolicyToDevice(
                        "Test-Policy-ACS",
                        certificate.certificateArn
                    )
                    await createIoTRuleWithHttpAction({
                        ruleType: "url",
                        ruleName: `https_shadow_update_${device.id}`,
                        sql: `SELECT * FROM '$aws/things/${device.id}/shadow/update'`,
                        url: process.env.FUELSERVERURL+"/hooks/aws/rule/shadow/"+device.id+"/reported",
                        confirmationUrl:  process.env.FUELSERVERURL+"/hooks/aws/rule/shadow/"+device.id,
                        roleArn: "",
                    })
                }
            }
        }
        serverLogger.info("Device Successfully Generated: " + device.id)
        return device
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyDevice(data: CreateOneDevice[]) {
    try {
        let devices = await createManyDevice(data)
        serverLogger.info(devices.length + " Devices Successfully Generated")
        return devices
    } catch (err) {
        throw err
    }
}

export async function ctrlReadDevice(data: ReadOneDevice) {
    try {
        let device = await readOneDevice(data)
        serverLogger.info("Device Retrieved Successfully: " + device?.id)
        return device
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyDevice(data: ReadManyDevice) {
    try {
        let devices = await readManyDevice(data)
        serverLogger.info(devices.length + " Devices Successfully Retrieved")
        return devices
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteDevice(data: DeleteOneDevice) {
    try {
        let device: any = await deleteOneDevice(data)
        serverLogger.info("Device Deleted Successfully: " + device.id)
        return device
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyDevice(data: DeleteOneDevice[]) {
    try {
        let devices: any = await deleteManyDevice(data)
        serverLogger.info(devices.count + " Devices Deleted Successfully: ")
        return devices
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateDevice(data: UpdateOneDevice) {
    try {
        if (
            (data.connectionPolicy || data.pricingPolicy) &&
            (!data.connectionPolicy?.where || !data.pricingPolicy?.where)
        ) {
            let initialDevice = await mongo.device.findUnique({
                where: {
                    id: data.device.where.id,
                },
                select: {
                    ConnectionPolicy: true,
                    PricingPolicy: true,
                },
            })
            if (
                data.connectionPolicy &&
                !data.connectionPolicy.where &&
                initialDevice?.ConnectionPolicy?.id !== undefined
            ) {
                throw (
                    "ConnectionPolicy already exist in Device " +
                    data.device.where.id
                )
            }
            if (
                data.pricingPolicy &&
                !data.pricingPolicy.where &&
                initialDevice?.PricingPolicy?.id !== undefined
            ) {
                throw (
                    "PricingPolicy already exist in Device " +
                    data.device.where.id
                )
            }
        }
        let device = await updateOneDevice(data)
        let item = await mongo.item.findUnique({
            where: { id: device.itemId },
            include: { ItemType: true },
        })
        if (device?.id) {
            if (item?.ItemType?.name && item?.ItemType?.vendorId) {
                let vendor = await readOneVendor({
                    vendor: {
                        where: { id: item.vendorId },
                        select: { name: true, organizationId: true },
                    },
                })
                let organization
                if (vendor?.organizationId) {
                    organization = await readOneOrganization({
                        where: { id: vendor.organizationId },
                        select: { name: true },
                    })
                }
                let thing = await updateThing({
                    thingName: device?.id,
                    thingTypeName: `${organization?.name}-${vendor?.name}-${item?.ItemType?.name}`,
                })
            } else {
                let thing = await updateThing({ thingName: device?.id })
            }
        }
        serverLogger.info("Device Updated Successfully: " + device.id)
        return device
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyDevice(data: UpdateManyDevice) {
    try {
        let devices = await updateManyDevice(data)
        serverLogger.info(devices.count + " Devices Updated Successfully: ")
        return devices
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateItem(data: CreateOneItem): Promise<Object> {
    try {
        let attributes: Record<string, string> = {}
        let item = await createOneItem(data)
        let configuration = await mongo.configuration.findFirst({
            where: { id: item.configurationId },
            select: { parameterIds: true },
        })
        let vendor = await readOneVendor({
            vendor: {
                where: { id: item.vendorId },
                select: { name: true, organizationId: true },
            },
        })
        let organization
        if (vendor?.organizationId) {
            organization = await readOneOrganization({
                where: { id: vendor.organizationId },
                select: { name: true },
            })
        }
        let parameters = await mongo.parameter.findMany({
            where: {
                id: {
                    in: configuration?.parameterIds,
                },
            },
        })
        parameters.map((e: Record<string, any>) => {
            if (e.type) {
                if (e.type !== "STRING") {
                    if (e.type === "JSON" || e.type === "STRING_ARRAY") {
                        attributes[e.name] = JSON.stringify(
                            e.value ? [e.type] : Object
                        )
                        return
                    } else {
                        attributes[e.name] = String(e.value)
                        return
                    }
                }
                attributes[e.name] = e.value[e.type]
                return
            } else return
        })
        let tags = item.tags.map((e, i) => {
            return { Key: `${i}`, Value: `${e}` }
        })
        let itemThingGroup = await createThingGroup({
            thingGroupName: `${organization?.name}-${vendor?.name}-item-${item.name}`,
            description: item.description || "",
            tags: tags,
            attributes: attributes,
        })
        serverLogger.info("Item Successfully Generated: " + item.id)
        return { item, itemThingGroup }
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyItem(data: CreateOneItem[]) {
    try {
        let items = await createManyItem(data)
        serverLogger.info(items.length + " Items Successfully Generated")
        return items
    } catch (err) {
        throw err
    }
}

export async function ctrlReadItem(data: ReadOneItem) {
    try {
        let item = await readOneItem(data)
        serverLogger.info("Item Retrieved Successfully: " + item?.id)
        return item
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyItem(data: ReadManyItem) {
    try {
        let items = await readManyItem(data)
        serverLogger.info(items.length + " Items Successfully Retrieved")
        return items
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteItem(data: DeleteOneItem) {
    try {
        let item: any = await deleteOneItem(data)
        serverLogger.info("Item Deleted Successfully: " + item.id)
        return item
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyItem(data: DeleteOneItem[]) {
    try {
        let items: any = await deleteManyItem(data)
        serverLogger.info(items.count + " Items Deleted Successfully: ")
        return items
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateItem(data: UpdateOneItem) {
    try {
        if (data.image && !data.image?.where) {
            let initialItem = await mongo.item.findUnique({
                where: {
                    id: data.item.where.id,
                },
                select: {
                    image: true,
                },
            })
            if (initialItem?.image !== null) {
                throw "Image already exist in Item " + data.item.where.id
            }
        }
        let item = await updateOneItem(data)
        if (item.name && item.vendorId) {
            let vendor = await readOneVendor({
                vendor: {
                    where: { id: item.vendorId },
                    select: { name: true, organizationId: true },
                },
            })
            let organization
            if (vendor?.organizationId) {
                organization = await readOneOrganization({
                    where: { id: vendor.organizationId },
                    select: { name: true },
                })
            }
            if (!item.description) {
                item.description = ""
            }
            let itemThingGroup = await updateThingGroup({
                thingGroupName: `${organization?.name}-${vendor?.name}-item-${item.name}`,
                thingGroupProperties: {
                    thingGroupDescription: item.description,
                },
            })
        }
        serverLogger.info("Item Updated Successfully: " + item.id)
        return item
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyItem(data: UpdateManyItem) {
    try {
        let items = await updateManyItem(data)
        serverLogger.info(items.count + " Items Updated Successfully: ")
        return items
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateItemType(
    data: CreateOneItemType
): Promise<Object> {
    try {
        let itemType = await createOneItemType(data)
        let vendor = await readOneVendor({
            vendor: {
                where: { id: itemType.vendorId },
                select: { name: true, organizationId: true },
            },
        })
        let organization
        if (vendor?.organizationId) {
            organization = await readOneOrganization({
                where: { id: vendor.organizationId },
                select: { name: true },
            })
        }
        let attributes: Record<string, string> = {}
        let parameters = await mongo.parameter.findMany({
            where: {
                id: {
                    in: itemType.attributeIds,
                },
            },
        })
        parameters.map((e: Record<string, any>) => {
            if (e.type) {
                if (e.type !== "STRING") {
                    if (e.type === "JSON" || e.type === "STRING_ARRAY") {
                        attributes[e.name] = JSON.stringify(
                            e.value ? [e.type] : Object
                        )
                        return
                    } else {
                        attributes[e.name] = String(e.value ? [e.type] : Object)
                        return
                    }
                }
                attributes[e.name] = e.value[e.type]
                return
            } else return
        })
        const keys: any = Object.keys(attributes)
        const first3Keys = keys.slice(0, 3)
        const reducedAttr: any = {}
        for (const key of first3Keys) {
            reducedAttr[key] = attributes[key]
        }
        let thingType = await createThingType({
            thingTypeName: `${organization?.name}-${vendor?.name}-${itemType.name}`,
            description: itemType.description || "",
            tags: [{ Key: "vendor", Value: itemType.vendorId }],
            attributes: reducedAttr,
        })
        let thingGroup = await createThingGroup({
            thingGroupName: `${organization?.name}-${vendor?.name}-item-type-${itemType.name}`,
            description: itemType.description || "",
            tags: [{ Key: "vendor", Value: itemType.vendorId }],
            attributes: reducedAttr,
        })
        serverLogger.info("ItemType Successfully Generated: " + itemType.id)
        return { itemType, thingGroup, thingType }
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyItemType(data: CreateOneItemType[]) {
    try {
        let itemTypes = await createManyItemType(data)
        serverLogger.info(
            itemTypes.length + " ItemTypes Successfully Generated"
        )
        return itemTypes
    } catch (err) {
        throw err
    }
}

export async function ctrlReadItemType(data: ReadOneItemType) {
    try {
        let itemType = await readOneItemType(data)
        serverLogger.info("ItemType Retrieved Successfully: " + itemType?.id)
        return itemType
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyItemType(data: ReadManyItemType) {
    try {
        let itemTypes = await readManyItemType(data)
        serverLogger.info(
            itemTypes.length + " ItemTypes Successfully Retrieved"
        )
        return itemTypes
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteItemType(data: DeleteOneItemType) {
    try {
        let itemType: any = await deleteOneItemType(data)
        serverLogger.info("ItemType Deleted Successfully: " + itemType.id)
        return itemType
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyItemType(data: DeleteOneItemType[]) {
    try {
        let itemTypes: any = await deleteManyItemType(data)
        serverLogger.info(itemTypes.count + " ItemTypes Deleted Successfully: ")
        return itemTypes
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateItemType(data: UpdateOneItemType) {
    try {
        let itemType: any = await updateOneItemType(data)
        serverLogger.info("ItemType Updated Successfully: " + itemType.id)
        return itemType
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyItemType(data: UpdateManyItemType) {
    try {
        let itemTypes = await updateManyItemType(data)
        serverLogger.info(itemTypes.count + " ItemTypes Updated Successfully: ")
        return itemTypes
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateMessagingPolicy(
    data: CreateOneMessagingPolicy
): Promise<Object> {
    try {
        //need to verify parameter id must be in item type
        let messagingPolicy = await createOneMessagingPolicy(data)
        for (let i = 0; i < messagingPolicy.parameterIds.length; i++) {
            let parameter = await updateOneParameter({
                parameter: {
                    where: {
                        id: messagingPolicy.parameterIds[i],
                    },
                    data: {
                        messagingPolicyIds: {
                            push: messagingPolicy.id,
                        },
                    },
                },
            })
        }
        serverLogger.info(
            "MessagingPolicy Successfully Generated: " + messagingPolicy.id
        )
        return messagingPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyMessagingPolicy(
    data: CreateOneMessagingPolicy[]
) {
    try {
        let messagingPolicies = await createManyMessagingPolicy(data)
        serverLogger.info(
            messagingPolicies.length +
                " MessagingPolicies Successfully Generated"
        )
        return messagingPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlReadMessagingPolicy(data: ReadOneMessagingPolicy) {
    try {
        let messagingPolicy = await readOneMessagingPolicy(data)
        serverLogger.info(
            "MessagingPolicy Retrieved Successfully: " + messagingPolicy?.id
        )
        return messagingPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyMessagingPolicy(
    data: ReadManyMessagingPolicy
) {
    try {
        let messagingPolicies = await readManyMessagingPolicy(data)
        serverLogger.info(
            messagingPolicies.length +
                " MessagingPolicies Successfully Retrieved"
        )
        return messagingPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteMessagingPolicy(
    data: DeleteOneMessagingPolicy
) {
    try {
        let messagingPolicy: any = await deleteOneMessagingPolicy(data)
        serverLogger.info(
            "MessagingPolicy Deleted Successfully: " + messagingPolicy.id
        )
        return messagingPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyMessagingPolicy(
    data: DeleteOneMessagingPolicy[]
) {
    try {
        let messagingPolicies: any = await deleteManyMessagingPolicy(data)
        serverLogger.info(
            messagingPolicies.count +
                " MessagingPolicies Deleted Successfully: "
        )
        return messagingPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateMessagingPolicy(
    data: UpdateOneMessagingPolicy
) {
    try {
        let messagingPolicy: any = await updateOneMessagingPolicy(data)
        serverLogger.info(
            "MessagingPolicy Updated Successfully: " + messagingPolicy.id
        )
        return messagingPolicy
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyMessagingPolicy(
    data: UpdateManyMessagingPolicy
) {
    try {
        let messagingPolicies = await updateManyMessagingPolicy(data)
        serverLogger.info(
            messagingPolicies.count +
                " MessagingPolicies Updated Successfully: "
        )
        return messagingPolicies
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateTransaction(
    data: CreateOneTransaction
): Promise<Object> {
    try {
        let transaction = await createOneTransaction(data)
        serverLogger.info(
            "Transaction Successfully Generated: " + transaction.id
        )
        return transaction
    } catch (err) {
        throw err
    }
}

export async function ctrlCreateManyTransaction(data: CreateOneTransaction[]) {
    try {
        let transactions = await createManyTransaction(data)
        serverLogger.info(
            transactions.length + " Transactions Successfully Generated"
        )
        return transactions
    } catch (err) {
        throw err
    }
}

export async function ctrlReadTransaction(data: ReadOneTransaction) {
    try {
        let transaction = await readOneTransaction(data)
        serverLogger.info(
            "Transaction Retrieved Successfully: " + transaction?.id
        )
        return transaction
    } catch (err) {
        throw err
    }
}

export async function ctrlReadManyTransaction(data: ReadManyTransaction) {
    try {
        let transactions = await readManyTransaction(data)
        serverLogger.info(
            transactions.length + " Transactions Successfully Retrieved"
        )
        return transactions
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteTransaction(data: DeleteOneTransaction) {
    try {
        let transaction: any = await deleteOneTransaction(data)
        serverLogger.info("Transaction Deleted Successfully: " + transaction.id)
        return transaction
    } catch (err) {
        throw err
    }
}

export async function ctrlDeleteManyTransaction(data: DeleteOneTransaction[]) {
    try {
        let transactions: any = await deleteManyTransaction(data)
        serverLogger.info(
            transactions.count + " Transactions Deleted Successfully: "
        )
        return transactions
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateTransaction(data: UpdateOneTransaction) {
    try {
        let transaction: any = await updateOneTransaction(data)
        serverLogger.info("Transaction Updated Successfully: " + transaction.id)
        return transaction
    } catch (err) {
        throw err
    }
}

export async function ctrlUpdateManyTransaction(data: UpdateManyTransaction) {
    try {
        let transactions = await updateManyTransaction(data)
        serverLogger.info(
            transactions.count + " Transactions Updated Successfully: "
        )
        return transactions
    } catch (err) {
        throw err
    }
}
