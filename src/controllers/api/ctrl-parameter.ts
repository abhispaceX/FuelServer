import { $Enums, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcParameterCreate,
	srvcParameterReadFirst,
	srvcParameterUpdate,
	srvcVendorReadById,
} from "../../data/services";

import { mongo } from "../../data/prisma";

type handleParameterData = {
	name: string;
	type: $Enums.VariableType;
	vendorId: string;
	value?: any;
	pinCount?: number;
	pinType?: $Enums.PinType;
};


/**
 * @typedef {Object} parameterCreateReturnDef
 * @property {Object} parameter
 * @property {string} parameter.id - The unique identifier for the parameter. Auto-generated using ObjectId.
 * @property {string} parameter.name - The name of the parameter.
 * @property {Json | undefined} [parameter.value] - The value associated with the parameter (optional).
 * @property {VariableType} parameter.type - The variable type of the parameter.
 * @property {number | undefined} [parameter.pinCount] - The pin count for the parameter (optional).
 * @property {PinType | undefined} [parameter.pinType] - The pin type for the parameter (optional).
 * @property {string} parameter.vendorId - The vendor ID associated with the parameter.
 * @property {string[]} parameter.itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} parameter.messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {MessagingPolicy[]} parameter.MessagingPolicies - An array of associated messaging policies.
 * @property {ItemType[]} parameter.ItemTypes - An array of associated item types.
 * @property {ItemConfigParameter[]} parameter.ItemConfigParameters - An array of associated item config parameters.
 * @property {DateTime} parameter.createdAt - The creation date of the parameter.
 * @property {DateTime} parameter.updatedAt - The last update date of the parameter.
 * @property {Object} vendor
 * @property {string} vendor.id - The unique identifier for the vendor. Auto-generated using UUID.
 * @property {Organization} vendor.Organization - The organization associated with the vendor.
 * @property {string} vendor.organizationId - The ID of the associated organization.
 * @property {string} vendor.name - The name of the vendor.
 * @property {string | undefined} [vendor.apiToken] - The API token associated with the vendor (optional).
 * @property {string[]} vendor.itemIds - An array of IDs of associated items.
 * @property {string[]} vendor.itemTypeIds - An array of IDs of associated item types.
 * @property {Industry} vendor.industry - The industry associated with the vendor. Defaults to 'MANUFACTURING'.
 * @property {boolean} vendor.isPrimary - Indicates whether the vendor is primary. Defaults to 'false'.
 * @property {DateTime} vendor.createdAt - The creation date of the vendor.
 * @property {DateTime} vendor.updatedAt - The last update date of the vendor.
 */


/**
 * Function to handle the creation of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterCreate
 * @param {Object} data - Data containing information for parameter creation.
 * @property {string} data.name - The name of the item parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} data.type - The variable type of the item parameter.
 * @property {string} data.vendorId - The vendor ID associated with the item parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data.value] - (Optional) The value associated with the item parameter.
 * @property {number | undefined} [data.pinCount] - (Optional) The pin count for the item parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data.pinType] - (Optional) The pin type for the item parameter.
 * @returns {parameterCreateReturnDef} - A promise that resolves to an object containing the created parameter and its associated vendor.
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
 * @typedef {Object} parameterUpdateReturnDef
 * @property {string} id - The unique identifier for the parameter. Auto-generated using ObjectId.
 * @property {string} name - The name of the parameter.
 * @property {Json | undefined} [value] - The value associated with the parameter (optional).
 * @property {VariableType} type - The variable type of the parameter.
 * @property {number | undefined} [pinCount] - The pin count for the parameter (optional).
 * @property {PinType | undefined} [pinType] - The pin type for the parameter (optional).
 * @property {string} vendorId - The vendor ID associated with the parameter.
 * @property {string[]} itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {MessagingPolicy[]} MessagingPolicies - An array of associated messaging policies.
 * @property {ItemType[]} ItemTypes - An array of associated item types.
 * @property {ItemConfigParameter[]} ItemConfigParameters - An array of associated item config parameters.
 * @property {DateTime} createdAt - The creation date of the parameter.
 * @property {DateTime} updatedAt - The last update date of the parameter.
 */

/**
 * Function to handle the update of a parameter based on the provided data.
 *
 * @async
 * @function
 * @name handleParameterUpdate
 * @param {Object} parameter - The parameter to be updated.
 * @property {string} parameter.id - The unique identifier for the parameter. Auto-generated using ObjectId.
 * @property {string} parameter.name - The name of the parameter.
 * @property {Json | undefined} [parameter.value] - The value associated with the parameter (optional).
 * @property {VariableType} parameter.type - The variable type of the parameter.
 * @property {number | undefined} [parameter.pinCount] - The pin count for the parameter (optional).
 * @property {PinType | undefined} [parameter.pinType] - The pin type for the parameter (optional).
 * @property {string} parameter.vendorId - The vendor ID associated with the parameter.
 * @property {string[]} parameter.itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} parameter.messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {MessagingPolicy[]} parameter.MessagingPolicies - An array of associated messaging policies.
 * @property {ItemType[]} parameter.ItemTypes - An array of associated item types.
 * @property {ItemConfigParameter[]} parameter.ItemConfigParameters - An array of associated item config parameters.
 * @property {DateTime} parameter.createdAt - The creation date of the parameter.
 * @property {DateTime} parameter.updatedAt - The last update date of the parameter.
 * @param {Object} data - Data containing information for parameter updation.
 * @property {string} data.name - The name of the item parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} data.type - The variable type of the item parameter.
 * @property {string} data.vendorId - The vendor ID associated with the item parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data.value] - (Optional) The value associated with the item parameter.
 * @property {number | undefined} [data.pinCount] - (Optional) The pin count for the item parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data.pinType] - (Optional) The pin type for the item parameter.
 * 
 * @returns {parameterUpdateReturnDef} - A promise that resolves to the updated parameter.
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
 * @typedef {Object} validateParameterTypesReturnDef
 * @property {string} name - The name of the item parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} type - The variable type of the item parameter.
 * @property {string} vendorId - The vendor ID associated with the item parameter. Must be a non-empty string.
 * @property {JSON | undefined} [value] - (Optional) The value associated with the item parameter.
 * @property {number | undefined} [pinCount] - (Optional) The pin count for the item parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [pinType] - (Optional) The pin type for the item parameter.
 */


/**
 * Validates and modifies the provided data for parameter types.
 *
 * @function
 * @name validateParameterTypes
 * @param {Object} data - The data to be validated and modified.
 * @property {string} data.name - The name of the item parameter. Must be a non-empty string.
 * @property {("STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON")} data.type - The variable type of the item parameter.
 * @property {string} data.vendorId - The vendor ID associated with the item parameter. Must be a non-empty string.
 * @property {JSON | undefined} [data.value] - (Optional) The value associated with the item parameter.
 * @property {number | undefined} [data.pinCount] - (Optional) The pin count for the item parameter. Must be a number.
 * @property {("DIGITAL" | "ANALOG" | undefined)} [data.pinType] - (Optional) The pin type for the item parameter.
 * @returns {validateParameterTypesReturnDef} - The modified data with validated parameter types.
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
