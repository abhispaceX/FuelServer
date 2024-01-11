import {
	$Enums,
	CommunicationPolicy,
	ConnectionPolicy,
	Item,
	ItemConfigParameter,
	ItemConfiguration,
	ItemType,
	MessagingPolicy,
	Parameter,
} from "../../data/prisma/generated/mongoClient";
import {
	MongoPrismaTransaction,
	srvcCommunicationPolicyCacheByObject,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadFirst,
	srvcComponentCacheByObject,
	srvcComponentCreateMany,
	srvcComponentDeleteMany,
	srvcDeviceCacheByObject,
	srvcItemCache,
	srvcItemCacheByObject,
	srvcItemConfigParameterCacheByObject,
	srvcItemConfigParameterCreate,
	srvcItemConfigurationCacheByObject,
	srvcItemConfigurationCreate,
	srvcItemConfigurationDelete,
	srvcItemConfigurationReadById,
	srvcItemCreate,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcItemTypeCacheByObject,
	srvcItemUpdate,
	srvcParameterCacheById,
	srvcParameterCacheByObject,
	srvcTransactionCacheByObject,
	srvcVendorReadById,
} from "../../data/services";
import { createThingGroup, deleteThingGroup } from "../mqtt/ctr-iot-thing";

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
		data = {
			name: data.name,
			communicationPolicyId: data.communicationPolicyId,
			itemCode: data.itemCode,
			description: data.description,
			image: data.image,
			isSecure: data.isSecure,
			metadata: data.metadata,
			tags: data.tags,
			componentCount: data.componentCount,
			parameterConfiguration: data.parameterConfiguration,
		};
		const { item, itemConfiguration, itemParamConfigurations } = await mongo.$transaction(async (transaction) => {
			const communicationPolicy:
				| (CommunicationPolicy & { ItemType?: ItemType | null } & { Messages?: MessagingPolicy[] } & {
						ConnectionPolicies?: ConnectionPolicy[];
				  } & { Items?: Item[] })
				| null = await srvcCommunicationPolicyReadFirst(
				{
					where: { id: data.communicationPolicyId },
					include: { ItemType: true, Messages: true },
				},
				transaction
			);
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
				name: data.name,
				communicationPolicyId: data.communicationPolicyId,
				itemCode: data.itemCode,
				description: data.description,
				image: data.image,
				isSecure: data.isSecure,
				metadata: data.metadata,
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
			let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({ item, communicationPolicy, data, transaction });
			return { item, itemConfiguration, itemParamConfigurations };
		});
		const vendor = await srvcVendorReadById(item.vendorId);
		if (!vendor) throw new Error("Invalid Vendor Id Found, Problem when creating Item.");
		const modTags = data.tags
			? data.tags.map((e, i) => {
					return { Key: `${e.key}`, Value: `${e.value}` };
			  })
			: [];
		const itemThingGroup = await createThingGroup({
			thingGroupName: `${item.id}`,
			description: item.description || "",
			tags: modTags,
			attributes: {
				communicationPolicyId: item.communicationPolicyId,
				itemTypeId: item.itemTypeId,
				vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
			},
		});
		serverLogger.info("Item Successfully Generated: " + item.id);

		srvcItemCache({ item: item, itemConfiguration: itemConfiguration, itemParamConfigurations: itemParamConfigurations }, "CREATE");
		srvcItemCacheByObject([item]);
		srvcItemConfigurationCacheByObject([itemConfiguration]);
		srvcItemTypeCacheByObject([item.ItemType]);
		srvcDeviceCacheByObject(item.Devices);
		srvcCommunicationPolicyCacheByObject([item.CommunicationPolicy]);
		if (itemParamConfigurations) {
			srvcItemConfigParameterCacheByObject(itemParamConfigurations);
			itemParamConfigurations.map((itemParamConfiguration: any) => {
				srvcParameterCacheByObject([itemParamConfiguration.Parameter]);
			});
		}

		return { item, itemThingGroup };
	} catch (err) {
		throw err;
	}
}

