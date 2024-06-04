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
	CommunicationPolicyRelation,
	MongoPrismaTransaction,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcCommunicationPolicyReadFirst,
	srvcCommunicationPolicyReadFirstType,
	srvcComponentCreateMany,
	srvcComponentDeleteMany,
	srvcItemCache,
	srvcItemConfigParameterCreate,
	srvcItemConfigurationCreate,
	srvcItemConfigurationDelete,
	srvcItemConfigurationReadById,
	srvcItemCreate,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcItemUpdate,
	srvcVendorReadById,
} from "../../data/services";
import { createThingGroup, deleteThingGroup } from "../mqtt/ctrl-iot-thing";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcGatewayReadById, srvcGatewayUpdate } from "../../data/services/srvc-gateway";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";

export async function handleItemCreate(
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
		gatewayId?: string;
		isGateway?: boolean;
	},
	organizationId: string,
	gatewayTransaction?: MongoPrismaTransaction
) {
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
			gatewayId: data.gatewayId,
			isGateway: data.isGateway,
		};
		const { item, itemConfiguration, itemParamConfigurations, communicationPolicy, itemThingGroup } = await mongo.$transaction(
			async (transaction) => {
				if (data.gatewayId) {
					let gateway = await srvcGatewayReadById(data.gatewayId, gatewayTransaction ? gatewayTransaction : transaction);
					if (gateway) data.communicationPolicyId = gateway.communicationPolicyId;
					else throw new ServerError("Invalid Gateway Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					if (data.isGateway && gateway.primaryItemId)
						throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (data.isGateway && !data.gatewayId)
					throw new ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const communicationPolicy: srvcCommunicationPolicyReadFirstType = await srvcCommunicationPolicyReadFirst(
					{
						where: { id: data.communicationPolicyId },
						include: { ItemType: true, Messages: true },
					},
					gatewayTransaction ? gatewayTransaction : transaction
				);
				if (!communicationPolicy) throw new ServerError("Invalid CommunicationPolicy Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const itemTypeId = communicationPolicy.itemTypeId;
				const vendorId = communicationPolicy.ItemType?.vendorId;
				const modTags = data.tags
					? data.tags.map((e) => {
							return e.value;
					  })
					: [];
				if (!itemTypeId || !vendorId)
					throw new ServerError(
						"Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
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
					gatewayId: data.gatewayId,
					isGateway: data.isGateway,
				};
				const item = await srvcItemCreate(
					{
						data: { ...modData, organizationId: organizationId },
					},
					gatewayTransaction ? gatewayTransaction : transaction
				);
				if (data.componentCount && (data.componentCount < 1 || data.componentCount > 10))
					throw new ServerError(
						"Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				if (!data.componentCount) data["componentCount"] = 1;
				transaction = gatewayTransaction ? gatewayTransaction : transaction;
				let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({ item, communicationPolicy, data, transaction });
				const vendor = await srvcVendorReadById(item.vendorId);
				if (!vendor)
					throw new ServerError("Invalid Vendor Id Found, Problem when creating Item Thing Group.", ErrorCodes.FAILED_TO_CREATE_IN_AWS);
				const ThingGroupModTags = data.tags
					? data.tags.map((e, i) => {
							return { Key: `${e.key}`, Value: `${e.value}` };
					  })
					: [];
				const itemThingGroup = await createThingGroup({
					thingGroupName: `${item.id}`,
					description: item.description || "",
					tags: ThingGroupModTags,
					attributes: {
						communicationPolicyId: item.communicationPolicyId,
						itemTypeId: item.itemTypeId,
						vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
					},
				});
				return { item, itemConfiguration, itemParamConfigurations, communicationPolicy, itemThingGroup };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		srvcItemCache({ item: item, itemConfiguration: itemConfiguration, itemParamConfigurations: itemParamConfigurations }, "CREATE");

		serverLogger.info("Item Successfully Generated: " + item.id, {
			documentId: item.id,
			documentName: item.name,
			documentType: "ITEM",
			operation: "CREATE",
			ref: {
				organizationId: item.organizationId,
				vendorId: item.vendorId,
				itemTypeId: item.itemTypeId,
				communicationPolicyId: item.communicationPolicyId,
				gatewayId: item?.gatewayId,
				isSecure: item.isSecure,
				isGateway: item.isGateway,
			},
		});

		return { item, itemThingGroup, communicationPolicy, itemParamConfigurations };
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
		gatewayId?: string;
		isGateway?: boolean;
	}[],
	organizationId: string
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
							gatewayId?: string;
							isGateway?: boolean;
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
								gatewayId: _item.gatewayId,
								isGateway: _item.isGateway,
							};
							if (_item.gatewayId) {
								let gateway = await srvcGatewayReadById(_item.gatewayId);
								if (gateway) _item.communicationPolicyId = gateway.communicationPolicyId;
								else throw new ServerError("Invalid Gateway Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
								if (_item.isGateway && gateway.primaryItemId)
									throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							}
							if (_item.isGateway && !_item.gatewayId)
								throw new ServerError(
									"This is Primary Item of a Gateway. Provide Its Gateway Id",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							const communicationPolicy: srvcCommunicationPolicyReadFirstType = await srvcCommunicationPolicyReadFirst(
								{
									where: { id: _item.communicationPolicyId },
									include: { ItemType: true, Messages: true },
								},
								transaction
							);
							if (!communicationPolicy) {
								throw new ServerError("Invalid CommunicationPolicy Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							}
							const itemTypeId = communicationPolicy.itemTypeId;
							const vendorId = communicationPolicy.ItemType?.vendorId;
							const modTags = _item.tags
								? _item.tags.map((e) => {
										return e.value;
								  })
								: [];
							if (!itemTypeId || !vendorId) {
								throw new ServerError(
									"Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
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
									data: { ...modData, organizationId: organizationId },
								},
								transaction
							);
							if (_item.componentCount && (_item.componentCount < 1 || _item.componentCount > 10))
								throw new ServerError(
									"Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							if (!_item.componentCount) _item["componentCount"] = 1;
							let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({
								item,
								communicationPolicy,
								data: {
									componentCount: _item.componentCount,
									parameterConfiguration: _item.parameterConfiguration,
								},
								transaction,
							});

							const vendor = await srvcVendorReadById(item.vendorId);
							if (!vendor)
								throw new ServerError(
									"Invalid Vendor Id Found, Problem when creating Item Thing Group.",
									ErrorCodes.FAILED_TO_CREATE_IN_AWS
								);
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
							serverLogger.info("Item Successfully Generated: " + item.id, {
								documentId: item.id,
								documentName: item.name,
								documentType: "ITEM",
								operation: "CREATE",
								ref: {
									organizationId: item.organizationId,
									vendorId: item.vendorId,
									itemTypeId: item.itemTypeId,
									communicationPolicyId: item.communicationPolicyId,
									gatewayId: item?.gatewayId,
									isSecure: item.isSecure,
									isGateway: item.isGateway,
								},
							});
							return { item, itemThingGroup, itemConfiguration, itemParamConfigurations };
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
			{ maxWait: 3000, timeout: 10000 }
		);

		items.map((item) => {
			if (item.status === "fulfilled") {
				srvcItemCache({ item: item.value.item }, "CREATE_MANY");
			}
		});

		return items;
	} catch (err) {
		throw err;
	}
}

export async function handleItemConfigCreate(params: {
	item: Item;
	communicationPolicy: CommunicationPolicyRelation;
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
	if (!params.communicationPolicy) throw new ServerError("No Communication Policy Found", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
	const communicationPolicy = await srvcCommunicationPolicyReadById(params.communicationPolicy.id);
	if (itemConfiguration && communicationPolicy && communicationPolicy.isFirmwareControlled && params.data.parameterConfiguration) {
		if (params.data.parameterConfiguration && params.data.parameterConfiguration.length > 0) {
			itemParamConfigurations = await Promise.all(
				params.data.parameterConfiguration.map(async (e) => {
					if (!e.parameterId) throw new ServerError("Invalid Parameter. Provide Parameter", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					if (!params.communicationPolicy) throw new ServerError("Invalid CommunicationPolicy", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					if (!communicationPolicy.Messages || communicationPolicy.Messages.length === 0)
						throw new ServerError(
							"There are no Messaging Policies in the provided Communication Policy",
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
					let communicationPolicyParameterIds: string[] = [];
					communicationPolicy?.Messages.forEach((e) => {
						if (e.parameterIds) communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
					});
					communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
					if (!communicationPolicyParameterIds.includes(e.parameterId))
						throw new ServerError("This Parameter cannot be associated with this Item", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					if (e.componentNumber) {
						let itemConfigurationComponentCount = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
						if (!(e.componentNumber >= 0 && e.componentNumber <= itemConfigurationComponentCount))
							throw new ServerError(
								"Invalid Component Number, it may be greater than the provided Component Count or is an Invalid Value.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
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
				})
			);
		}
	}
	serverLogger.info("ItemConfiguration Successfully Generated: " + itemConfiguration.id, {
		documentId: itemConfiguration.id,
		documentType: "ITEMCONFIGURATION",
		operation: "CREATE",
		ref: {
			organizationId: itemConfiguration?.Item?.organizationId,
			vendorId: itemConfiguration?.Item?.vendorId,
			itemTypeId: itemConfiguration?.Item?.itemTypeId,
			communicationPolicyId: itemConfiguration?.Item?.communicationPolicyId,
			componentCount: itemConfiguration?.componentCount,
		},
	});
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
		gatewayId?: string;
		isGateway?: boolean;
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
			gatewayId: params.data.gatewayId,
			isGateway: params.data.isGateway,
		};
		const { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig } = await mongo.$transaction(
			async (transaction) => {
				if (!params.item) throw new ServerError("No Item Found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				if (params.data.gatewayId) {
					let gateway = await srvcGatewayReadById(params.data.gatewayId);
					if (gateway) params.data.communicationPolicyId = gateway.communicationPolicyId;
					else throw new ServerError("Invalid Gateway Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
					if (params.data.isGateway && gateway.primaryItemId && gateway.primaryItemId !== params?.item?.id)
						throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				}
				if (params.data.isGateway && !params.data.gatewayId && !params.item?.gatewayId)
					throw new ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				if (params.data.isGateway && params.item?.gatewayId) {
					if (params.item.Gateway?.primaryItemId && params.item.Gateway?.primaryItemId !== params?.item?.id)
						throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				}
				let newThingGroup: any, components: any;
				let itemConfiguration: (ItemConfiguration & { ItemConfigParameters: ItemConfigParameter[] }) | null =
					await srvcItemConfigurationReadById(params.item.ItemConfiguration!.id);
				let newItemConfig: any = null;
				if (!itemConfiguration)
					throw new ServerError(
						"Invalid Item Configuration, Something went wrong when creating Item.",
						ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
					);
				const modTags = params.data.tags
					? params.data.tags.map((e) => {
							return e.value;
					  })
					: params.item.tags;
				let modData: any = {
					...params.data,
					tags: modTags,
					componentCount: undefined,
					parameterConfiguration: undefined,
					id: undefined,
				};
				if (params.data.communicationPolicyId && !params.data.parameterConfiguration)
					throw new ServerError(
						"To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.",
						ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
					);
				if (!params.data.communicationPolicyId && params.data.parameterConfiguration) {
					let contextData = { componentCount: params.data.componentCount, parameterConfiguration: params.data.parameterConfiguration };
					let newItemConfiguration = await handleItemParameterConfigurationUpdate({
						item: params.item,
						itemConfiguration,
						communicationPolicy: params.item.CommunicationPolicy,
						data: contextData,
						transaction: transaction,
					});
					newItemConfig = newItemConfiguration.itemConfiguration;
				}
				if (
					params.data.communicationPolicyId &&
					params.data.parameterConfiguration &&
					params.data.communicationPolicyId !== params.item.communicationPolicyId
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
						transaction: transaction,
					});
					newItemConfig = newItemConfiguration.itemConfiguration;
					newThingGroup = itemThingGroup;
				}
				if (params.data.componentCount && params.data.componentCount !== itemConfiguration.componentCount) {
					let contextData = {
						componentCount: params.data.componentCount,
						parameterConfiguration: params.data.parameterConfiguration,
					};
					components = await handleItemComponentCountUpdate({ item: params.item, itemConfiguration, data: contextData, transaction });
				}
				if (params?.item?.metadata && modData?.metadata?.action === "APPEND") {
					modData.metadata = { ...(params.item.metadata as Record<string, any>), ...modData.metadata.data };
				} else {
					modData.metadata = modData.metadata?.data;
				}
				const updatedItem = await srvcItemUpdate(
					{
						where: { id: params.item.id },
						data: modData,
					},
					transaction
				);
				if (updatedItem.isGateway && !updatedItem.Gateway?.primaryItemId) {
					await srvcGatewayUpdate(
						{
							where: { id: updatedItem.Gateway?.id },
							data: { primaryItemId: updatedItem.id },
						},
						transaction
					);
				}
				return { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		srvcItemCache({ item: updatedItem, itemConfiguration: itemConfiguration, components: components, newItemConfig: newItemConfig }, "UPDATE");

		serverLogger.info("Item Successfully UPDATED: " + updatedItem.id, {
			documentId: updatedItem.id,
			documentName: updatedItem.name,
			documentType: "ITEM",
			operation: "UPDATE",
			ref: {
				organizationId: updatedItem.organizationId,
				vendorId: updatedItem.vendorId,
				itemTypeId: updatedItem.itemTypeId,
				communicationPolicyId: updatedItem.communicationPolicyId,
				gatewayId: updatedItem?.gatewayId,
				isSecure: updatedItem.isSecure,
				isGateway: updatedItem.isGateway,
			},
		});

		return { updatedItem, thingGroup: newThingGroup, components, newItemConfig };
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
		gatewayId?: string;
		isGateway?: boolean;
	}[];
}) {
	try {
		let documentStore: any[] = [];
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
							gatewayId?: string;
							isGateway?: boolean;
						}) => {
							let item = await srvcItemReadById(_item.id);
							if (!item)
								throw new ServerError(
									"Could not find the specified Item. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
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
								gatewayId: _item.gatewayId,
								isGateway: _item.isGateway,
							};
							if (_item.gatewayId) {
								let gateway = await srvcGatewayReadById(_item.gatewayId);
								if (gateway) _item.communicationPolicyId = gateway.communicationPolicyId;
								else throw new ServerError("Invalid Gateway Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
								if (_item.isGateway && gateway.primaryItemId && gateway.primaryItemId !== item.id)
									throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							}
							if (_item.isGateway && !_item.gatewayId && !item?.gatewayId)
								throw new ServerError(
									"This is Primary Item of a Gateway. Provide Its Gateway Id",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							if (_item.isGateway && item?.gatewayId) {
								if (item?.Gateway?.primaryItemId && item.Gateway?.primaryItemId !== item?.id)
									throw new ServerError("Provided Gateway already has a Primary Item.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							}
							let newThingGroup: any, components: any;
							let itemConfiguration: (ItemConfiguration & { ItemConfigParameters: ItemConfigParameter[] }) | null =
								await srvcItemConfigurationReadById(item.ItemConfiguration!.id);
							let newItemConfig: any = null;
							if (!itemConfiguration)
								throw new ServerError(
									"Invalid Item Configuration, Something went wrong when creating Item.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							const modTags = _item.tags
								? _item.tags.map((e) => {
										return e.value;
								  })
								: item.tags;
							let modData: any = {
								..._item,
								tags: modTags,
								componentCount: undefined,
								parameterConfiguration: undefined,
								id: undefined,
							};
							if (_item.communicationPolicyId && !_item.parameterConfiguration)
								throw new ServerError(
									"To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							if (!_item.communicationPolicyId && _item.parameterConfiguration) {
								let contextData = { componentCount: _item.componentCount, parameterConfiguration: _item.parameterConfiguration };
								let newItemConfiguration = await handleItemParameterConfigurationUpdate({
									item: item,
									itemConfiguration,
									communicationPolicy: item.CommunicationPolicy,
									data: contextData,
									transaction: transaction,
								});
								newItemConfig = newItemConfiguration.itemConfiguration;
							}
							if (
								_item.communicationPolicyId &&
								_item.parameterConfiguration &&
								_item.communicationPolicyId !== item.communicationPolicyId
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
									item: item,
									itemConfiguration,
									data: contextData,
									transaction: transaction,
								});
							}
							if (item?.metadata && modData?.metadata?.action === "APPEND") {
								modData.metadata = { ...(item.metadata as Record<string, any>), ...modData.metadata.data };
							} else {
								modData.metadata = modData?.metadata?.data;
							}
							const updatedItem = await srvcItemUpdate(
								{
									where: { id: item.id },
									data: modData,
								},
								transaction
							);
							if (updatedItem.isGateway && !updatedItem.Gateway?.primaryItemId) {
								await srvcGatewayUpdate(
									{
										where: { id: updatedItem.Gateway?.id },
										data: { primaryItemId: updatedItem.id },
									},
									transaction
								);
							}
							documentStore.push({
								documentId: updatedItem.id,
								newDocument: updatedItem,
								oldDocument: item,
								requestedUpdate: params.data,
								documentName: "ITEM",
							});
							serverLogger.info("Item Successfully UPDATED: " + updatedItem.id, {
								documentId: updatedItem.id,
								documentName: updatedItem.name,
								documentType: "ITEM",
								operation: "UPDATE",
								ref: {
									organizationId: updatedItem.organizationId,
									vendorId: updatedItem.vendorId,
									itemTypeId: updatedItem.itemTypeId,
									communicationPolicyId: updatedItem.communicationPolicyId,
									gatewayId: updatedItem?.gatewayId,
									isSecure: updatedItem.isSecure,
									isGateway: updatedItem.isGateway,
								},
							});
							return { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		items.map((item) => {
			if (item.status === "fulfilled") {
				srvcItemCache(
					{
						item: item.value.updatedItem,
						itemConfiguration: item.value.itemConfiguration,
						components: item.value.components,
						newItemConfig: item.value.newItemConfig,
					},
					"UPDATE_MANY"
				);
				item.value.itemConfiguration = item.value.newItemConfig;
			}
			if (item.status === "rejected" && item.reason) {
				item.reason = { message: item.reason.message, stack: item.reason.stack };
			}
			return item;
		});
		return { items, documentStore };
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
		if (!params.item) throw new ServerError("No Item Found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (params.item.Devices && params.item.Devices.length > 0)
			throw new ServerError(
				"Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		const communicationPolicy = await srvcCommunicationPolicyReadById(params.data.communicationPolicyId);
		if (
			!communicationPolicy ||
			!communicationPolicy.itemTypeId ||
			!communicationPolicy.ItemType ||
			!communicationPolicy.ItemType.id ||
			!communicationPolicy.ItemType.vendorId
		)
			throw new ServerError("Invalid CommunicationPolicy", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		const newItemTypeId = communicationPolicy.ItemType.id;
		const newVendorId = communicationPolicy.ItemType.vendorId;
		let newItemConfiguration = await handleItemParameterConfigurationUpdate({
			item: params.item,
			itemConfiguration: params.itemConfiguration,
			communicationPolicy: communicationPolicy,
			data: params.data,
		});
		let newVendor = await srvcVendorReadById(newVendorId);
		let oldVendor = await srvcVendorReadById(params.item.ItemType.vendorId);
		if (!oldVendor || !newVendor)
			throw new ServerError("Invalid Vendor Id Found, Problem When Updating Items Communication Policy", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		await deleteThingGroup(`${params.item?.id}`);
		const itemThingGroup = await createThingGroup({
			thingGroupName: `${params.item?.id}`,
			description: params.item?.description || "",
			tags: params.tags ? params.tags : [{ Key: "name", Value: params.item.name }],
			attributes: {
				communicationPolicyId: params.item.communicationPolicyId,
				itemTypeId: params.item.itemTypeId,
				vendorId: params.item.ItemType.vendorId,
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
	communicationPolicy: CommunicationPolicyRelation;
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
		if (!params.item) throw new ServerError("No Item Found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (params.item.Devices && params.item.Devices.length > 0)
			throw new ServerError(
				"Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		let currentComponentCount = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
		let newItemConfigData = {
			componentCount: params.data.componentCount ? params.data.componentCount : currentComponentCount,
			parameterConfiguration: params.data.parameterConfiguration,
		};
		if (params.itemConfiguration && params.itemConfiguration.id)
			await srvcItemConfigurationDelete({ where: { id: params.itemConfiguration.id } }, params.transaction);
		const newItemConfig = await handleItemConfigCreate({
			item: params.item,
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
	if (!params.item) throw new ServerError("No Item Found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
	if (!params.data.componentCount || !params.data.parameterConfiguration)
		throw new ServerError("Invalid Request, No Component Count or Parameter Configuration Field Provided.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
	if (params.data.componentCount < 1 || params.data.componentCount > 10)
		throw new ServerError(
			"Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.",
			ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
		);
	if (params.item.Devices && params.item.Devices.length > 0) {
		const itemConfigurationComponentCount: number = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
		if (params.data.componentCount > itemConfigurationComponentCount) {
			let newComponentData: { deviceId: string; componentNumber: number }[] = [];
			params.item.Devices.forEach((e) => {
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
			const deviceIds = params.item.Devices.map((e) => {
				return e.id;
			});
			if (!itemConfigParamIncluded) {
				throw new ServerError(
					"Invalid Component Count, Some Item Parameters are configured with Components. Remove this relation before modifying the Component Count.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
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
