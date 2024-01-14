"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addBaseParameters = exports.handleItemTypeUpdate = exports.handleItemTypeCreateMany = exports.handleItemTypeCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Handles the creation of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeCreate
 * @param {handleItemData} data - The data required to create the item type.
 * @returns {Promise<Object>} - A promise that resolves to information about the created item type and thing type.
 *
 * @throws {Error} If an error occurs during the item type creation process.
 *
 */
async function handleItemTypeCreate(data) {
    try {
        data = {
            name: data.name,
            vendorId: data.vendorId,
            description: data.description,
            parameterIds: data.parameterIds,
        };
        const { vendor, itemType } = await prisma_1.mongo.$transaction(async (transaction) => {
            const vendor = await (0, services_1.srvcVendorReadById)(data.vendorId);
            if (!vendor)
                throw new Error("Invalid VendorId, Vendor doesnt exist");
            if (data.parameterIds && data.parameterIds.length > 0) {
                const parameters = await (0, services_1.srvcParameterReadManyById)(data.parameterIds);
                if (parameters.includes(null))
                    throw new Error("One or More of the Parameters does not exist.");
                const isCorrectVendor = parameters.every((val) => val.vendorId === data.vendorId || val.vendorId === "WAVEFUEL");
                if (!isCorrectVendor)
                    throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
            }
            const modParameterIds = await addBaseParameters({ parameterIds: data.parameterIds, transaction: transaction });
            let modParameterObject = { connect: [] };
            modParameterIds.forEach((e) => {
                modParameterObject.connect.push({ id: e });
            });
            const itemType = await (0, services_1.srvcItemTypeCreate)({
                data: {
                    name: data.name,
                    vendorId: data.vendorId,
                    description: data.description ? data.description : "",
                    Parameters: modParameterObject,
                },
            }, transaction);
            return { vendor, itemType };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        const thingType = await (0, ctrl_iot_thing_1.createThingType)({
            thingTypeName: itemType.id,
            description: itemType.description || "",
        });
        (0, services_1.srvcItemTypeCache)({ itemType: itemType, vendor: vendor }, "CREATE");
        serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
        return itemType;
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemTypeCreate = handleItemTypeCreate;
async function handleItemTypeCreateMany(data) {
    try {
        let itemTypes = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (e) => {
                e = {
                    name: e.name,
                    vendorId: e.vendorId,
                    description: e.description,
                    parameterIds: e.parameterIds,
                };
                const vendor = await (0, services_1.srvcVendorReadById)(e.vendorId);
                if (!vendor)
                    throw new Error("Invalid VendorId, Vendor does not exist");
                if (e.parameterIds && e.parameterIds.length > 0) {
                    const parameters = await (0, services_1.srvcParameterReadManyById)(e.parameterIds);
                    if (parameters.includes(null))
                        throw new Error("One or More of the Parameters does not exist.");
                    const isCorrectVendor = parameters.every((val) => val.vendorId === e.vendorId || val.vendorId === "WAVEFUEL");
                    if (!isCorrectVendor)
                        throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
                }
                const modParameterIds = await addBaseParameters({ parameterIds: e.parameterIds, transaction: transaction });
                let modParameterObject = { connect: [] };
                modParameterIds.forEach((e) => {
                    modParameterObject.connect.push({ id: e });
                });
                const itemType = await (0, services_1.srvcItemTypeCreate)({
                    data: {
                        name: e.name,
                        vendorId: e.vendorId,
                        description: e.description ? e.description : "",
                        Parameters: modParameterObject,
                    },
                }, transaction);
                const thingType = await (0, ctrl_iot_thing_1.createThingType)({
                    thingTypeName: itemType.id,
                    description: itemType.description || "",
                });
                serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
                return { itemType, thingType };
            }));
            return resp.map((itemType) => {
                if (itemType.status === "rejected" && itemType.reason) {
                    itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
                }
                return itemType;
            });
        }, { maxWait: 3000, timeout: 10000 });
        itemTypes.map((itemType) => {
            if (itemType.status === "fulfilled") {
                (0, services_1.srvcItemTypeCache)({ itemType: itemType.value.itemType }, "CREATE_MANY");
            }
        });
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemTypeCreateMany = handleItemTypeCreateMany;
/**
 * Handles the update of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeUpdate
 * @param {ItemType&{CommunicationPolicies?: CommunicationPolicy[]}} itemType - The existing item type to be updated.
 * @param {handleItemData} data - The data to be updated in the item type.
 * @returns {Promise<Object>} - A promise that resolves to the updated item type.
 *
 * @throws {Error} If there is an error during the item type update process.
 *
 */
async function handleItemTypeUpdate(params) {
    params.data = {
        name: params.data.name,
        vendorId: params.data.vendorId,
        description: params.data.description,
        parameterIds: params.data.parameterIds,
    };
    if (params.data.vendorId)
        throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
    if (params.data.parameterIds && params.data.parameterIds.length > 0) {
        const parameters = await (0, services_1.srvcParameterReadManyById)(params.data.parameterIds);
        if (parameters.includes(null))
            throw new Error("One or More of the Parameters does not exist.");
        const isCorrectVendor = parameters.every((val) => val.vendorId === params.itemType.vendorId || val.vendorId === "WAVEFUEL");
        if (!isCorrectVendor)
            throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
        if (params.itemType.CommunicationPolicies?.length || 0 > 0) {
            let messagingPolicies = await (0, services_1.srvcMessagingPolicyReadMany)({
                where: {
                    CommunicationPolicy: {
                        itemTypeId: params.itemType.id,
                    },
                },
            });
            let messagingPoliciesParameterIds = [];
            if (messagingPolicies) {
                messagingPolicies.forEach((e) => {
                    if (e.parameterIds)
                        messagingPoliciesParameterIds = [...messagingPoliciesParameterIds, ...e.parameterIds];
                });
            }
            messagingPoliciesParameterIds = [...new Set(messagingPoliciesParameterIds)];
            const validateParameterSet = async (itemTypeParams, msgPolParams) => {
                let invalidParameters = [];
                for (let i = 0; i < msgPolParams.length; i++) {
                    if (!itemTypeParams.includes(msgPolParams[i])) {
                        let parameter = await (0, services_1.srvcParameterReadById)(msgPolParams[i]);
                        if (parameter)
                            invalidParameters.push(parameter);
                    }
                }
                return invalidParameters;
            };
            let invalidParameters = await validateParameterSet(params.data.parameterIds, messagingPoliciesParameterIds);
            if (invalidParameters.length > 0) {
                let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
                throw new Error(`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
            }
        }
        let connectParameter = [];
        params.data.parameterIds.forEach((e) => {
            if (!params.itemType.parameterIds.includes(e)) {
                connectParameter.push({ id: e });
            }
        });
        let disconnectParameter = [];
        params.itemType.parameterIds.forEach((e) => {
            if (params.data.parameterIds && !params.data.parameterIds.includes(e)) {
                disconnectParameter.push({ id: e });
            }
        });
        delete params.data.parameterIds;
        params.data.Parameters = { connect: connectParameter, disconnect: disconnectParameter };
    }
    const updatedItemType = await (0, services_1.srvcItemTypeUpdate)({
        where: { id: params.itemType.id },
        data: { ...params.data },
    });
    return updatedItemType;
}
exports.handleItemTypeUpdate = handleItemTypeUpdate;
/**
 * Adds base parameters to the provided array of parameter IDs within a transaction.
 *
 * @async
 * @function
 * @name addBaseParameters
 * @param {string[] | undefined} parameterIds - The array of parameter IDs to which base parameters will be added.
 * @param {MongoPrismaTransaction} transaction - The transaction object for database operations.
 * @returns {Promise<Array>} - A promise that resolves to the updated array of parameter IDs.
 *
 * @throws {Error} If there is an error during the addition of base parameters.
 */
async function addBaseParameters(params) {
    if (!params.parameterIds)
        params.parameterIds = [];
    let statusParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL" } }, params.transaction);
    let publishDataParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL" } }, params.transaction);
    let otaRequestActionId = await (0, services_1.srvcParameterReadFirst)({ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL" } }, params.transaction);
    let secretParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL" } }, params.transaction);
    if (!statusParam) {
        statusParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "status",
                type: "BOOLEAN",
                vendorId: "WAVEFUEL",
                value: {
                    BOOLEAN: "*",
                },
                pinCount: 1,
                pinType: "DIGITAL",
            },
        }, params.transaction);
    }
    if (!publishDataParam) {
        publishDataParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "data",
                type: "JSON",
                value: {
                    JSON: "*",
                },
                vendorId: "WAVEFUEL",
            },
        }, params.transaction);
    }
    if (!otaRequestActionId) {
        otaRequestActionId = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "otaActionIdRequest",
                type: "STRING",
                value: {
                    STRING: "*",
                },
                vendorId: "WAVEFUEL",
            },
        }, params.transaction);
    }
    if (!secretParam) {
        secretParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "secret",
                type: "STRING",
                value: {
                    STRING: "*",
                },
                vendorId: "WAVEFUEL",
            },
        }, params.transaction);
    }
    params.parameterIds.push(statusParam.id);
    params.parameterIds.push(otaRequestActionId.id);
    params.parameterIds.push(publishDataParam.id);
    params.parameterIds.push(secretParam.id);
    let respParams = [...new Set(params.parameterIds)];
    return respParams;
}
exports.addBaseParameters = addBaseParameters;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1pdGVtVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFpQjZCO0FBRzdCLDJEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBU3BFOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLG9CQUFvQixDQUFDLElBQXdCO0lBQ2xFLElBQUk7UUFDSCxJQUFJLEdBQUc7WUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtTQUMvQixDQUFDO1FBRUYsTUFBTSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3BELEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQ3ZELElBQUksQ0FBQyxNQUFNO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsdUNBQXVDLENBQUMsQ0FBQztZQUN0RSxJQUFJLElBQUksQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLFlBQVksQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO2dCQUN0RCxNQUFNLFVBQVUsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO2dCQUN0RSxJQUFJLFVBQVUsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDO29CQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsK0NBQStDLENBQUMsQ0FBQztnQkFDaEcsTUFBTSxlQUFlLEdBQUcsVUFBVSxDQUFDLEtBQUssQ0FBQyxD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