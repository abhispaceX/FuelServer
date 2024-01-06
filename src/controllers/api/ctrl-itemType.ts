import { ItemType, Parameter, CommunicationPolicy } from "../../data/prisma/generated/mongoClient";
import { createThingType } from "../mqtt/ctr-iot-thing";
import {
	srvcItemTypeCreate,
	srvcItemTypeUpdate,
	srvcMessagingPolicyReadMany,
	srvcOrganizationReadById,
	srvcParameterCreate,
	srvcParameterReadById,
	srvcParameterReadFirst,
	srvcParameterReadManyById,
	srvcVendorReadById,
} from "../../data/services";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

import { MongoPrismaTransaction } from "../../data/services/index";
import { handleCacheData } from "../../middleware/caching/mw-cache";

type handleItemData = {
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

export async function handleItemTypeCreate(data: handleItemData) {
	try {
		const { vendor, organization, itemType } = await mongo.$transaction(async (transaction) => {
			const vendor = await srvcVendorReadById(data.vendorId);
			const organization = await srvcOrganizationReadById(data.organizationId);
			if (!vendor || !organization) throw new Error("Invalid VendorId or OrganizationId, review Ids");
			if (data.parameterIds && data.parameterIds.length > 0) {
				const parameters = await srvcParameterReadManyById(data.parameterIds);
				if (parameters.includes(null)) throw new Error("One or More of the Parameters does not exist.");
				const isCorrectVendor = parameters.every((val: any) => (val.vendorId === data.vendorId || val.vendorId === 'WAVEFUEL'));
				if (!isCorrectVendor) throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
			}
            const modParameterIds: string[] = await addBaseParameters(data.parameterIds, transaction)
			let modParameterObject: any = {connect:[]}
			modParameterIds.forEach((e: string) => {
				modParameterObject.connect.push({id: e})
			})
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
		serverLogger.info("ItemType Successfully Generated: " + itemType.id);
		return { itemType, thingType };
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

export async function handleItemTypeUpdate(itemType: ItemType&{CommunicationPolicies?: CommunicationPolicy[]}, data: handleItemData&{Parameters: {connect: {id: string}[], disconnect: {id: string}[]}}) {
	if (data.organizationId) throw new Error("Cannot change the Organization Id once created.");
	if (data.vendorId) throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
	if (data.parameterIds && data.parameterIds.length > 0) {
		const parameters = await srvcParameterReadManyById(data.parameterIds);
		if (parameters.includes(null)) throw new Error("One or More of the Parameters does not exist.");
		const isCorrectVendor = parameters.every((val: any) => (val.vendorId === itemType.vendorId || val.vendorId === 'WAVEFUEL'));
		if (!isCorrectVendor) throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");

		if(itemType.CommunicationPolicies?.length || 0 > 0){
			let messagingPolicies = await srvcMessagingPolicyReadMany({
				where: {
					CommunicationPolicy: {
						itemTypeId: itemType.id
					}
				}
			});
			let messagingPoliciesParameterIds: string[] = [];
			messagingPolicies.forEach((e: any) => {
				if(e.parameterIds) messagingPoliciesParameterIds = [...messagingPoliciesParameterIds, ...e.parameterIds];
			})
			messagingPoliciesParameterIds = [...new Set(messagingPoliciesParameterIds)]

			const validateParameterSet = async (itemTypeParams: string[], msgPolParams: string[]) => {
				let invalidParameters: Parameter[] = []
				for (let i = 0; i < msgPolParams.length; i++) {
				if (!itemTypeParams.includes(msgPolParams[i])) {
					let parameter: Parameter | null = await srvcParameterReadById(msgPolParams[i]);
					if(parameter) invalidParameters.push(parameter);
				}
				}
				return invalidParameters;
			} 
			let invalidParameters: Parameter[] = await validateParameterSet(data.parameterIds, messagingPoliciesParameterIds);
			if(invalidParameters.length > 0) {
				let invalidParamNames = invalidParameters.map(e => e?.name? e?.name : null)
				throw new Error(`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
			}
		}

		let connectParameter: any = []
		data.parameterIds.forEach((e: string) => {
			if(!itemType.parameterIds.includes(e)) {
				connectParameter.push({id: e})
			}
		});

		let disconnectParameter: any = []
		itemType.parameterIds.forEach((e: string) => {
			if(data.parameterIds && !data.parameterIds.includes(e)) {
				disconnectParameter.push({id: e})
			}
		});
		delete data.parameterIds;
		data.Parameters = {connect: connectParameter, disconnect: disconnectParameter};
	}
	const updatedItemType = await srvcItemTypeUpdate({
		where: { id: itemType.id },
		data: { ...data },
	});
    // function checkArrayDiff(newArr: any[], oldArr) {
    //     if (newArr.length !== oldArr.length) {
    //         return false;
    //       }
    //       for (let i = 0; i < newArr.length; i++) {
    //         if (!oldArr.includes(newArr[i])) {
    //           return false;
    //         }
    //       }
    //       return true;
    //     } 
    //if(!checkArrayDiff(updatedItemType.parameterIds, itemType.parameterIds)) {
    //     await deleteThingType(itemType.name)
    //     const organization = await srvcOrganizationReadById(itemType.organizationId);
    //     const vendor = await srvcVendorReadById(itemType.vendorId);
    //     const attributes = updatedItemType.Parameters.map((e: Record<string, any>) => {
	// 		return e.name;
	// 	});
    //     updateThing
    //     const thingType = await createThingType({
    //         thingTypeName: `${organization?.name}-${vendor?.name}-${itemType.name}`,
    //         description: itemType.description || "",
    //         tags: [
    //             { Key: "vendor", Value: itemType.vendorId },
    //             { Key: "organization", Value: itemType.organizationId },
    //         ],
    //         attributes: attributes,
    //     });   
    // }
 	return {updatedItemType};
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

export async function addBaseParameters(parameterIds: string[] | undefined, transaction: MongoPrismaTransaction) {
    if (!parameterIds) parameterIds = []; 
	let statusParam = await srvcParameterReadFirst(
		{ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL" } },
		transaction
	);
	let publishDataParam = await srvcParameterReadFirst(
		{ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL" } },
		transaction
	);
	let otaRequestActionId = await srvcParameterReadFirst(
		{ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL" } },
		transaction
	);
    let secretParam = await srvcParameterReadFirst(
		{ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL" } },
		transaction
	);
    if(!statusParam) {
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
                    pinType: "DIGITAL"
				},
			},
			transaction
		);
	}
    if(!publishDataParam) {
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
			transaction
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
			transaction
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
			transaction
		);
	}
    parameterIds.push(statusParam.id);
    parameterIds.push(otaRequestActionId.id);
    parameterIds.push(publishDataParam.id);
    parameterIds.push(secretParam.id);
    let respParams: any = [...new Set(parameterIds)];
    return respParams;
}