export async function handleItemCreateMany(
	data: {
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
	}[]
) {
	try {
		let items = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(
						async (_item: {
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
						}) => {
							_item = {
								name: _item.name,
								communicationPolicyId: _item.communicationPolicyId,
								itemCode: _item.itemCode,
								description: _item.description,
								image: _item.image,
								isSecure: _item.isSecure,
								metadata: _item.metadata,
								tags: _item.tags,
								componentCount: _item.componentCount,
								parameterConfiguration: _item.parameterConfiguration,
							};
							const communicationPolicy:
								| (CommunicationPolicy & { ItemType?: ItemType | null } & { Messages?: MessagingPolicy[] } & {
										ConnectionPolicies?: ConnectionPolicy[];
								  } & { Items?: Item[] })
								| null = await srvcCommunicationPolicyReadFirst(
								{
									where: { id: _item.communicationPolicyId },
									include: { ItemType: true, Messages: true },
								},
								transaction
							);
							if (!communicationPolicy) {
								throw new Error("Invalid CommunicationPolicy Id.");
							}
							const itemTypeId = communicationPolicy.itemTypeId;
							const vendorId = communicationPolicy.ItemType?.vendorId;
							const modTags = _item.tags
								? _item.tags.map((e) => {
										return e.value;
								  })
								: [];
							if (!itemTypeId || !vendorId) {
								throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
							}
							let modData = {
								name: _item.name,
								communicationPolicyId: _item.communicationPolicyId,
								itemCode: _item.itemCode,
								description: _item.description,
								image: _item.image,
								isSecure: _item.isSecure,
								metadata: _item.metadata,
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
							if (_item.componentCount && (_item.componentCount < 1 || _item.componentCount > 10))
								throw new Error(
									"Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten."
								);
							if (!_item.componentCount) _item["componentCount"] = 1;
							await handleItemConfigCreate({
								item,
								communicationPolicy,
								data: {
									componentCount: _item.componentCount,
									parameterConfiguration: _item.parameterConfiguration,
								},
								transaction,
							});

							const vendor = await srvcVendorReadById(item.vendorId);
							if (!vendor) throw new Error("Invalid Vendor Id Found, Problem when creating Item.");
							const _modTags = _item.tags
								? _item.tags.map((e, i) => {
										return { Key: `${e.key}`, Value: `${e.value}` };
								  })
								: [];
							const itemThingGroup = await createThingGroup({
								thingGroupName: `${item.id}`,
								description: item.description || "",
								tags: _modTags,
								attributes: {
									communicationPolicyId: item.communicationPolicyId,
									itemTypeId: item.itemTypeId,
									vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
								},
							});
							serverLogger.info("Item Successfully Generated: " + item.id);
							return { item, itemThingGroup };
						}
					)
				);
				return resp.map((itemType) => {
					if (itemType.status === "rejected" && itemType.reason) {
						itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
					}
					return itemType;
				});
			},
			{ maxWait: 3000, timeout: 40000 }
		);

		items.map((item) => {
			if (item.status === "fulfilled") {
				srvcItemCache({ item: item.value.item }, "CREATE_MANY");
				srvcItemCacheByObject([item.value.item]);
				srvcItemConfigurationCacheByObject([item.value.item.ItemConfiguration]);
				srvcItemTypeCacheByObject([item.value.item.ItemType]);
				srvcDeviceCacheByObject(item.value.item.Devices);
				srvcCommunicationPolicyCacheByObject([item.value.item.CommunicationPolicy]);
			}
		});

		return items;
	} catch (err) {
		throw err;
	}
}

