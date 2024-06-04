"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParameterTypes = exports.handleParameterUpdate = exports.handleParameterCreate = void 0;
const prisma_1 = require("../../data/prisma");
const services_1 = require("../../data/services");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
            throw new errorHandler_1.ServerError("Invalid VendorId, review if Vendor Exists", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        const parameter = await prisma_1.mongo.$transaction(async (transaction) => {
            const isValidParamName = await (0, services_1.srvcParameterReadFirst)({ where: { name: data.name, vendorId: data.vendorId } });
            if (isValidParamName)
                throw new errorHandler_1.ServerError("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            const modData = validateParameterTypes(data);
            const parameter = await (0, services_1.srvcParameterCreate)({ data: { ...modData, organizationId: organizationId } }, transaction);
            return parameter;
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcParameterCache)(parameter, "CREATE");
        serverLogger_1.serverLogger.info("Parameter Successfully Generated: " + parameter.id, {
            documentId: parameter.id,
            documentName: parameter.name,
            operation: "CREATE",
            ref: { organizationId: parameter.organizationId, vendorId: parameter.vendorId, type: parameter.type, value: JSON.stringify(parameter.value) },
        });
        return { parameter, vendor };
    }
    catch (err) {
        // 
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
        if (params.data.vendorId !== undefined && params.data.vendorId !== null) {
            throw new errorHandler_1.ServerError("VendorId Cannot be changed once Parameter is created, delete the Parameter if required.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (params.data.name && params.data.name !== params.parameter.name) {
            const isValidParamName = await (0, services_1.srvcParameterReadFirst)({ where: { name: params.data.name, vendorId: params.parameter.vendorId } });
            if (isValidParamName)
                throw new errorHandler_1.ServerError("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let modData = params.data;
        if (params.data.value !== undefined && params.data.value !== null && params.data.value !== params.parameter.value) {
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
        serverLogger_1.serverLogger.info("Parameter Successfully Updated: " + updatedParameter.id, {
            documentId: updatedParameter.id,
            documentName: updatedParameter.name,
            operation: "UPDATE",
            ref: { organizationId: updatedParameter.organizationId, vendorId: updatedParameter.vendorId, type: updatedParameter.type, value: JSON.stringify(updatedParameter.value) },
        });
        return updatedParameter;
    }
    catch (err) {
        // 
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
                throw new errorHandler_1.ServerError("Invalid Value Field. Parameter Type and Value type do not match.", errorHandler_1.ErrorCodes.INVALID_INPUT);
            }
            if (data.type === "ENUM" && !(data.value && Array.isArray(data.value)))
                throw new errorHandler_1.ServerError("Invalid Value Field. Parameter Type Enum needs to be sent as an Array of available variables. eg: [1,'b',true]", errorHandler_1.ErrorCodes.INVALID_INPUT);
            if (data.type === "FLOAT_RANGE" &&
                !(data.value &&
                    typeof data.value === "object" &&
                    typeof data.value.minimumValue === "number" &&
                    typeof data.value.maximumValue === "number" &&
                    data.value.maximumValue > data.value.minimumValue))
                throw new errorHandler_1.ServerError("Invalid Value Field. Parameter Type Float Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 1}", errorHandler_1.ErrorCodes.INVALID_INPUT);
            if (data.type === "INTEGER_RANGE" &&
                !(data.value &&
                    typeof data.value === "object" &&
                    typeof data.value.minimumValue === "number" &&
                    data.value.minimumValue % 1 === 0 &&
                    typeof data.value.maximumValue === "number" &&
                    data.value.maximumValue % 1 === 0 &&
                    data.value.maximumValue > data.value.minimumValue)) {
                throw new errorHandler_1.ServerError("Invalid Value Field. Parameter Type Integer Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 100}", errorHandler_1.ErrorCodes.INVALID_INPUT);
            }
            modValue[data.type] = data.value;
        }
        modData.value = modValue;
        return modData;
    }
    catch (err) {
        // 
        throw err;
    }
}
exports.validateParameterTypes = validateParameterTypes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtcGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLDhDQUEwQztBQUMxQyxrREFNNkI7QUFDN0IsdUVBQTRGO0FBQzVGLHVFQUFvRTtBQVdwRTs7Ozs7Ozs7Ozs7R0FXRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxJQUF5QixFQUFFLGNBQXNCO0lBQzVGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztTQUNyQixDQUFDO1FBQ0YsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN2RCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDJDQUEyQyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUN0SCxNQUFNLFNBQVMsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLGdCQUFnQixHQUFHLE1BQU0sSUFBQSxpQ0FBc0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQy9HLElBQUksZ0JBQWdCO2dCQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhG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