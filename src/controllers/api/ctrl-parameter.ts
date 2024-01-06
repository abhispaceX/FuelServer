import { $Enums, Parameter } from "../../data/prisma/generated/mongoClient";
import { srvcParameterCreate, srvcParameterReadFirst, srvcParameterUpdate, srvcVendorReadById } from "../../data/services";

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
 * @typedef {Object} MessagingPolicy
 * @property {string} id - The unique identifier for the messaging policy.
 * @property {string[]} parameterIds - An array of parameter IDs associated with the messaging policy.
 * @property {string} topic - The topic associated with the messaging policy.
 * @property {number | null} QOS - The quality of service (QoS) for the messaging policy, or null if not applicable.
 * @property {boolean | null} retain - Indicates whether the message should be retained, or null if not applicable.
 * @property {number | null} messageExpiry - The message expiry duration in milliseconds, or null if not applicable.
 * @property {string | null} correlationData - The correlation data associated with the messaging policy, or null if not applicable.
 * @property {string | null} payloadFormat - The payload format for the messaging policy, or null if not applicable.
 * @property {string | null} confPayloadFormat - The confirmed payload format for the messaging policy, or null if not applicable.
 * @property {number | null} frequency - The frequency of the messaging policy, or null if not applicable.
 * @property {string | null} accessToken - The access token associated with the messaging policy, or null if not applicable.
 * @property {boolean} isLoggedMessage - Indicates whether the message should be logged.
 * @property {'ON_OFF' | 'SET_ADJUST' | 'SESSION'} messageType - The type of the message.
 * @property {'SUBSCRIBE' | 'PUBLISH' | 'POST' | 'GET'} commandType - The command type associated with the messaging policy.
 * @property {'BOOT' | 'SYNC' | 'QUERY' | 'EXECUTE'} policyType - The policy type associated with the messaging policy.
 * @property {string} communicationPolicyId - The unique identifier for the communication policy associated with the messaging policy.
 * @property {Date} createdAt - The creation date of the messaging policy.
 * @property {Date} updatedAt - The last update date of the messaging policy.
 */

/**
 * @typedef {Object} ItemType
 * @property {string} id - The unique identifier for the item type.
 * @property {string} name - The name of the item type.
 * @property {string} vendorId - The vendor ID associated with the item type.
 * @property {string} organizationId - The ID of the associated organization.
 * @property {string} description - The description of the item type.
 * @property {string[]} parameterIds - An array of parameter IDs associated with the item type.
 * @property {Date} createdAt - The creation date of the item type.
 * @property {Date} updatedAt - The last update date of the item type.
 */

/**
 * @typedef {Object} ItemConfigParameter
 * @property {string} id - The unique identifier for the item config parameter.
 * @property {string} itemConfigurationId - The unique identifier for the item configuration associated with the item config parameter.
 * @property {string} parameterId - The unique identifier for the parameter associated with the item config parameter.
 * @property {string[]} pins - An array of pins associated with the item config parameter.
 * @property {'DEVICE' | 'COMPONENT'} type - The type of the item config parameter.
 * @property {number | null} componentNumber - The component number associated with the item config parameter, or null if not applicable.
 * @property {Date} createdAt - The creation date of the item config parameter.
 * @property {Date} updatedAt - The last update date of the item config parameter.
 */

