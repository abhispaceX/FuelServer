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
	srvcCommunicationPolicyReadFirstType,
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
	srvcItemDelete,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcItemReadMany,
	srvcItemReadManyType,
	srvcItemTypeCacheByObject,
	srvcItemUpdate,
	srvcItemUpdateMany,
	srvcItemUpdateOrganization,
	srvcItemUpdateVendor,
	srvcOrganizationReadByIdType,
	srvcOrganizationUpdate,
	srvcParameterCacheById,
	srvcParameterCacheByObject,
	srvcTransactionCacheByObject,
	srvcVendorReadById,
} from "../../data/services";
import { createThingGroup, deleteThingGroup } from "../mqtt/ctrl-iot-thing";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import {
	srvcGatewayCache,
	srvcGatewayCreate,
	srvcGatewayDelete,
	srvcGatewayReadById,
	srvcGatewayReadByIdType,
	srvcGatewayReadFirstorThrowType,
	srvcGatewayUpdate,
} from "../../data/services/srvc-gateway";
import { handleItemCreate } from "./ctrl-item";

export async function handleGatewayCreate(
	data: {
		gatewayName: string;
		itemName: string;
		communicationPolicyId: string;
		connectionProtocol: $Enums.ProtocolType;
		description?: string;
		metadata?: Record<string, any>;
		tags?: { key: string; value: string }[];
	},
	organizationId: string
) {
	try {
		data = {
			gatewayName: data.gatewayName,
			itemName: data.itemName,
			communicationPolicyId: data.communicationPolicyId,
			connectionProtocol: data.connectionProtocol,
			description: data.description,
			metadata: data.metadata,
			tags: data.tags,
		};
		const { gateway, item, communicationPolicy } = await mongo.$transaction(
			async (transaction) => {
				const communicationPolicy: srvcCommunicationPolicyReadFirstType = await srvcCommunicationPolicyReadFirst(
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
					name: data.gatewayName,
					communicationPolicyId: data.communicationPolicyId,
					connectionProtocol: data.connectionProtocol,
					description: data.description,
					metadata: data.metadata,
					tags: modTags,
				};
				let gateway = await srvcGatewayCreate(
					{
						data: modData,
					},
					transaction
				);
				let itemData = {
					name: data.itemName,
					communicationPolicyId: data.communicationPolicyId,
					gatewayId: gateway.id,
					isGateway: true,
				};
				const item = await handleItemCreate(itemData, organizationId, transaction);
				let updateData = {
					where: {
						id: gateway.id,
					},
					data: {
						primaryItemId: item.item.id,
					},
				};
				gateway = await srvcGatewayUpdate(updateData, transaction);
				return { gateway, item, communicationPolicy };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		serverLogger.info("Gateway Successfully Generated: " + gateway.id);

		srvcGatewayCache({ items: gateway.Items, gateway: gateway, communicationPolicy: communicationPolicy }, "CREATE");

		return { gateway, item, communicationPolicy };
	} catch (err) {
		throw err;
	}
}

export async function handleGatewayCreateMany(
	data: {
		gatewayName: string;
		itemName: string;
		communicationPolicyId: string;
		connectionProtocol: $Enums.ProtocolType;
		description?: string;
		metadata?: Record<string, any>;
		tags?: { key: string; value: string }[];
	}[],
	organizationId: string
) {
	try {
		let gateways = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(
						async (data: {
							gatewayName: string;
							itemName: string;
							communicationPolicyId: string;
							connectionProtocol: $Enums.ProtocolType;
							description?: string;
							metadata?: Record<string, any>;
							tags?: { key: string; value: string }[];
						}) => {
							data = {
								gatewayName: data.gatewayName,
								itemName: data.itemName,
								communicationPolicyId: data.communicationPolicyId,
								connectionProtocol: data.connectionProtocol,
								description: data.description,
								metadata: data.metadata,
								tags: data.tags,
							};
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
								name: data.gatewayName,
								communicationPolicyId: data.communicationPolicyId,
								connectionProtocol: data.connectionProtocol,
								description: data.description,
								metadata: data.metadata,
								tags: modTags,
							};
							let gateway = await srvcGatewayCreate(
								{
									data: modData,
								},
								transaction
							);
							let itemData = {
								name: data.itemName,
								communicationPolicyId: data.communicationPolicyId,
								gatewayId: gateway.id,
								isGateway: true,
							};
							const item = await handleItemCreate(itemData, organizationId, transaction);
							let updateData = {
								where: {
									id: gateway.id,
								},
								data: {
									primaryItemId: item.item.id,
								},
							};
							gateway = await srvcGatewayUpdate(updateData);
							return { gateway, item, communicationPolicy };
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

		gateways.map((gateway) => {
			if (gateway.status === "fulfilled") {
				srvcItemCache({ item: gateway.value.item }, "CREATE_MANY");
			}
		});

		return gateways;
	} catch (err) {
		throw err;
	}
}

export async function handleGatewayUpdate(params: {
	gateway: srvcGatewayReadByIdType;
	data: {
		name?: string;
		primaryItemId?: string;
		communicationPolicyId?: string;
		connectionProtocol?: $Enums.ProtocolType;
		description?: string;
		metadata?: Record<string, any>;
		tags?: { key: string; value: string }[];
	};
}) {
	try {
		params.data = {
			name: params.data.name,
			primaryItemId: params.data.primaryItemId,
			communicationPolicyId: params.data.communicationPolicyId,
			connectionProtocol: params.data.connectionProtocol,
			description: params.data.description,
			metadata: params.data.metadata,
			tags: params.data.tags,
		};
		const { updatedGateway } = await mongo.$transaction(
			async (transaction) => {
				const modTags = params.data.tags
					? params.data.tags.map((e) => {
							return e.value;
					  })
					: params!.gateway!.tags;
				let modData: any = {
					...params.data,
					tags: modTags,
				};
				if (params?.data?.primaryItemId && params?.data?.primaryItemId !== params?.gateway?.primaryItemId) {
					throw new Error("Primary Item id cannot be changed.");
				}
				if (
					params.data.communicationPolicyId &&
					params.gateway &&
					params?.data?.communicationPolicyId !== params?.gateway?.communicationPolicyId
				) {
					const communicationPolicy: srvcCommunicationPolicyReadFirstType = await srvcCommunicationPolicyReadFirst(
						{
							where: { id: params.data.communicationPolicyId },
							include: { ItemType: true, Messages: true },
						},
						transaction
					);
					if (!communicationPolicy) throw new Error("Invalid CommunicationPolicy Id.");
					const itemTypeId = communicationPolicy.itemTypeId;
					const vendorId = communicationPolicy.ItemType?.vendorId;
					if (!itemTypeId || !vendorId)
						throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");

					let items = await srvcItemReadMany(
						{
							where: {
								gatewayId: {
									equals: params?.gateway?.id,
								},
								id: {
									not: {
										equals: params.gateway.primaryItemId || "",
									},
								},
							},
						},
						transaction
					);
					items.map(async (item) => {
						await srvcItemUpdate(
							{
								where: {
									id: item.id,
								},
								data: {
									Gateway: {
										disconnect: true,
									},
								},
							},
							transaction
						);
					});
					if (params.gateway.primaryItemId) {
						await srvcItemUpdate(
							{
								where: {
									id: params.gateway.primaryItemId,
								},
								data: {
									communicationPolicyId: params.data.communicationPolicyId,
								},
							},
							transaction
						);
					}
				}
				if (params?.gateway?.metadata && modData?.metadata?.action === "APPEND") {
					modData.metadata = { ...(params.gateway.metadata as Record<string, any>), ...modData.metadata.data };
				} else {
					modData.metadata = modData.metadata?.data;
				}
				const updatedGateway = await srvcGatewayUpdate(
					{
						where: { id: params.gateway!.id },
						data: modData,
					},
					transaction
				);
				return { updatedGateway };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		srvcGatewayCache({ gateway: updatedGateway }, "UPDATE");

		return { updatedGateway };
	} catch (err) {
		throw err;
	}
}

export async function handleGatewayUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		connectionProtocol?: $Enums.ProtocolType;
		primaryItemId?: string;
		communicationPolicyId?: string;
		description?: string;
		metadata?: Record<string, any>;
		tags?: { key: string; value: string }[];
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let gateways = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (data: {
							id: string;
							name?: string;
							primaryItemId?: string;
							connectionProtocol?: $Enums.ProtocolType;
							communicationPolicyId?: string;
							description?: string;
							metadata?: Record<string, any>;
							tags?: { key: string; value: string }[];
						}) => {
							let gateway = await srvcGatewayReadById(data.id);
							const modTags = data.tags
								? data.tags.map((e) => {
										return e.value;
								  })
								: gateway!.tags;
							let modData: any = {
								...params.data,
								tags: modTags,
								componentCount: undefined,
								parameterConfiguration: undefined,
								id: undefined,
							};
							if (data?.primaryItemId && data?.primaryItemId !== gateway?.primaryItemId) {
								throw new Error("Primary Item id cannot be changed.");
							}
							if (data.communicationPolicyId && gateway && data?.communicationPolicyId !== gateway?.communicationPolicyId) {
								const communicationPolicy: srvcCommunicationPolicyReadFirstType = await srvcCommunicationPolicyReadFirst(
									{
										where: { id: data.communicationPolicyId },
										include: { ItemType: true, Messages: true },
									},
									transaction
								);
								if (!communicationPolicy) throw new Error("Invalid CommunicationPolicy Id.");
								const itemTypeId = communicationPolicy.itemTypeId;
								const vendorId = communicationPolicy.ItemType?.vendorId;
								if (!itemTypeId || !vendorId)
									throw new Error(
										"Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor."
									);

								let items = await srvcItemReadMany(
									{
										where: {
											gatewayId: {
												equals: gateway?.id,
											},
											id: {
												not: {
													equals: gateway.primaryItemId || "",
												},
											},
										},
									},
									transaction
								);
								items.map(async (item) => {
									await srvcItemUpdate(
										{
											where: {
												id: item.id,
											},
											data: {
												Gateway: {
													disconnect: true,
												},
											},
										},
										transaction
									);
								});
								if (gateway.primaryItemId) {
									await srvcItemUpdate({
										where: {
											id: gateway.primaryItemId,
										},
										data: {
											communicationPolicyId: data.communicationPolicyId,
										},
									});
								}
							}
							if (gateway?.metadata && modData?.metadata?.action === "APPEND") {
								modData.metadata = { ...(gateway.metadata as Record<string, any>), ...modData.metadata.data };
							} else {
								modData.metadata = modData?.metadata?.data;
							}
							const updatedGateway = await srvcGatewayUpdate(
								{
									where: { id: gateway!.id },
									data: modData,
								},
								transaction
							);
							return { updatedGateway };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		gateways.map((gateway) => {
			if (gateway.status === "fulfilled") {
				srvcGatewayCache(
					{
						gateway: gateway.value.updatedGateway,
					},
					"UPDATE_MANY"
				);
			}
			if (gateway.status === "rejected" && gateway.reason) {
				gateway.reason = { message: gateway.reason.message, stack: gateway.reason.stack };
			}
			return gateway;
		});
		return { gateways, documentStore };
	} catch (err) {
		throw err;
	}
}

export async function handleGatewayDelete(
	gateway: srvcGatewayReadFirstorThrowType,
	organization: srvcOrganizationReadByIdType & { VendorIds: string[]; AccountIds: string[]; ProjectIds: string[] }
) {
	try {
		const { deletedGateway } = await mongo.$transaction(
			async (transaction) => {
				let items: srvcItemReadManyType;
				if(gateway?.primaryItemId){
					items = await srvcItemReadMany(
						{
							where: {
								gatewayId: {
									equals: gateway?.id,
								},
								id: {
									not: {
										equals: gateway?.primaryItemId,
									},
								},
							},
						},
						transaction
					);
				}
				else {
					items = await srvcItemReadMany(
						{
							where: {
								gatewayId: {
									equals: gateway?.id,
								}
							},
						},
						transaction
					);
				}
				items.map(async (item) => {
					await srvcItemUpdate(
						{
							where: {
								id: item.id,
							},
							data: {
								Gateway: {
									disconnect: true,
								},
							},
						},
						transaction
					);
				});
				if (gateway?.primaryItemId) {
					let _item = await mongo.item.findFirstOrThrow({
						where: { id: gateway?.primaryItemId },
						include: { Devices: true },
					});
					if (_item.Devices.length > 0) {
						throw new Error(
							"This Item has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item."
						);
					}
					if(_item.id) {
						let item = await srvcItemDelete({ where: { id: gateway?.primaryItemId } }, transaction);
						if (item && organization) {
							await srvcItemUpdateOrganization(organization);
							await srvcItemUpdateVendor(item.vendorId);
						}
					}
				}
				const deletedGateway = await srvcGatewayDelete(
					{
						where: { id: gateway?.id },
					},
					transaction
				);
				return { deletedGateway };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		return deletedGateway;
	} catch (err) {
		throw err;
	}
}