export async function handleItemConfigCreate(params: {
	item: Item;
	communicationPolicy: CommunicationPolicy & { ItemType?: ItemType | null; Messages?: MessagingPolicy[] };
	data: {
		componentCount?: number;
		parameterConfiguration?: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	};
	transaction?: any;
}) {
	params.data = {
		componentCount: params.data.componentCount,
		parameterConfiguration: params.data.parameterConfiguration,
	};
	const itemConfiguration = await srvcItemConfigurationCreate(
		{ data: { componentCount: params.data.componentCount ? params.data.componentCount : 1, itemId: params.item.id } },
		params.transaction
	);
	let itemParamConfigurations;
	if (itemConfiguration && params.communicationPolicy.isFirmwareControlled && params.data.parameterConfiguration) {
		itemParamConfigurations = await Promise.all(
			params.data.parameterConfiguration.map(async (e) => {
				if (e.parameterId && params.communicationPolicy.Messages && params.communicationPolicy.Messages.length > 0) {
					let communicationPolicyParameterIds: string[] = [];
					params.communicationPolicy?.Messages.forEach((e) => {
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
					return await srvcItemConfigParameterCreate(
						{
							data: { ...e, itemConfigurationId: itemConfiguration.id },
						},
						params.transaction
					);
				}
			})
		);
	}
	return { itemConfiguration, itemParamConfigurations };
}

export async function handleItemUpdate(params: {
	item: srvcItemReadByIdType;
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
	};
}) {
	try {
		params.data = {
			name: params.data.name,
			communicationPolicyId: params.data.communicationPolicyId,
			itemCode: params.data.itemCode,
			description: params.data.description,
			image: params.data.image,
			isSecure: params.data.isSecure,
			metadata: params.data.metadata,
			tags: params.data.tags,
			componentCount: params.data.componentCount,
			parameterConfiguration: params.data.parameterConfiguration,
		};
		const { updatedItem, newThingGroup, components, itemConfiguration } = await mongo.$transaction(async (transaction) => {
			let newThingGroup: any, components: any;
			let itemConfiguration: (ItemConfiguration & { ItemConfigParameters: ItemConfigParameter[] }) | null = await srvcItemConfigurationReadById(
				params.item!.ItemConfiguration!.id
			);
			if (!itemConfiguration) throw new Error("Invalid Item Configuration, Something went wrong when creating Item.");
			const modTags = params.data.tags
				? params.data.tags.map((e) => {
						return e.value;
				  })
				: params!.item!.tags;
			let modData: any = {
				...params.data,
				tags: modTags,
				componentCount: undefined,
				parameterConfiguration: undefined,
				id: undefined,
			};
			if (params.data.communicationPolicyId && !params.data.parameterConfiguration)
				throw new Error("To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.");
			if (!params.data.communicationPolicyId && params.data.parameterConfiguration) {
				let contextData = { componentCount: params.data.componentCount, parameterConfiguration: params.data.parameterConfiguration };
				let newItemConfig = await handleItemParameterConfigurationUpdate({
					item: params.item,
					itemConfiguration,
					communicationPolicy: params.item!.CommunicationPolicy,
					data: contextData,
					transaction,
				});
				itemConfiguration = newItemConfig.itemConfiguration;
			}
			if (
				params.data.communicationPolicyId &&
				params.data.parameterConfiguration &&
				params.data.communicationPolicyId !== params.item!.communicationPolicyId
			) {
				let contextData = {
					communicationPolicyId: params.data.communicationPolicyId,
					componentCount: params.data.componentCount,
					parameterConfiguration: params.data.parameterConfiguration,
				};
				let { communicationPolicy, itemThingGroup, newItemConfiguration } = await handleItemCommunicationPolicyUpdate({
					item: params.item,
					itemConfiguration,
					data: contextData,
					transaction,
				});
				itemConfiguration = newItemConfiguration.itemConfiguration;
				newThingGroup = itemThingGroup;
			}
			if (params.data.componentCount && params.data.componentCount !== itemConfiguration.componentCount) {
				let contextData = {
					componentCount: params.data.componentCount,
					parameterConfiguration: params.data.parameterConfiguration,
				};
				components = await handleItemComponentCountUpdate({ item: params.item!, itemConfiguration, data: contextData, transaction });
			}
			const updatedItem = await srvcItemUpdate(
				{
					where: { id: params.item!.id },
					data: modData,
				},
				transaction
			);
			return { updatedItem, newThingGroup, components, itemConfiguration };
		});

		srvcItemCache({ item: updatedItem, itemConfiguration: itemConfiguration, components: components }, "CREATE");
		srvcItemCacheByObject([updatedItem]);
		srvcItemConfigurationCacheByObject([itemConfiguration]);
		srvcItemConfigParameterCacheByObject(itemConfiguration.ItemConfigParameters);
		srvcItemTypeCacheByObject([updatedItem.ItemType]);
		srvcDeviceCacheByObject(updatedItem.Devices);
		srvcCommunicationPolicyCacheByObject([updatedItem.CommunicationPolicy]);
		srvcComponentCacheByObject(components);
		if (components) {
			components.map((component: any) => {
				srvcTransactionCacheByObject(component.Transactions);
			});
		}
		if (itemConfiguration.ItemConfigParameters) {
			itemConfiguration.ItemConfigParameters.map((itemParamConfiguration: any) => {
				srvcParameterCacheById([itemParamConfiguration.parameterId]);
			});
		}

		return { updatedItem, thingGroup: newThingGroup, components };
	} catch (err) {
		throw err;
	}
}

export async function handleItemUpdateMany(params: {
	data: {
		id: string;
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
	}[];
}) {
	try {
		let items = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (_item: {
							id: string;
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
						}) => {
							let item = await srvcItemReadById(_item.id);
							if (!item) throw new Error("Could not find the specified Item. Check your url parameters.");
							_item = {
								id: _item.id,
								name: _item.name,
								communicationPolicyId: _item.communicationPolicyId,
								itemCode: _item.itemCode,
								description: _item.description,
								image: _item.image,
								isSecure: _item.isSecure,
								metadata: _item.metadata,
								tags: _item.tags,
								componentCount: _item.componentCount,
								parameterConfiguration: _item.parameterConfiguration,
							};
							let newThingGroup: any, components: any;
							let itemConfiguration: (ItemConfiguration & { ItemConfigParameters: ItemConfigParameter[] }) | null =
								await srvcItemConfigurationReadById(item!.ItemConfiguration!.id);
							let newItemConfig: any = null;
							if (!itemConfiguration) throw new Error("Invalid Item Configuration, Something went wrong when creating Item.");
							const modTags = _item.tags
								? _item.tags.map((e) => {
										return e.value;
								  })
								: item!.tags;
							let modData: any = {
								..._item,
								tags: modTags,
								componentCount: undefined,
								parameterConfiguration: undefined,
								id: undefined,
							};
							if (_item.communicationPolicyId && !_item.parameterConfiguration)
								throw new Error(
									"To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request."
								);
							if (!_item.communicationPolicyId && _item.parameterConfiguration) {
								let contextData = { componentCount: _item.componentCount, parameterConfiguration: _item.parameterConfiguration };
								let newItemConfiguration = await handleItemParameterConfigurationUpdate({
									item: item,
									itemConfiguration,
									communicationPolicy: item!.CommunicationPolicy,
									data: contextData,
									transaction: transaction,
								});
								newItemConfig = newItemConfiguration.itemConfiguration;
							}
							if (
								_item.communicationPolicyId &&
								_item.parameterConfiguration &&
								_item.communicationPolicyId !== item!.communicationPolicyId
							) {
								let contextData = {
									communicationPolicyId: _item.communicationPolicyId,
									componentCount: _item.componentCount,
									parameterConfiguration: _item.parameterConfiguration,
								};
								let { communicationPolicy, itemThingGroup, newItemConfiguration } = await handleItemCommunicationPolicyUpdate({
									item: item,
									itemConfiguration,
									data: contextData,
									transaction: transaction,
								});
								newItemConfig = newItemConfiguration.itemConfiguration;
								newThingGroup = itemThingGroup;
							}
							if (_item.componentCount && _item.componentCount !== itemConfiguration.componentCount) {
								let contextData = {
									componentCount: _item.componentCount,
									parameterConfiguration: _item.parameterConfiguration,
								};
								components = await handleItemComponentCountUpdate({
									item: item!,
									itemConfiguration,
									data: contextData,
									transaction: transaction,
								});
							}
							const updatedItem = await srvcItemUpdate(
								{
									where: { id: item!.id },
									data: modData,
								},
								transaction
							);
							return { updatedItem, thingGroup: newThingGroup, components, itemConfiguration, newItemConfig };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 600000 }
		);
		items.map((item) => {
			if (item.status === "fulfilled") {
				srvcItemCache(
					{ item: item.value.updatedItem, itemConfiguration: item.value.itemConfiguration, components: item.value.components },
					"UPDATE_MANY"
				);
				srvcItemCacheByObject([item.value.updatedItem]);
				srvcItemConfigurationCacheByObject([item.value.newItemConfig]);
				srvcItemConfigurationCacheByObject([item.value.itemConfiguration]);
				srvcItemConfigParameterCacheByObject(item.value.itemConfiguration.ItemConfigParameters);
				srvcItemConfigParameterCacheByObject(item.value.newItemConfig.ItemConfigParameters);
				srvcItemTypeCacheByObject([item.value.updatedItem.ItemType]);
				srvcDeviceCacheByObject(item.value.updatedItem.Devices);
				srvcCommunicationPolicyCacheByObject([item.value.updatedItem.CommunicationPolicy]);
				srvcComponentCacheByObject(item.value.components);
				if (item.value.components) {
					item.value.components.map((component: any) => {
						srvcTransactionCacheByObject(component.Transactions);
					});
				}
				if (item.value.itemConfiguration.ItemConfigParameters) {
					item.value.itemConfiguration.ItemConfigParameters.map((itemParamConfiguration: any) => {
						srvcParameterCacheById([itemParamConfiguration.parameterId]);
					});
				}
				item.value.itemConfiguration = item.value.newItemConfig;
				delete item.value.newItemConfig;
			}
			if (item.status === "rejected" && item.reason) {
				item.reason = { message: item.reason.message, stack: item.reason.stack };
			}
			return item;
		});
		return items;
	} catch (err) {
		throw err;
	}
}

