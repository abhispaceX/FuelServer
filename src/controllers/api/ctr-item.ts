import {
	$Enums,
	CommunicationPolicy,
	Device,
	Item,
	ItemConfigParameter,
	ItemConfiguration,
	ItemType,
	MessagingPolicy,
	Parameter,
} from "../../data/prisma/generated/mongoClient";
import {
	srvcCommunicationPolicyRead,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadFirst,
	srvcComponentCreate,
	srvcComponentCreateMany,
	srvcComponentDeleteMany,
	srvcComponentUpdateMany,
	srvcDeviceReadMany,
	srvcDeviceUpdate,
	srvcDeviceUpdateMany,
	srvcItemConfigParameterCreate,
	srvcItemConfigParameterReadById,
	srvcItemConfigParameterReadMany,
	srvcItemConfigurationCreate,
	srvcItemConfigurationDelete,
	srvcItemConfigurationRead,
	srvcItemConfigurationReadById,
	srvcItemConfigurationUpdate,
	srvcItemCreate,
	srvcItemTypeReadById,
	srvcItemUpdate,
	srvcParameterReadById,
	srvcVendorReadById,
} from "../../data/services";

import { Vendor } from "../../data/prisma/generated/postgresClient";
import { createThingGroup } from "../mqtt/ctr-iot-thing";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

export async function handleItemCreate(data: {
	name: string;
	communicationPolicyId: string;
	itemCode?: string;
	description?: string;
	image?: string;
	isSecure?: boolean;
	metadata?: Record<string, any>;
	tags?: { key: string; value: string }[];
	componentCount?: number;
	parameterConfiguration?: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
}) {
	try {
		const { item, itemConfiguration, itemParamConfigurations } = await mongo.$transaction(async (transaction) => {
			const communicationPolicy: (CommunicationPolicy & { ItemType?: ItemType; Messages?: MessagingPolicy[] }) | null =
				await srvcCommunicationPolicyReadFirst({
					where: { id: data.communicationPolicyId },
					include: { ItemType: true, Messages: true },
				});
			if (!communicationPolicy) throw new Error("Invalid CommunicationPolicy Id.");
			const itemTypeId = communicationPolicy.itemTypeId;
			const vendorId = communicationPolicy.ItemType?.vendorId;
			const modTags = data.tags
				? data.tags.map((e) => {
						return e.value;
				  })
				: [];
			if (!itemTypeId || !vendorId)
				throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
			let modData = {
				...data,
				vendorId: vendorId,
				itemTypeId: itemTypeId,
				tags: modTags,
				componentCount: undefined,
				parameterConfiguration: undefined,
			};
			const item = await srvcItemCreate(
				{
					data: modData,
				},
				transaction
			);
			if (data.componentCount && (data.componentCount < 1 || data.componentCount > 10))
				throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
			if (!data.componentCount) data["componentCount"] = 1;
			let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate(item, communicationPolicy, data, transaction);
			return { item, itemConfiguration, itemParamConfigurations };
		});
		const vendor: Vendor = await srvcVendorReadById(item.vendorId);
		const modTags = data.tags
			? data.tags.map((e, i) => {
					return { Key: `${e.key}`, Value: `${e.value}` };
			  })
			: [];
		const itemThingGroup = await createThingGroup({
			thingGroupName: `Item-${vendor.organizationId}-${vendor?.id}-${item.id}`,
			description: item.description || "",
			tags: modTags,
		});
		serverLogger.info("Item Successfully Generated: " + item.id);
		return { item, itemThingGroup };
	} catch (err) {
		throw err;
	}
}

export async function handleItemConfigCreate(
	item: Item,
	communicationPolicy: CommunicationPolicy & { ItemType?: ItemType; Messages?: MessagingPolicy[] },
	data: {
		componentCount?: number;
		parameterConfiguration?: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	},
	transaction?: any
) {
	const itemConfiguration = await srvcItemConfigurationCreate(
		{ data: { componentCount: data.componentCount ? data.componentCount : 1, itemId: item.id } },
		transaction
	);
	let itemParamConfigurations;
	if (itemConfiguration && communicationPolicy.isFirmwareControlled && data.parameterConfiguration) {
		itemParamConfigurations = await Promise.all(
			data.parameterConfiguration.map(async (e) => {
				if (e.parameterId && communicationPolicy.Messages && communicationPolicy.Messages.length > 0) {
					let communicationPolicyParameterIds: string[] = [];
					communicationPolicy?.Messages.forEach((e) => {
						if (e.parameterIds) communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
					});
					communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
					if (!communicationPolicyParameterIds.includes(e.parameterId))
						throw new Error("This Parameter cannot be associated with this Item");
					if (e.componentNumber) {
						let itemConfigurationComponentCount = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
						if (!(e.componentNumber >= 0 && e.componentNumber <= itemConfigurationComponentCount))
							throw new Error("Invalid Component Number, it may be greater than the provided Component Count or is an Invalid Value.");
						e.type = "COMPONENT";
					} else {
						e.type = "DEVICE";
					}
					return await srvcItemConfigParameterCreate({
						data: { ...e, itemConfigurationId: itemConfiguration.id },
					});
				}
			})
		);
	}
	return { itemConfiguration, itemParamConfigurations };
}

