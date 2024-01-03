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

export async function handleItemTypeCreate(data: {name: string, organizationId: string, vendorId: string, description: string, parameterIds: string[]}) {
	try {
		const { vendor, organization, itemType } = await mongo.$transaction(async (transaction) => {
			const vendor = await srvcVendorReadById(data.vendorId);
			const organization = await srvcOrganizationReadById(data.organizationId);
			if (!vendor || !organization) throw new Error("Invalid VendorId or OrganizationId, review Ids");
			if (data.parameterIds && data.parameterIds.length > 0) {
				const parameters = await srvcParameterReadManyById(data.parameterIds);
				if (parameters.includes(null || undefined)) throw new Error("One or More of the Parameters does not exist.");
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

export async function handleItemTypeUpdate(itemType: ItemType&{CommunicationPolicies?: CommunicationPolicy[]}, data: any) {
	if (data.organizationId) throw new Error("Cannot change the Organization Id once created.");
	if (data.vendorId) throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
	if (data.parameterIds && data.parameterIds.length > 0) {
		const parameters = await srvcParameterReadManyById(data.parameterIds);
		if (parameters.includes(null) || parameters.includes(undefined)) throw new Error("One or More of the Parameters does not exist.");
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
					let parameter: Parameter = await srvcParameterReadById(msgPolParams[i]);
					invalidParameters.push(parameter);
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

export async function addBaseParameters(parameterIds: any, transaction: any) {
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