async function handleItemCommunicationPolicyUpdate(params: {
	item: srvcItemReadByIdType;
	itemConfiguration: ItemConfiguration;
	data: {
		communicationPolicyId: string;
		componentCount?: number;
		parameterConfiguration: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	};
	tags?: { Key: string; Value: string }[];
	transaction?: any;
}) {
	try {
		params.data = {
			communicationPolicyId: params.data.communicationPolicyId,
			parameterConfiguration: params.data.parameterConfiguration,
			componentCount: params.data.componentCount,
		};
		if (params.item!.Devices && params.item!.Devices.length > 0)
			throw new Error(
				"Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications."
			);
		const communicationPolicy = await srvcCommunicationPolicyReadById(params.data.communicationPolicyId);
		if (
			!communicationPolicy ||
			!communicationPolicy.itemTypeId ||
			!communicationPolicy.ItemType ||
			!communicationPolicy.ItemType.id ||
			!communicationPolicy.ItemType.vendorId
		)
			throw new Error("Invalid CommunicationPolicy");
		const newItemTypeId = communicationPolicy.ItemType.id;
		const newVendorId = communicationPolicy.ItemType.vendorId;
		let newItemConfiguration = await handleItemParameterConfigurationUpdate({
			item: params.item,
			itemConfiguration: params.itemConfiguration,
			communicationPolicy: communicationPolicy,
			data: params.data,
		});
		let newVendor = await srvcVendorReadById(newVendorId);
		let oldVendor = await srvcVendorReadById(params.item!.ItemType.vendorId);
		if (!oldVendor || !newVendor) throw new Error("Invalid Vendor Id Found, Problem When Updating Items Communication Policy");
		await deleteThingGroup(`${params.item?.id}`);
		const itemThingGroup = await createThingGroup({
			thingGroupName: `${params.item?.id}`,
			description: params.item?.description || "",
			tags: params.tags ? params.tags : [{ Key: "name", Value: params.item!.name }],
			attributes: {
				communicationPolicyId: params.item!.communicationPolicyId,
				itemTypeId: params.item!.itemTypeId,
				vendorId: params.item!.ItemType.vendorId,
			},
		});
		return { communicationPolicy, newItemConfiguration, itemThingGroup };
	} catch (err) {
		throw err;
	}
}

