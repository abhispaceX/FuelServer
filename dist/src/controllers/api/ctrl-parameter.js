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
async function handleParameterCreate(data, req) {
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
            const parameter = await (0, services_1.srvcParameterCreate)({ data: { ...modData, organizationId: req.organization.id } }, transaction);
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
async function handleParameterUpdate(params, req) {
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
        const updatedParameter = await (0, services_1.srvcParameterUpdate)({ where: { id: params.parameter.id, organizationId: req.organization.id }, data: { ...modData } });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtcGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDhDQUFvRDtBQUNwRCxrREFhNkI7QUFXN0I7Ozs7Ozs7Ozs7O0dBV0c7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUMsSUFBeUIsRUFBRSxHQUFRO0lBQzlFLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztTQUNyQixDQUFDO1FBQ0YsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN2RCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUMxRSxNQUFNLFNBQVMsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLGdCQUFnQixHQUFHLE1BQU0sSUFBQSxpQ0FBc0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQy9HLElBQUksZ0JBQWdCO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOEZBQThGLENBQUMsQ0FBQztZQUN0SSxNQUFNLE9BQU8sR0FBRyxzQkFBc0IsQ0FBQyxJQUFJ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