import { CommunicationPolicy, ItemType, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcCommunicationPolicyCache,
	srvcItemCache,
	srvcItemTypeCache,
	srvcItemTypeCreate,
	srvcItemTypeUpdate,
	srvcMessagingPolicyReadMany,
	srvcOrganizationCache,
	srvcOrganizationReadById,
	srvcParameterCache,
	srvcParameterCreate,
	srvcParameterReadById,
	srvcParameterReadFirst,
	srvcParameterReadManyById,
	srvcVendorCache,
	srvcVendorReadById,
} from "../../data/services";

import { MongoPrismaTransaction } from "../../data/services/index";
import { createThingType } from "../mqtt/ctr-iot-thing";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

type handleItemTypeData = {
	name: string;
	organizationId: string;
	vendorId: string;
	description?: string;
	parameterIds?: string[];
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

export async function handleItemTypeCreate(data: handleItemTypeData) {
	try {
		data = {
			name: data.name,
			organizationId: data.organizationId,
			vendorId: data.vendorId,
			description: data.description,
			parameterIds: data.parameterIds,
		};

		const { vendor, organization, itemType } = await mongo.$transaction(async (transaction) => {
			const vendor = await srvcVendorReadById(data.vendorId);
			const organization = await srvcOrganizationReadById(data.organizationId);
			if (!vendor || !organization) throw new Error("Invalid VendorId or OrganizationId, review Ids");
			if (data.parameterIds && data.parameterIds.length > 0) {
				const parameters = await srvcParameterReadManyById(data.parameterIds);
				if (parameters.includes(null)) throw new Error("One or More of the Parameters does not exist.");
				const isCorrectVendor = parameters.every((val: any) => val.vendorId === data.vendorId || val.vendorId === "WAVEFUEL");
				if (!isCorrectVendor) throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
			}
			const modParameterIds: string[] = await addBaseParameters({ parameterIds: data.parameterIds, transaction: transaction });
			let modParameterObject: any = { connect: [] };
			modParameterIds.forEach((e: string) => {
				modParameterObject.connect.push({ id: e });
			});
			const itemType = await srvcItemTypeCreate(
				{
					data: {
						name: data.name,
						organizationId: data.organizationId,
						vendorId: data.vendorId,
						description: data.description ? data.description : "",
						Parameters: modParameterObject,
					},
				},
				transaction
			);
			return { vendor, organization, itemType };
		});
		const thingType = await createThingType({
			thingTypeName: itemType.id,
			description: itemType.description || "",
		});

		srvcItemTypeCache([itemType]);
		srvcParameterCache(itemType.Parameters);
		srvcCommunicationPolicyCache(itemType.CommunicationPolicies);
		srvcItemCache(itemType.Items);
		srvcOrganizationCache([organization]);
		srvcVendorCache([vendor]);

		serverLogger.info("ItemType Successfully Generated: " + itemType.id);
		return { itemType, thingType };
	} catch (err) {
		throw err;
	}
}

export async function handleItemTypeCreateMany(data: handleItemTypeData[]) {
	try {
		let itemTypes = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleItemTypeData) => {
						e = {
							name: e.name,
							organizationId: e.organizationId,
							vendorId: e.vendorId,
							description: e.description,
							parameterIds: e.parameterIds,
						};

						const vendor = await srvcVendorReadById(e.vendorId);
						const organization = await srvcOrganizationReadById(e.organizationId);
						if (!vendor || !organization) throw new Error("Invalid VendorId or OrganizationId, review Ids");
						if (e.parameterIds && e.parameterIds.length > 0) {
							const parameters = await srvcParameterReadManyById(e.parameterIds);
							if (parameters.includes(null)) throw new Error("One or More of the Parameters does not exist.");
							const isCorrectVendor = parameters.every((val: any) => val.vendorId === e.vendorId || val.vendorId === "WAVEFUEL");
							if (!isCorrectVendor) throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
						}
						const modParameterIds: string[] = await addBaseParameters({ parameterIds: e.parameterIds, transaction: transaction });
						let modParameterObject: any = { connect: [] };
						modParameterIds.forEach((e: string) => {
							modParameterObject.connect.push({ id: e });
						});
						const itemType = await srvcItemTypeCreate(
							{
								data: {
									name: e.name,
									organizationId: e.organizationId,
									vendorId: e.vendorId,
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
						serverLogger.info("ItemType Successfully Generated: " + itemType.id);
						return { itemType, thingType };
					})
				);
				return resp.map((itemType) => {
					if (itemType.status === "rejected" && itemType.reason) {
						itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
					}
					return itemType;
				});
			},
			{ maxWait: 3000, timeout: 20000 }
		);

		itemTypes.map((itemType) => {
			if(itemType.status === "fulfilled") {
				srvcItemTypeCache([itemType.value.itemType]);
				srvcParameterCache(itemType.value.itemType.Parameters);
				srvcCommunicationPolicyCache(itemType.value.itemType.CommunicationPolicies);
				srvcItemCache(itemType.value.itemType.Items);
			}
		})

		return itemTypes;
	} catch (err) {
		throw err;
	}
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

