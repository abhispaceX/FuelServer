import { CommunicationPolicy, ItemType, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	CommunicationPolicyRelation,
	srvcItemTypeCache,
	srvcItemTypeCreate,
	srvcItemTypeUpdate,
	srvcMessagingPolicyReadMany,
	srvcParameterCreate,
	srvcParameterReadById,
	srvcParameterReadFirst,
	srvcParameterReadManyById,
	srvcVendorReadById,
} from "../../data/services";

import { MongoPrismaTransaction } from "../../data/services/index";
import { createThingType } from "../mqtt/ctrl-iot-thing";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";

type handleItemTypeData = {
	name: string;
	vendorId: string;
	description?: string;
	parameterIds?: string[];
};

type handleItemTypeUpdateData = {
	name: string;
	vendorId: string;
	description?: string;
	parameterIds?: string[] | { push?: string[]; pop?: string[] };
};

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

export async function handleItemTypeCreate(data: handleItemTypeData, organizationId: string) {
	try {
		data = {
			name: data.name,
			vendorId: data.vendorId,
			description: data.description,
			parameterIds: data.parameterIds,
		};

		const { vendor, itemType } = await mongo.$transaction(
			async (transaction) => {
				const vendor = await srvcVendorReadById(data.vendorId);
				if (!vendor) throw new ServerError("Invalid VendorId, Vendor doesnt exist", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (data.parameterIds && data.parameterIds.length > 0) {
					const parameters = await srvcParameterReadManyById(data.parameterIds);
					if (parameters.includes(null))
						throw new ServerError("One or More of the Parameters does not exist.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					const isCorrectVendor = parameters.every((val: any) => val.vendorId === data.vendorId || val.vendorId === "WAVEFUEL");
					if (!isCorrectVendor)
						throw new ServerError(
							"Invalid Parameters, Parameter is not associated with this Vendor.",
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
				}
				const modParameterIds: string[] = await addBaseParameters({
					parameterIds: data.parameterIds,
					vendorId: vendor.id,
					organizationId: organizationId,
					transaction: transaction,
				});
				let modParameterObject: any = { connect: [] };
				modParameterIds.forEach((e: string) => {
					modParameterObject.connect.push({ id: e });
				});
				const itemType = await srvcItemTypeCreate(
					{
						data: {
							name: data.name,
							vendorId: data.vendorId,
							organizationId: organizationId,
							description: data.description ? data.description : "",
							Parameters: modParameterObject,
						},
					},
					transaction
				);
				return { vendor, itemType };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		const thingType = await createThingType({
			thingTypeName: itemType.id,
			description: itemType.description || "",
		});

		srvcItemTypeCache({ itemType: itemType, vendor: vendor }, "CREATE");

		serverLogger.info("ItemType Successfully Generated: " + itemType.id, {
			documentId: itemType.id,
			documentName: itemType.name,
			operation: "CREATE",
			context: { organizationId: itemType.organizationId, vendorId: itemType.vendorId },
		});
		return { itemType, vendor };
	} catch (err) {
		throw err;
	}
}

export async function handleItemTypeCreateMany(data: handleItemTypeData[], organizationId: string): Promise<any> {
	return new Promise(async (resolve, reject) => {
		try {
			let itemTypes = await mongo.$transaction(
				async (transaction) => {
					try {
						let resp = await Promise.allSettled(
							data.map(async (e: handleItemTypeData) => {
								e = {
									name: e.name,
									vendorId: e.vendorId,
									description: e.description,
									parameterIds: e.parameterIds,
								};

								const vendor = await srvcVendorReadById(e.vendorId);
								if (!vendor) throw new ServerError("Invalid VendorId, Vendor does not exist", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
								if (e.parameterIds && e.parameterIds.length > 0) {
									const parameters = await srvcParameterReadManyById(e.parameterIds);
									if (parameters.includes(null))
										throw new ServerError("One or More of the Parameters does not exist.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
									const isCorrectVendor = parameters.every((val: any) => val.vendorId === e.vendorId || val.vendorId === "WAVEFUEL");
									if (!isCorrectVendor)
										throw new ServerError(
											"Invalid Parameters, Parameter is not associated with this Vendor.",
											ErrorCodes.FAILED_TO_CREATE_DOCUMENT
										);
								}
								const modParameterIds: string[] = await addBaseParameters({
									parameterIds: e.parameterIds,
									vendorId: vendor.id,
									organizationId: organizationId,
									transaction: transaction,
								});
								let modParameterObject: any = { connect: [] };
								modParameterIds.forEach((e: string) => {
									modParameterObject.connect.push({ id: e });
								});
								const itemType = await srvcItemTypeCreate(
									{
										data: {
											name: e.name,
											vendorId: e.vendorId,
											organizationId: organizationId,
											description: e.description ? e.description : "",
											Parameters: modParameterObject,
										},
									},
									transaction
								);
								const thingType = await createThingType({
									thingTypeName: itemType.id,
									description: itemType.description || "",
								});
								serverLogger.info("ItemType Successfully Generated: " + itemType.id, {
									documentId: itemType.id,
									documentName: itemType.name,
									operation: "CREATE",
									context: { organizationId: itemType.organizationId, vendorId: itemType.vendorId },
								});
								return { itemType, vendor, thingType };
							})
						);
						return resp.map((itemType) => {
							if (itemType.status === "rejected" && itemType.reason) {
								itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
							}
							return itemType;
						});
					}
					catch (err) {
						reject(err);
					}
				},
				{ maxWait: 3000, timeout: 10000 }
			);
			itemTypes?.map((itemType) => {
				if (itemType.status === "fulfilled") {
					srvcItemTypeCache({ itemType: itemType.value.itemType }, "CREATE_MANY");
				}
			});
			resolve(itemTypes);
		} catch (err) {
			reject(err)
		}
	})
}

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

export async function handleItemTypeUpdate(
	params: {
		itemType: ItemType & { CommunicationPolicies?: CommunicationPolicyRelation[] };
		data: handleItemTypeUpdateData & { Parameters?: { connect: { id: string }[]; disconnect: { id: string }[] } };
	},
	organizationId: string
) {
	params.data = {
		name: params.data.name,
		vendorId: params.data.vendorId,
		description: params.data.description,
		parameterIds: params.data.parameterIds,
	};
	if (params.data.vendorId !== undefined && params.data.vendorId !== null)
		throw new ServerError(
			"Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.",
			ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
		);
	let parameterIds: string[] = [...params.itemType.parameterIds];
	if (!(params.data.parameterIds instanceof Array)) {
		if (params.data.parameterIds && params.data.parameterIds.push) {
			params.data.parameterIds.push.forEach((e: string) => {
				if (!parameterIds.includes(e)) {
					parameterIds.push(e);
				}
			});
		}
		if (params?.data?.parameterIds?.pop) {
			params.data.parameterIds.pop.forEach((e: string) => {
				if (parameterIds.includes(e)) {
					let index = parameterIds.indexOf(e);
					parameterIds.splice(index, 1);
				}
			});
		}
	} else {
		parameterIds = params.data.parameterIds;
	}
	if (parameterIds && parameterIds.length > 0) {
		const parameters = await srvcParameterReadManyById(parameterIds);
		if (parameters.includes(null)) throw new ServerError("One or More of the Parameters does not exist.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		const isCorrectVendor = parameters.every((val: any) => val.vendorId === params.itemType.vendorId || val.vendorId === "WAVEFUEL");
		if (!isCorrectVendor)
			throw new ServerError("Invalid Parameters, Parameter is not associated with this Vendor.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (params.itemType.CommunicationPolicies?.length || 0 > 0) {
			let messagingPolicies = await srvcMessagingPolicyReadMany({
				where: {
					CommunicationPolicy: {
						itemTypeId: params.itemType.id,
					},
				},
			});

			let messagingPoliciesParameterIds: string[] = [];
			if (messagingPolicies) {
				messagingPolicies.forEach((e: any) => {
					if (e.parameterIds) messagingPoliciesParameterIds = [...messagingPoliciesParameterIds, ...e.parameterIds];
				});
			}
			messagingPoliciesParameterIds = [...new Set(messagingPoliciesParameterIds)];

			const validateParameterSet = async (itemTypeParams: string[], msgPolParams: string[]) => {
				let invalidParameters: Parameter[] = [];
				for (let i = 0; i < msgPolParams.length; i++) {
					if (!itemTypeParams.includes(msgPolParams[i])) {
						let parameter = await srvcParameterReadById(msgPolParams[i]);
						if (parameter) invalidParameters.push(parameter);
					}
				}
				return invalidParameters;
			};
			let invalidParameters: Parameter[] = await validateParameterSet(parameterIds, messagingPoliciesParameterIds);
			if (invalidParameters.length > 0) {
				let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
				throw new ServerError(
					`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`,
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
		}

		let connectParameter: any = [];
		let disconnectParameter: any = [];
		parameterIds.forEach((e: string) => {
			if (!params.itemType.parameterIds.includes(e)) {
				connectParameter.push({ id: e });
			}
		});

		params.itemType.parameterIds.forEach((e: string) => {
			if (parameterIds && !parameterIds.includes(e)) {
				disconnectParameter.push({ id: e });
			}
		});

		delete params.data.parameterIds;
		params.data.Parameters = { connect: connectParameter, disconnect: disconnectParameter };
	}
	const updatedItemType = await srvcItemTypeUpdate({
		where: { id: params.itemType.id, organizationId: organizationId },
		data: { ...params.data },
	});

	serverLogger.info("ItemType Successfully Updated: " + updatedItemType.id, {
		documentId: updatedItemType.id,
		documentName: updatedItemType.name,
		operation: "UPDATE",
		context: { organizationId: updatedItemType.organizationId, vendorId: updatedItemType.vendorId },
	});

	return updatedItemType;
}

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

export async function addBaseParameters(params: {
	parameterIds: string[] | undefined;
	vendorId: string;
	organizationId: string;
	transaction: MongoPrismaTransaction;
}) {
	if (!params.parameterIds) params.parameterIds = [];
	let statusParam = await srvcParameterReadFirst({ where: { name: "status", type: "BOOLEAN", vendorId: params.vendorId } }, params.transaction);
	let publishDataParam = await srvcParameterReadFirst({ where: { name: "data", type: "JSON", vendorId: params.vendorId } }, params.transaction);
	let otaRequestActionId = await srvcParameterReadFirst(
		{ where: { name: "otaActionIdRequest", type: "STRING", vendorId: params.vendorId } },
		params.transaction
	);
	let secretParam = await srvcParameterReadFirst({ where: { name: "secret", type: "STRING", vendorId: params.vendorId } }, params.transaction);
	if (!statusParam) {
		statusParam = await srvcParameterCreate(
			{
				data: {
					name: "status",
					type: "BOOLEAN",
					vendorId: params.vendorId,
					organizationId: params.organizationId,
					value: {
						BOOLEAN: "*",
					},
					pinCount: 1,
					pinType: "DIGITAL",
				},
			},
			params.transaction
		);
	}
	if (!publishDataParam) {
		publishDataParam = await srvcParameterCreate(
			{
				data: {
					name: "data",
					type: "JSON",
					vendorId: params.vendorId,
					organizationId: params.organizationId,
					value: {
						JSON: "*",
					},
				},
			},
			params.transaction
		);
	}
	if (!otaRequestActionId) {
		otaRequestActionId = await srvcParameterCreate(
			{
				data: {
					name: "otaActionIdRequest",
					type: "STRING",
					value: {
						STRING: "*",
					},
					vendorId: params.vendorId,
					organizationId: params.organizationId,
				},
			},
			params.transaction
		);
	}
	if (!secretParam) {
		secretParam = await srvcParameterCreate(
			{
				data: {
					name: "secret",
					type: "STRING",
					value: {
						STRING: "*",
					},
					vendorId: params.vendorId,
					organizationId: params.organizationId,
				},
			},
			params.transaction
		);
	}
	params.parameterIds.push(statusParam.id);
	params.parameterIds.push(otaRequestActionId.id);
	params.parameterIds.push(publishDataParam.id);
	params.parameterIds.push(secretParam.id);
	let respParams: any = [...new Set(params.parameterIds)];
	return respParams;
}
