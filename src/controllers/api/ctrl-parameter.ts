import { $Enums, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcParameterCreate,
	srvcParameterReadFirst,
	srvcParameterUpdate,
	srvcVendorReadById,
} from "../../data/services";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

type handleParameterData = {
	name: string;
	type: $Enums.VariableType;
	vendorId: string;
	value?: any;
	pinCount?: number;
	pinType?: $Enums.PinType;
};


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

export async function handleParameterCreate(data: handleParameterData) {
	try {
		const vendor = await srvcVendorReadById(data.vendorId);
		if (!vendor) throw new Error("Invalid VendorId, review if Vendor Exists");
		const parameter = await mongo.$transaction(async (transaction) => {
			const isValidParamName = await srvcParameterReadFirst({ where: { name: data.name, vendorId: data.vendorId } });
			if (isValidParamName) throw new Error("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.");
			const modData = validateParameterTypes(data);
			const parameter = await srvcParameterCreate({ data: { ...modData } }, transaction);
			return parameter;
		});
		return { parameter, vendor };
	} catch (err) {
		throw err;
	}
}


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

export async function handleParameterUpdate(parameter: Parameter, data: handleParameterData) {
	try {
		if (data.vendorId) {
			throw new Error("VendorId Cannot be changed once Parameter is created, delete the Parameter if required.");
		}
		if (data.name && data.name !== parameter.name) {
			const isValidParamName = await srvcParameterReadFirst({ where: { name: data.name, vendorId: parameter.vendorId } });
			if (isValidParamName) throw new Error("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.");
		}
		let modData;
		if(!data.value) data.value = parameter.value
		if(!data.type) data.type = parameter.type
		if ((data.value !== parameter.value) || (data.type !== parameter.type)) {
			modData = validateParameterTypes(data);
		}
		const updatedParameter = await srvcParameterUpdate({where: {id: parameter.id}, data: { ...modData } });
		return updatedParameter;
	} catch (err) {
		throw err;
	}
}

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

export function validateParameterTypes(data: handleParameterData) {
	try {
		let modData = data;
		let modValue: Record<string, any> = {};
		if (!data.value && data.type !== "INTEGER_RANGE" && data.type !== "FLOAT_RANGE" && data.type !== "ENUM") modValue[data.type] = "*";
		if (
			data.value &&
			((data.type === "BOOLEAN" && typeof data.value !== "boolean") ||
			(data.type === "STRING" && typeof data.value !== "string") ||
			(data.type === "INTEGER" && typeof data.value !== "number") ||
			(data.type === "FLOAT" && typeof data.value !== "number") ||
			(data.type === "JSON" && typeof data.value !== "object"))
		) {
			throw new Error("Invalid Value Field. Parameter Type and Value type do not match.");
		}
		if (data.type === "ENUM" && !(data.value && Array.isArray(data.value)))
			throw new Error("Invalid Value Field. Parameter Type Enum needs to be sent as an Array of available variables. eg: [1,'b',true]");
		if (
			data.type === "FLOAT_RANGE" &&
			!(
				data.value &&
				typeof data.value === "object" &&
				typeof data.value.minimumValue === "number" &&
				typeof data.value.maximumValue === "number"
			)
		)
			throw new Error(
				"Invalid Value Field. Parameter Type Float Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 1}"
			);
		if (
			data.type === "INTEGER_RANGE" &&
			!(
				data.value &&
				typeof data.value === "object" &&
				typeof data.value.minimumValue === "number" &&
				data.value.minimumValue % 1 === 0 &&
				typeof data.value.maximumValue === "number" &&
				data.value.maximumValue % 1 === 0
			)
		) {
			throw new Error(
				"Invalid Value Field. Parameter Type Integer Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 100}"
			);
		}
		modValue[data.type] = data.value;
		modData.value = modValue;
		return modData;
	} catch (err) {
		throw err;
	}
}
