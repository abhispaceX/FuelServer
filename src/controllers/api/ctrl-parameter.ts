import { $Enums, Parameter } from "../../data/prisma/generated/mongoClient";
import { mongo } from "../../data/prisma";
import {
	srvcParameterCache,
	srvcParameterCreate,
	srvcParameterReadFirst,
	srvcParameterUpdate,
	srvcVendorReadById,
} from "../../data/services";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";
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
export async function handleParameterCreate(data: handleParameterData, organizationId: string, ) {
	try {
		data = {
			name: data.name,
			type: data.type,
			vendorId: data.vendorId,
			value: data.value,
			pinCount: data.pinCount,
			pinType: data.pinType,
		};
		const vendor = await srvcVendorReadById(data.vendorId);
		if (!vendor) throw new ServerError("Invalid VendorId, review if Vendor Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const parameter = await mongo.$transaction(
			async (transaction) => {
				const isValidParamName = await srvcParameterReadFirst({ where: { name: data.name, vendorId: data.vendorId } });
				if (isValidParamName) throw new ServerError("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const modData = validateParameterTypes(data);
				const parameter = await srvcParameterCreate({ data: { ...modData, organizationId: organizationId} }, transaction);
				return parameter;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		srvcParameterCache(parameter, "CREATE");

		serverLogger.info("Parameter Successfully Generated: " + parameter.id, {
			documentId: parameter.id,
			documentName: parameter.name,
			operation: "CREATE",
			context: { organizationId: parameter.organizationId, vendorId: parameter.vendorId, type: parameter.type, value: parameter.value },
		});

		return { parameter, vendor };
	} catch (err) {
		// handleError({err, shouldThrow: true});
		//! Unreachable - But required because typescript is dumb.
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
export async function handleParameterUpdate(params: { parameter: Parameter; data: handleParameterData }, organizationId: string) {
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
			throw new ServerError("VendorId Cannot be changed once Parameter is created, delete the Parameter if required.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		if (params.data.name && params.data.name !== params.parameter.name) {
			const isValidParamName = await srvcParameterReadFirst({ where: { name: params.data.name, vendorId: params.parameter.vendorId } });
			if (isValidParamName) throw new ServerError("Parameter already exists with this Name and Vendor Id, these two combined need to be unique.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		let modData = params.data;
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
		const updatedParameter = await srvcParameterUpdate({ where: { id: params.parameter.id, organizationId: organizationId }, data: { ...modData } });

		serverLogger.info("Parameter Successfully Updated: " + updatedParameter.id, {
			documentId: updatedParameter.id,
			documentName: updatedParameter.name,
			operation: "UPDATE",
			context: { organizationId: updatedParameter.organizationId, vendorId: updatedParameter.vendorId, type: updatedParameter.type, value: updatedParameter.value },
		});

		return updatedParameter;
	} catch (err) {
		// handleError({err, shouldThrow: true});
		//! Unreachable - But required because typescript is dumb.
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
		data = {
			name: data.name,
			type: data.type,
			vendorId: data.vendorId,
			value: data.value,
			pinCount: data.pinCount,
			pinType: data.pinType,
		};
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
				throw new ServerError("Invalid Value Field. Parameter Type and Value type do not match.", ErrorCodes.INVALID_INPUT);
			}
			if (data.type === "ENUM" && !(data.value && Array.isArray(data.value)))
				throw new ServerError("Invalid Value Field. Parameter Type Enum needs to be sent as an Array of available variables. eg: [1,'b',true]", ErrorCodes.INVALID_INPUT);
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
				throw new ServerError(
					"Invalid Value Field. Parameter Type Float Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 1}", ErrorCodes.INVALID_INPUT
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
				throw new ServerError(
					"Invalid Value Field. Parameter Type Integer Range needs to be sent as an Object with minimumValue and maximumValue fields. eg: {minimumValue: 0, maximumValue: 100}", ErrorCodes.INVALID_INPUT
				);
			}
			modValue[data.type] = data.value;
		}
		modData.value = modValue;
		return modData;
	} catch (err) {
		// handleError({err, shouldThrow: true});
		//! Unreachable - But required because typescript is dumb.
		throw err;
	}
}