async function handleItemParameterConfigurationUpdate(params: {
	item: srvcItemReadByIdType;
	itemConfiguration: ItemConfiguration;
	communicationPolicy: CommunicationPolicy;
	data: {
		componentCount?: number;
		parameterConfiguration: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	};
	transaction?: any;
}) {
	try {
		params.data = {
			parameterConfiguration: params.data.parameterConfiguration,
			componentCount: params.data.componentCount,
		};
		if (params.item!.Devices && params.item!.Devices.length > 0)
			throw new Error(
				"Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications."
			);
		let currentComponentCount = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
		let newItemConfigData = {
			componentCount: params.data.componentCount ? params.data.componentCount : currentComponentCount,
			parameterConfiguration: params.data.parameterConfiguration,
		};
		if (params.itemConfiguration && params.itemConfiguration.id)
			await srvcItemConfigurationDelete({ where: { id: params.itemConfiguration.id } }, params.transaction);
		const newItemConfig = await handleItemConfigCreate({
			item: params.item!,
			communicationPolicy: params.communicationPolicy,
			data: newItemConfigData,
			transaction: params.transaction,
		});
		return newItemConfig;
	} catch (err) {
		throw err;
	}
}

async function handleItemComponentCountUpdate(params: {
	item: srvcItemReadByIdType;
	itemConfiguration: ItemConfiguration & { ItemConfigParameters?: ItemConfigParameter[] };
	data: {
		componentCount?: number;
		parameterConfiguration?: { parameterId: string; pins: string[]; type: $Enums.ParameterType; componentNumber?: number }[];
	};
	transaction: any;
}) {
	params.data = {
		componentCount: params.data.componentCount,
		parameterConfiguration: params.data.parameterConfiguration,
	};
	let components;
	if (!params.data.componentCount || !params.data.parameterConfiguration)
		throw new Error("Invalid Request, No Component Count or Parameter Configuration Field Provided.");
	if (params.data.componentCount < 1 || params.data.componentCount > 10)
		throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
	if (params.item!.Devices && params.item!.Devices.length > 0) {
		const itemConfigurationComponentCount: number = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
		if (params.data.componentCount > itemConfigurationComponentCount) {
			let newComponentData: { deviceId: string; componentNumber: number }[] = [];
			params.item!.Devices.forEach((e) => {
				if (params.itemConfiguration && params.data.componentCount) {
					for (let i = itemConfigurationComponentCount + 1; i <= params.data.componentCount; i++) {
						newComponentData.push({ deviceId: e.id, componentNumber: i });
					}
				}
			});
			return (components = await srvcComponentCreateMany({ data: newComponentData }, params.transaction)), params.transaction;
		}
		if (params.data.componentCount < itemConfigurationComponentCount) {
			const itemConfigParameters = params.itemConfiguration.ItemConfigParameters ? params.itemConfiguration.ItemConfigParameters : [];
			const itemConfigParamIncluded = itemConfigParameters.every((e: any) => {
				let componentCount = params.data.componentCount ? params.data.componentCount : 1;
				if (e.componentNumber && componentCount < e.componentNumber) {
					return false;
				}
			});
			const deviceIds = params.item!.Devices.map((e) => {
				return e.id;
			});
			if (!itemConfigParamIncluded) {
				throw new Error(
					"Invalid Component Count, Some Item Parameters are configured with Components. Remove this relation before modifying the Component Count."
				);
			} else {
				return await srvcComponentDeleteMany(
					{ where: { deviceId: { in: deviceIds }, componentNumber: { gt: params.data.componentCount } } },
					params.transaction
				);
			}
		}
	}
}
