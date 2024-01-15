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
            const parameter = await (0, services_1.srvcParameterCreate)({ data: { ...modData } }, transaction);
            await (0, services_1.srvcParameterUpdateOrganization)({ parameter, organization: req.organization, vendor, type: "CREATE" });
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
async function handleParameterUpdate(params) {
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
        let modData;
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
        const updatedParameter = await (0, services_1.srvcParameterUpdate)({ where: { id: params.parameter.id }, data: { ...modData } });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtcGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDhDQUFvRDtBQUNwRCxrREFZNkI7QUFXN0I7Ozs7Ozs7Ozs7O0dBV0c7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUMsSUFBeUIsRUFBRSxHQUFRO0lBQzlFLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztTQUNyQixDQUFDO1FBQ0YsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN2RCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUMxRSxNQUFNLFNBQVMsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLGdCQUFnQixHQUFHLE1BQU0sSUFBQSxpQ0FBc0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQy9HLElBQUksZ0JBQWdCO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOEZBQThGLENBQUMsQ0FBQztZQUN0SSxNQUFNLE9BQU8sR0FBRyxzQkFBc0IsQ0FBQyxJQUFJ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