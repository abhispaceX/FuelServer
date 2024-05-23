"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParameterTypes = exports.handleParameterUpdate = exports.handleParameterCreate = void 0;
const prisma_1 = require("../../data/prisma");
const services_1 = require("../../data/services");
/**
 * Function to handle the creation of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterCreate
 * @param {handleParameterData} data - Data containing information for parameter creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created parameter and its associated vendor.
 *
 * @throws {Error} If an error occurs during the parameter creation process.
 *
 */
async function handleParameterCreate(data, organizationId) {
    try {
        data = {
            name: data.name,
            type: data.type,
            vendorId: data.vendorId,
            value: data.value,
            pinCount: data.pinCount,
            pinType: data.pinType,
        };
        const vendor = await (0, services_1.srvcVendorReadById)(data.vendorId);
        if (!vendor)
            throw new Error("Invalid VendorId, review if Vendor Exists");
        const parameter = await prisma_1.mongo.$transaction(async (transaction) => {
            const isValidParamName = await (0, services_1.srvcParameterReadFirst)({ where: { name: data.name, vendorId: data.vendorId } });
            if (isValidParamName)
                throw new Error("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.");
            const modData = validateParameterTypes(data);
            const parameter = await (0, services_1.srvcParameterCreate)({ data: { ...modData, organizationId: organizationId } }, transaction);
            return parameter;
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcParameterCache)(parameter, "CREATE");
        return { parameter, vendor };
    }
    catch (err) {
        throw err;
    }
}
exports.handleParameterCreate = handleParameterCreate;
/**
 * Function to handle the update of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterUpdate
 * @param {Parameter} parameter - The parameter to be updated.
 * @param {handleParameterData} data - Data containing information for parameter update.
 * @returns {Promise<Parameter>} - A promise that resolves to the updated parameter.
 *
 * @throws {Error} If an error occurs during the parameter update process.
 *
 */
async function handleParameterUpdate(params, organizationId) {
    try {
        params.data = {
            name: params.data.name,
            type: params.data.type,
            vendorId: params.data.vendorId,
            value: params.data.value,
            pinCount: params.data.pinCount,
            pinType: params.data.pinType,
        };
        if (params.data.vendorId) {
            throw new Error("VendorId Cannot be changed once Parameter is created, delete the Parameter if required.");
        }
        if (params.data.name && params.data.name !== params.parameter.name) {
            const isValidParamName = await (0, services_1.srvcParameterReadFirst)({ where: { name: params.data.name, vendorId: params.parameter.vendorId } });
            if (isValidParamName)
                throw new Error("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.");
        }
        let modData = params.data;
        if (params.data.value && params.data.value !== params.parameter.value) {
            if (!params.data.type)
                params.data.type = params.parameter.type;
            modData = validateParameterTypes(params.data);
        }
        if (params.data.type && params.data.type !== params.parameter.type) {
            if (["INTEGER", "FLOAT", "BOOLEAN", "STRING"].includes(params.data.type)) {
                params.data.value = null;
            }
            else if (!params.data.value) {
                params.data.value = params.parameter.value;
            }
            modData = validateParameterTypes(params.data);
        }
        const updatedParameter = await (0, services_1.srvcParameterUpdate)({ where: { id: params.parameter.id, organizationId: organizationId }, data: { ...modData } });
        return updatedParameter;
    }
    catch (err) {
        throw err;
    }
}
exports.handleParameterUpdate = handleParameterUpdate;
/**
 * Validates and modifies the provided data for parameter types.
 *
 * @function
 * @name validateParameterTypes
 * @param {handleParameterData} data - The data to be validated and modified.
 * @returns {Record<string, any>} - The modified data with validated parameter types.
 *
 * @throws {Error} If an error occurs during the validation process.
 *
 */
function validateParameterTypes(data) {
    try {
        data = {
            name: data.name,
            type: data.type,
            vendorId: data.vendorId,
            value: data.value,
            pinCount: data.pinCount,
            pinType: data.pinType,
        };
        let modData = data;
        let modValue = {};
        if (!data.value && data.type !== "INTEGER_RANGE" && data.type !== "FLOAT_RANGE" && data.type !== "ENUM") {
            modValue[data.type] = "*";
        }
        else {
            if (data.value &&
                ((data.type === "BOOLEAN" && typeof data.value !== "boolean") ||
                    (data.type === "STRING" && typeof data.value !== "string") ||
                    (data.type === "INTEGER" && typeof data.value !== "number") ||
                    (data.type === "FLOAT" && typeof data.value !== "number") ||
                    (data.type === "JSON" && typeof data.value !== "object"))) {
                throw new Error("Invalid Value Field. Parameter Type and Value type do not match.");
            }
            if (data.type === "ENUM" && !(data.value && Array.isArray(data.value)))
                throw new Error("Invalid Value Field. Parameter Type Enum needs to be sent as an Array of available variables. eg: [1,'b',true]");
            if (data.type === "FLOAT_RANGE" &&
                !(data.value &&
                    typeof data.value === "object" &&
                    typeof data.value.minimumValue === "number" &&
                    typeof data.value.maximumValue === "number" &&
                    data.value.maximumValue > data.value.minimumValue))
                throw new Error("Invalid Value Field. Parameter Type Float Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 1}");
            if (data.type === "INTEGER_RANGE" &&
                !(data.value &&
                    typeof data.value === "object" &&
                    typeof data.value.minimumValue === "number" &&
                    data.value.minimumValue % 1 === 0 &&
                    typeof data.value.maximumValue === "number" &&
                    data.value.maximumValue % 1 === 0 &&
                    data.value.maximumValue > data.value.minimumValue)) {
                throw new Error("Invalid Value Field. Parameter Type Integer Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 100}");
            }
            modValue[data.type] = data.value;
        }
        modData.value = modValue;
        return modData;
    }
    catch (err) {
        throw err;
    }
}
exports.validateParameterTypes = validateParameterTypes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtcGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDhDQUEwQztBQUMxQyxrREFNNkI7QUFXN0I7Ozs7Ozs7Ozs7O0dBV0c7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUMsSUFBeUIsRUFBRSxjQUFzQjtJQUM1RixJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1lBQ2pCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU87U0FDckIsQ0FBQztRQUNGLE1BQU0sTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDdkQsSUFBSSxDQUFDLE1BQU07WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDJDQUEyQyxDQUFDLENBQUM7UUFDMUUsTUFBTSxTQUFTLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN6QyxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsTUFBTSxnQkFBZ0IsR0FBRyxNQUFNLElBQUEsaUNBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVEsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUMvRyxJQUFJLGdCQUFnQjtnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhGQUE4RixDQUFDLENBQUM7WUFDdEksTUFBTSxPQUFPLEdBQUcsc0JBQXNCLENBQUMsSUFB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