export async function handleItemTypeUpdate(params: {
	itemType: ItemType & { CommunicationPolicies?: CommunicationPolicy[] };
	data: handleItemTypeData & { Parameters?: { connect: { id: string }[]; disconnect: { id: string }[] } };
}) {
	params.data = {
		name: params.data.name,
		organizationId: params.data.organizationId,
		vendorId: params.data.vendorId,
		description: params.data.description,
		parameterIds: params.data.parameterIds,
	};
	if (params.data.organizationId) throw new Error("Cannot change the Organization Id once created.");
	if (params.data.vendorId) throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
	if (params.data.parameterIds && params.data.parameterIds.length > 0) {
		const parameters = await srvcParameterReadManyById(params.data.parameterIds);
		if (parameters.includes(null)) throw new Error("One or More of the Parameters does not exist.");
		const isCorrectVendor = parameters.every((val: any) => val.vendorId === params.itemType.vendorId || val.vendorId === "WAVEFUEL");
		if (!isCorrectVendor) throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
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
			let invalidParameters: Parameter[] = await validateParameterSet(params.data.parameterIds, messagingPoliciesParameterIds);
			if (invalidParameters.length > 0) {
				let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
				throw new Error(
					`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`
				);
			}
		}

		let connectParameter: any = [];
		params.data.parameterIds.forEach((e: string) => {
			if (!params.itemType.parameterIds.includes(e)) {
				connectParameter.push({ id: e });
			}
		});

		let disconnectParameter: any = [];
		params.itemType.parameterIds.forEach((e: string) => {
			if (params.data.parameterIds && !params.data.parameterIds.includes(e)) {
				disconnectParameter.push({ id: e });
			}
		});
		delete params.data.parameterIds;
		params.data.Parameters = { connect: connectParameter, disconnect: disconnectParameter };
	}
	const updatedItemType = await srvcItemTypeUpdate({
		where: { id: params.itemType.id },
		data: { ...params.data },
	});

	return { updatedItemType };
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

export async function addBaseParameters(params: { parameterIds: string[] | undefined; transaction: MongoPrismaTransaction }) {
	if (!params.parameterIds) params.parameterIds = [];
	let statusParam = await srvcParameterReadFirst({ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL" } }, params.transaction);
	let publishDataParam = await srvcParameterReadFirst({ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL" } }, params.transaction);
	let otaRequestActionId = await srvcParameterReadFirst(
		{ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL" } },
		params.transaction
	);
	let secretParam = await srvcParameterReadFirst({ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL" } }, params.transaction);
	if (!statusParam) {
		statusParam = await srvcParameterCreate(
			{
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
					value: {
						JSON: "*",
					},
					vendorId: "WAVEFUEL",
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
					vendorId: "WAVEFUEL",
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
					vendorId: "WAVEFUEL",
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