export async function handleItemUpdate(
	item: Item,
	data: {
		name?: string;
		communicationPolicyId?: string;
		itemCode?: string;
		description?: string;
		image?: string;
		isSecure?: boolean;
		metadata?: Record<string, any>;
		tags?: { key: string; value: string }[];
		componentCount?: number;
		parameterConfiguration?: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	}
) {
	try {
		const updatedItem = await mongo.$transaction(async (transaction) => {
			let itemConfiguration: (ItemConfiguration & { ItemConfigParameters?: ItemConfigParameter[] }) | null = await srvcItemConfigurationRead(
				{
					where: { itemId: item.id },
					include: { ItemConfigParameters: true },
				},
				transaction
			);
			const modTags = data.tags
				? data.tags.map((e) => {
						return e.value;
				  })
				: item.tags;
			let modData: any = {
				...data,
				tags: modTags,
				componentCount: undefined,
				parameterConfiguration: undefined,
			};
			if (!itemConfiguration)
				throw new Error("Invalid Item, Item has no associated Item Configuration. Something went wrong during the creation process.");
			if (data.communicationPolicyId && data.communicationPolicyId !== item.communicationPolicyId && data.parameterConfiguration) {
				const communicationPolicy = await srvcCommunicationPolicyReadById(data.communicationPolicyId);
				if (!communicationPolicy || !communicationPolicy.itemTypeId || !communicationPolicy.ItemType || !communicationPolicy.ItemType.id || !communicationPolicy.ItemType.vendorId) throw new Error("Invalid CommunicationPolicy");
				modData["itemTypeId"] = communicationPolicy.ItemType.id;
				modData["vendorId"] = communicationPolicy.ItemType.vendorId;
				if (itemConfiguration) await srvcItemConfigurationDelete({ where: { id: itemConfiguration.id } });
				let currentComponentCount = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
				let itemConfigData = {
					componentCount: data.componentCount ? data.componentCount : currentComponentCount,
					parameterConfiguration: data.parameterConfiguration,
				};
				const newItemConfig = await handleItemConfigCreate(item, communicationPolicy, itemConfigData, transaction);
				itemConfiguration = newItemConfig.itemConfiguration;
			}
			if (data.componentCount && data.componentCount !== itemConfiguration.componentCount) {
				if (data.componentCount < 1 || data.componentCount > 10)
					throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
				let itemDevices = await srvcDeviceReadMany({ where: { itemId: item.id }, select: { id: true } });
				if (itemDevices.length > 0) {
					const itemConfigurationComponentCount: number = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
					if (data.componentCount > itemConfigurationComponentCount) {
						let newComponentData: { deviceId: string; itemConfigurationId: string; componentNumber: number }[] = [];
						itemDevices.forEach((e) => {
							if (itemConfiguration && data.componentCount) {
								for (let i = itemConfigurationComponentCount + 1; i <= data.componentCount; i++) {
									newComponentData.push({ deviceId: e.id, itemConfigurationId: itemConfiguration.id, componentNumber: i });
								}
							}
						});
						await srvcComponentCreateMany({ data: newComponentData }, transaction);
					}
					if (data.componentCount < itemConfigurationComponentCount) {
						const itemConfigParameters = itemConfiguration.ItemConfigParameters ? itemConfiguration.ItemConfigParameters : [];
						const itemConfigParamIncluded = itemConfigParameters.every((e: any) => {
							let componentCount = data.componentCount ? data.componentCount : 1;
							if (e.componentNumber && componentCount < e.componentNumber) {
								return false;
							}
						});
						const deviceIds = itemDevices.map((e) => {
							return e.id;
						});
						if (!itemConfigParamIncluded) {
							throw new Error(
								"Invalid Component Count, Some Item Parameters are configured with Components. Remove this relation before modifying the Component Count."
							);
						} else {
							await srvcComponentDeleteMany(
								{ where: { deviceId: { in: deviceIds }, componentNumber: { gt: data.componentCount } } },
								transaction
							);
						}
					}
				}
			}
			const updatedItem = await srvcItemUpdate(
				{
					where: { id: item.id },
					data: modData,
				},
				transaction
			);
			return updatedItem;
		});
		return updatedItem;
	} catch (err) {
		throw err;
	}
}