/**
 * @typedef {Object} ParameterCreateReturnDef
 * @property {Object} parameter - Database representation of a parameter.
 * @property {string} parameter.id - The unique identifier for the parameter. Auto-generated using ObjectId.
 * @property {string} parameter.name - The name of the parameter.
 * @property {Json | undefined} [parameter.value] - The value associated with the parameter (optional).
 * @property {'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN' | 'ARRAY' | 'INTEGER_RANGE' | 'FLOAT_RANGE' | 'ENUM' | 'JSON'} parameter.type - The variable type of the parameter.
 * @property {number | undefined} [parameter.pinCount] - The pin count for the parameter (optional).
 * @property {'DIGITAL' | 'ANALOG' | null | undefined} [parameter.pinType] - The pin type for the parameter (optional).
 * @property {string} parameter.vendorId - The vendor ID associated with the parameter.
 * @property {string[]} parameter.itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} parameter.messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {Object[]} parameter.MessagingPolicies - An array of associated messaging policies.
 * @property {string} parameter.MessagingPolicies[].id - The unique identifier for the messaging policy.
 * @property {string[]} parameter.MessagingPolicies[].parameterIds - An array of parameter IDs associated with the messaging policy.
 * @property {string} parameter.MessagingPolicies[].topic - The topic associated with the messaging policy.
 * @property {number | null} parameter.MessagingPolicies[].QOS - The quality of service (QoS) for the messaging policy, or null if not applicable.
 * @property {boolean | null} parameter.MessagingPolicies[].retain - Indicates whether the message should be retained, or null if not applicable.
 * @property {number | null} parameter.MessagingPolicies[].messageExpiry - The message expiry duration in milliseconds, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].correlationData - The correlation data associated with the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].payloadFormat - The payload format for the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].confPayloadFormat - The confirmed payload format for the messaging policy, or null if not applicable.
 * @property {number | null} parameter.MessagingPolicies[].frequency - The frequency of the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].accessToken - The access token associated with the messaging policy, or null if not applicable.
 * @property {boolean} parameter.MessagingPolicies[].isLoggedMessage - Indicates whether the message should be logged.
 * @property {'ON_OFF' | 'SET_ADJUST' | 'SESSION'} parameter.MessagingPolicies[].messageType - The type of the message.
 * @property {'SUBSCRIBE' | 'PUBLISH' | 'POST' | 'GET'} parameter.MessagingPolicies[].commandType - The command type associated with the messaging policy.
 * @property {'BOOT' | 'SYNC' | 'QUERY' | 'EXECUTE'} parameter.MessagingPolicies[].policyType - The policy type associated with the messaging policy.
 * @property {string} parameter.MessagingPolicies[].communicationPolicyId - The unique identifier for the communication policy associated with the messaging policy.
 * @property {Date} parameter.MessagingPolicies[].createdAt - The creation date of the messaging policy.
 * @property {Date} parameter.MessagingPolicies[].updatedAt - The last update date of the messaging policy.
 * @property {Object[]} parameter.ItemTypes - An array of associated item types.
 * @property {string} parameter.ItemTypes[].id - The unique identifier for the item type.
 * @property {string} parameter.ItemTypes[].name - The name of the item type.
 * @property {string} parameter.ItemTypes[].vendorId - The vendor ID associated with the item type.
 * @property {string} parameter.ItemTypes[].organizationId - The ID of the associated organization.
 * @property {string} parameter.ItemTypes[].description - The description of the item type.
 * @property {string[]} parameter.ItemTypes[].parameterIds - An array of parameter IDs associated with the item type.
 * @property {Date} parameter.ItemTypes[].createdAt - The creation date of the item type.
 * @property {Date} parameter.ItemTypes[].updatedAt - The last update date of the item type.
 * @property {Object[]} parameter.ItemConfigParameters - An array of associated item config parameters.
 * @property {string} parameter.ItemConfigParameters[].id - The unique identifier for the item config parameter.
 * @property {string} parameter.ItemConfigParameters[].itemConfigurationId - The unique identifier for the item configuration associated with the item config parameter.
 * @property {string} parameter.ItemConfigParameters[].parameterId - The unique identifier for the parameter associated with the item config parameter.
 * @property {string[]} parameter.ItemConfigParameters[].pins - An array of pins associated with the item config parameter.
 * @property {'DEVICE' | 'COMPONENT'} parameter.ItemConfigParameters[].type - The type of the item config parameter.
 * @property {number | null} parameter.ItemConfigParameters[].componentNumber - The component number associated with the item config parameter, or null if not applicable.
 * @property {Date} parameter.ItemConfigParameters[].createdAt - The creation date of the item config parameter.
 * @property {Date} parameter.ItemConfigParameters[].updatedAt - The last update date of the item config parameter.
 * @property {Date} parameter.createdAt - The creation date of the parameter.
 * @property {Date} parameter.updatedAt - The last update date of the parameter.
 * @property {Object} vendor - Database representation of a vendor.
 * @property {string} vendor.id - The unique identifier for the vendor. Auto-generated using UUID.
 * @property {Organization} vendor.Organization - The organization associated with the vendor.
 * @property {Date} vendor.Organization.createdAt - The creation date of the vendor.
 * @property {Date} vendor.Organization.updatedAt - The last update date of the vendor.
 * @property {string} vendor.name - The name of the vendor.
 * @property {'AGRICULTURE' | 'AUTOMOTIVE' | 'BANKING_FINANCE' | 'CONSTRUCTION' | 'EDUCATION' | 'ENERGY' | 'HEALTHCARE' | 'HOSPITALITY' | 'INFORMATION_TECHNOLOGY' | 'MANUFACTURING' | 'MEDIA_ENTERTAINMENT' | 'REAL_ESTATE' | 'RETAIL' | 'TELECOMMUNICATIONS' | 'TRANSPORTATION' | 'IOT' | 'MARKETING' | 'CONSULTING' | 'LOGISTICS' | 'OTHER'} vendor.industry - The industry associated with the vendor. Defaults to 'MANUFACTURING'.
 * @property {boolean} vendor.isPrimary - Indicates whether the vendor is primary. Defaults to 'false'.
 * @property {Date} vendor.createdAt - The creation date of the vendor.
 * @property {Date} vendor.updatedAt - The last update date of the vendor.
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
 * @property {"STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON"} type - The variable type of the parameter.
 * @property {number | undefined} [pinCount] - The pin count for the parameter (optional).
 * @property {PinType | undefined} [pinType] - The pin type for the parameter (optional).
 * @property {string} vendorId - The vendor ID associated with the parameter.
 * @property {string[]} itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {Object[]} MessagingPolicies - An array of associated messaging policies.
 * @property {string} MessagingPolicies[].id - The unique identifier for the messaging policy.
 * @property {string[]} MessagingPolicies[].parameterIds - An array of parameter IDs associated with the messaging policy.
 * @property {string} MessagingPolicies[].topic - The topic associated with the messaging policy.
 * @property {number | null} MessagingPolicies[].QOS - The quality of service (QoS) for the messaging policy, or null if not applicable.
 * @property {boolean | null} MessagingPolicies[].retain - Indicates whether the message should be retained, or null if not applicable.
 * @property {number | null} MessagingPolicies[].messageExpiry - The message expiry duration in milliseconds, or null if not applicable.
 * @property {string | null} MessagingPolicies[].correlationData - The correlation data associated with the messaging policy, or null if not applicable.
 * @property {string | null} MessagingPolicies[].payloadFormat - The payload format for the messaging policy, or null if not applicable.
 * @property {string | null} MessagingPolicies[].confPayloadFormat - The confirmed payload format for the messaging policy, or null if not applicable.
 * @property {number | null} MessagingPolicies[].frequency - The frequency of the messaging policy, or null if not applicable.
 * @property {string | null} MessagingPolicies[].accessToken - The access token associated with the messaging policy, or null if not applicable.
 * @property {boolean} MessagingPolicies[].isLoggedMessage - Indicates whether the message should be logged.
 * @property {'ON_OFF' | 'SET_ADJUST' | 'SESSION'} MessagingPolicies[].messageType - The type of the message.
 * @property {'SUBSCRIBE' | 'PUBLISH' | 'POST' | 'GET'} MessagingPolicies[].commandType - The command type associated with the messaging policy.
 * @property {'BOOT' | 'SYNC' | 'QUERY' | 'EXECUTE'} MessagingPolicies[].policyType - The policy type associated with the messaging policy.
 * @property {string} MessagingPolicies[].communicationPolicyId - The unique identifier for the communication policy associated with the messaging policy.
 * @property {Date} MessagingPolicies[].createdAt - The creation date of the messaging policy.
 * @property {Date} MessagingPolicies[].updatedAt - The last update date of the messaging policy.
 * @property {Object[]} ItemTypes - An array of associated item types.
 * @property {string} ItemTypes[].id - The unique identifier for the item type.
 * @property {string} ItemTypes[].name - The name of the item type.
 * @property {string} ItemTypes[].vendorId - The vendor ID associated with the item type.
 * @property {string} ItemTypes[].organizationId - The ID of the associated organization.
 * @property {string} ItemTypes[].description - The description of the item type.
 * @property {string[]} ItemTypes[].parameterIds - An array of parameter IDs associated with the item type.
 * @property {Date} ItemTypes[].createdAt - The creation date of the item type.
 * @property {Date} ItemTypes[].updatedAt - The last update date of the item type.
 * @property {Object[]} ItemConfigParameters - An array of associated item config parameters.
 * @property {string} ItemConfigParameters[].id - The unique identifier for the item config
 * @property {string} ItemConfigParameters[].itemConfigurationId - The unique identifier for the item configuration associated with the item config
 * @property {string} ItemConfigParameters[].parameterId - The unique identifier for the parameter associated with the item config
 * @property {string[]} ItemConfigParameters[].pins - An array of pins associated with the item config
 * @property {'DEVICE' | 'COMPONENT'} ItemConfigParameters[].type - The type of the item config
 * @property {number | null} ItemConfigParameters[].componentNumber - The component number associated with the item config parameter, or null if not applicable.
 * @property {Date} ItemConfigParameters[].createdAt - The creation date of the item config
 * @property {Date} ItemConfigParameters[].updatedAt - The last update date of the item config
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
 * @property {"STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "ARRAY" | "INTEGER_RANGE" | "FLOAT_RANGE" | "ENUM" | "JSON"} parameter.type - The variable type of the parameter.
 * @property {number | undefined} [parameter.pinCount] - The pin count for the parameter (optional).
 * @property {PinType | undefined} [parameter.pinType] - The pin type for the parameter (optional).
 * @property {string} parameter.vendorId - The vendor ID associated with the parameter.
 * @property {string[]} parameter.itemTypeIds - An array of IDs of associated item types.
 * @property {string[]} parameter.messagingPolicyIds - An array of IDs of associated messaging policies.
 * @property {Object[]} parameter.MessagingPolicies - An array of associated messaging policies.
 * @property {string} parameter.MessagingPolicies[].id - The unique identifier for the messaging policy.
 * @property {string[]} parameter.MessagingPolicies[].parameterIds - An array of parameter IDs associated with the messaging policy.
 * @property {string} parameter.MessagingPolicies[].topic - The topic associated with the messaging policy.
 * @property {number | null} parameter.MessagingPolicies[].QOS - The quality of service (QoS) for the messaging policy, or null if not applicable.
 * @property {boolean | null} parameter.MessagingPolicies[].retain - Indicates whether the message should be retained, or null if not applicable.
 * @property {number | null} parameter.MessagingPolicies[].messageExpiry - The message expiry duration in milliseconds, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].correlationData - The correlation data associated with the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].payloadFormat - The payload format for the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].confPayloadFormat - The confirmed payload format for the messaging policy, or null if not applicable.
 * @property {number | null} parameter.MessagingPolicies[].frequency - The frequency of the messaging policy, or null if not applicable.
 * @property {string | null} parameter.MessagingPolicies[].accessToken - The access token associated with the messaging policy, or null if not applicable.
 * @property {boolean} parameter.MessagingPolicies[].isLoggedMessage - Indicates whether the message should be logged.
 * @property {'ON_OFF' | 'SET_ADJUST' | 'SESSION'} parameter.MessagingPolicies[].messageType - The type of the message.
 * @property {'SUBSCRIBE' | 'PUBLISH' | 'POST' | 'GET'} parameter.MessagingPolicies[].commandType - The command type associated with the messaging policy.
 * @property {'BOOT' | 'SYNC' | 'QUERY' | 'EXECUTE'} parameter.MessagingPolicies[].policyType - The policy type associated with the messaging policy.
 * @property {string} parameter.MessagingPolicies[].communicationPolicyId - The unique identifier for the communication policy associated with the messaging policy.
 * @property {Date} parameter.MessagingPolicies[].createdAt - The creation date of the messaging policy.
 * @property {Date} parameter.MessagingPolicies[].updatedAt - The last update date of the messaging policy.
 * @property {Object[]} parameter.ItemTypes - An array of associated item types.
 * @property {string} parameter.ItemTypes[].id - The unique identifier for the item type.
 * @property {string} parameter.ItemTypes[].name - The name of the item type.
 * @property {string} parameter.ItemTypes[].vendorId - The vendor ID associated with the item type.
 * @property {string} parameter.ItemTypes[].organizationId - The ID of the associated organization.
 * @property {string} parameter.ItemTypes[].description - The description of the item type.
 * @property {string[]} parameter.ItemTypes[].parameterIds - An array of parameter IDs associated with the item type.
 * @property {Date} parameter.ItemTypes[].createdAt - The creation date of the item type.
 * @property {Date} parameter.ItemTypes[].updatedAt - The last update date of the item type.
 * @property {Object[]} parameter.ItemConfigParameters - An array of associated item config parameters.
 * @property {string} parameter.ItemConfigParameters[].id - The unique identifier for the item config parameter.
 * @property {string} parameter.ItemConfigParameters[].itemConfigurationId - The unique identifier for the item configuration associated with the item config parameter.
 * @property {string} parameter.ItemConfigParameters[].parameterId - The unique identifier for the parameter associated with the item config parameter.
 * @property {string[]} parameter.ItemConfigParameters[].pins - An array of pins associated with the item config parameter.
 * @property {'DEVICE' | 'COMPONENT'} parameter.ItemConfigParameters[].type - The type of the item config parameter.
 * @property {number | null} parameter.ItemConfigParameters[].componentNumber - The component number associated with the item config parameter, or null if not applicable.
 * @property {Date} parameter.ItemConfigParameters[].createdAt - The creation date of the item config parameter.
 * @property {Date} parameter.ItemConfigParameters[].updatedAt - The last update date of the item config parameter.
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

export async function handleParameterUpdate(params: {
	parameter: Parameter; data: handleParameterData
}) {
	try {
		if (params.data.vendorId) {
			throw new Error("VendorId Cannot be changed once Parameter is created, delete the Parameter if required.");
		}
		if (params.data.name && params.data.name !== params.parameter.name) {
			const isValidParamName = await srvcParameterReadFirst({ where: { name: params.data.name, vendorId: params.parameter.vendorId } });
			if (isValidParamName) throw new Error("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.");
		}
		let modData;
		if (params.data.value && params.data.value !== params.parameter.value) {
			if (!params.data.type) params.data.type = params.parameter.type;
			modData = validateParameterTypes(params.data);
		}
		if (params.data.type && params.data.type !== params.parameter.type) {
			if (["INTEGER", "FLOAT", "BOOLEAN", "STRING"].includes(params.data.type)) {
				params.data.value = null;
			} else if (!params.data.value) {
				params.data.value = params.parameter.value;
			}
			modData = validateParameterTypes(params.data);
		}
		const updatedParameter = await srvcParameterUpdate({ where: { id: params.parameter.id }, data: { ...modData } });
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
		if (!data.value && data.type !== "INTEGER_RANGE" && data.type !== "FLOAT_RANGE" && data.type !== "ENUM") {
			modValue[data.type] = "*";
		} else {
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
					typeof data.value.maximumValue === "number" &&
					data.value.maximumValue > data.value.minimumValue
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
					data.value.maximumValue % 1 === 0 &&
					data.value.maximumValue > data.value.minimumValue
				)
			) {
				throw new Error(
					"Invalid Value Field. Parameter Type Integer Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 100}"
				);
			}
			modValue[data.type] = data.value;
		}
		modData.value = modValue;
		return modData;
	} catch (err) {
		throw err;
	}
}
