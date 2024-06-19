import { $Enums, ActionTemplate, ActionTemplateParameter } from "../../data/prisma/generated/mongoClient";
import {
	srvcDeviceReadByIdType,
	srvcItemReadById,
	srvcItemReadByIdType,
	srvcMessagingPolicyReadById,
	srvcMessagingPolicyReadByIdType,
	srvcParameterReadById,
	srvcParameterReadByIdType,
} from "../../data/services";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import {
	srvcActionTemplateCache,
	srvcActionTemplateCreate,
	srvcActionTemplateDelete,
	srvcActionTemplateReadById,
	srvcActionTemplateReadByIdType,
	srvcActionTemplateReadFirstType,
	srvcActionTemplateUpdate,
} from "../../data/services/srvc-actionTemplate";
import { srvcActionTemplateParameterCreate, srvcActionTemplateParameterUpdate } from "../../data/services/srvc-actionTemplateParameter";
import { CreateActionRequest, fillPayloadTemplateValues, handleActionRouting } from "./action";
import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../data/prisma/generated/postgresClient";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";

export function isParameterTypeCheck(parameter: srvcParameterReadByIdType, value: any) {
	if (
		!parameter ||
		!(
			(parameter.type === "STRING" && typeof value === "string") ||
			(parameter.type === "BOOLEAN" && typeof value === "boolean") ||
			(parameter.type === "FLOAT" && typeof value === "number") ||
			(parameter.type === "INTEGER" && typeof value === "number" && value % 1 === 0) ||
			(parameter.type === "JSON" && typeof value === "object") ||
			(parameter.type === "ENUM" && (parameter.value as Record<string, any[]>)[parameter.type]?.includes(value)) ||
			(parameter.type === "FLOAT_RANGE" &&
				typeof value === "number" &&
				(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= value &&
				(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= value) ||
			(parameter.type === "INTEGER_RANGE" &&
				typeof value === "number" &&
				value % 1 === 0 &&
				(parameter.value as Record<string, any>)[parameter.type]?.minimumValue <= value &&
				(parameter.value as Record<string, any>)[parameter.type]?.maximumValue >= value) ||
			(parameter.type === "ARRAY" && Array.isArray(value))
		)
	) {
		return false;
	} else {
		return true;
	}
}

export async function handleActionTemplateCreate(data: {
	name: string;
	utterences: string[];
	messagingPolicyId: string;
	itemId: string;
	actionTemplateParameters?: {
		parameterId: string;
		name?: string;
		value?: any;
		isParamsPredefined: boolean;
	}[];
	actionTemplateType?: $Enums.ActionTemplateType;
	type?: $Enums.ParameterType;
	componentNumbers?: number[];
}) {
	try {
		data = {
			name: data.name,
			utterences: data.utterences,
			messagingPolicyId: data.messagingPolicyId,
			itemId: data.itemId,
			actionTemplateParameters: data.actionTemplateParameters,
			actionTemplateType: data.actionTemplateType,
			type: data.type,
			componentNumbers: data.componentNumbers,
		};
		const { actionTemplate } = await mongo.$transaction(
			async (transaction) => {
				const messagingPolicy: srvcMessagingPolicyReadByIdType = await srvcMessagingPolicyReadById(data.messagingPolicyId, transaction);
				if (!messagingPolicy) throw new ServerError("Invalid Messaging Policy Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				const item: srvcItemReadByIdType = await srvcItemReadById(data.itemId, transaction);
				if (!item) throw new ServerError("Invalid Item Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
					throw new ServerError(
						"ItemId and MessagiingPolicyId does not belong to same Communication Policy",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
					data.actionTemplateParameters.map((actionTemplateParameter) => {
						if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
							throw new ServerError("Parameter Ids are not in Messaging Policy's Parameters", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}
					});
				}
				let actionTemplateData = {
					name: data.name,
					utterences: data.utterences,
					messagingPolicyId: data.messagingPolicyId,
					itemId: data.itemId,
					actionTemplateType: data.actionTemplateType,
				};
				let actionTemplate = await srvcActionTemplateCreate(
					{
						data: actionTemplateData,
					},
					transaction
				);
				if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
					await Promise.all(
						data.actionTemplateParameters.map(async (actionTemplateParameter) => {
							try {
								let parameter = await srvcParameterReadById(actionTemplateParameter.parameterId, transaction);
								if (!parameter)
									throw new ServerError(
										"No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId,
										ErrorCodes.FAILED_TO_CREATE_DOCUMENT
									);
								if (
									actionTemplateParameter.isParamsPredefined &&
									(actionTemplateParameter.value === undefined || actionTemplateParameter.value === null)
								)
									throw new ServerError("Provide Parameter Value", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
								let value: Record<string, any> = {};
								if (
									actionTemplateParameter.isParamsPredefined &&
									actionTemplateParameter.value !== undefined &&
									actionTemplateParameter.value !== null
								) {
									if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
										throw new ServerError("Invalid Parameter Value Sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
									value[parameter.type] = actionTemplateParameter.value;
								}
								let parameterValue: any = parameter.value;
								await srvcActionTemplateParameterCreate(
									{
										data: {
											name: actionTemplateParameter.name || parameter.name,
											type: parameter.type,
											value:
												actionTemplateParameter.isParamsPredefined &&
													actionTemplateParameter.value !== undefined &&
													actionTemplateParameter.value !== null
													? value
													: parameterValue,
											actionTemplateId: actionTemplate.id,
											parameterId: parameter.id,
											isParamsPredefined: actionTemplateParameter.isParamsPredefined,
										},
									},
									transaction
								);
							} catch (err) {
								handleError({ err, shouldThrow: true });
							}
						})
					);
				}
				return { actionTemplate };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		srvcActionTemplateCache(
			{ item: actionTemplate.Item, actionTemplate: actionTemplate, messagingPolicy: actionTemplate.MessagingPolicy },
			"CREATE"
		);
		serverLogger.info(`ActionTemplate Successfully Generated: ${actionTemplate.id}`, {
			documentId: actionTemplate.id,
			documentName: actionTemplate.name,
			documentType: "ACTION_TEMPLATE",
			operation: "CREATE",
			ref: {
				itemId: actionTemplate?.itemId,
				messagingPolicyId: actionTemplate?.messagingPolicyId,
				actionTemplateType: actionTemplate?.actionTemplateType,
			},
		});
		return { actionTemplate };
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateCreateMany(
	data: {
		name: string;
		utterences: string[];
		messagingPolicyId: string;
		itemId: string;
		actionTemplateParameters?: {
			parameterId: string;
			name?: string;
			value?: any;
			isParamsPredefined: boolean;
		}[];
		actionTemplateType?: $Enums.ActionTemplateType;
		type?: $Enums.ParameterType;
		componentNumbers?: number[];
	}[]
) {
	try {
		let actionTemplates = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(
						async (data: {
							name: string;
							utterences: string[];
							messagingPolicyId: string;
							itemId: string;
							actionTemplateParameters?: {
								parameterId: string;
								name?: string;
								value?: any;
								isParamsPredefined: boolean;
							}[];
							actionTemplateType?: $Enums.ActionTemplateType;
							type?: $Enums.ParameterType;
							componentNumbers?: number[];
						}) => {
							data = {
								name: data.name,
								utterences: data.utterences,
								messagingPolicyId: data.messagingPolicyId,
								itemId: data.itemId,
								actionTemplateParameters: data.actionTemplateParameters,
								actionTemplateType: data.actionTemplateType,
								type: data.type,
								componentNumbers: data.componentNumbers,
							};
							const messagingPolicy: srvcMessagingPolicyReadByIdType = await srvcMessagingPolicyReadById(data.messagingPolicyId);
							if (!messagingPolicy) throw new ServerError("Invalid Messaging Policy Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							const item: srvcItemReadByIdType = await srvcItemReadById(data.itemId);
							if (!item) throw new ServerError("Invalid Item Id.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
								throw new ServerError(
									"ItemId and MessagiingPolicyId does not belong to same Communication Policy",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
								data.actionTemplateParameters.map((actionTemplateParameter) => {
									if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
										throw new ServerError(
											"Parameter Ids are not in Messaging Policy's Parameters",
											ErrorCodes.FAILED_TO_CREATE_DOCUMENT
										);
									}
								});
							}
							let actionTemplateData = {
								name: data.name,
								utterences: data.utterences,
								messagingPolicyId: data.messagingPolicyId,
								itemId: data.itemId,
								actionTemplateType: data.actionTemplateType,
							};
							let actionTemplate = await srvcActionTemplateCreate(
								{
									data: actionTemplateData,
								},
								transaction
							);
							if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
								await Promise.allSettled(
									data.actionTemplateParameters.map(async (actionTemplateParameter) => {
										try {
											let parameter = await srvcParameterReadById(actionTemplateParameter.parameterId);
											if (!parameter)
												throw new ServerError(
													"No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId,
													ErrorCodes.FAILED_TO_CREATE_DOCUMENT
												);
											if (
												actionTemplateParameter.isParamsPredefined &&
												(actionTemplateParameter.value === undefined || actionTemplateParameter.value === null)
											)
												throw new ServerError("Provide Parameter Value", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
											let value: Record<string, any> = {};
											if (
												actionTemplateParameter.isParamsPredefined &&
												actionTemplateParameter.value !== undefined &&
												actionTemplateParameter.value !== null
											) {
												if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
													throw new ServerError("Invalid Parameter Value Sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
												value[parameter.type] = actionTemplateParameter.value;
											}
											let parameterValue: any = parameter.value;
											await srvcActionTemplateParameterCreate(
												{
													data: {
														name: actionTemplateParameter.name || parameter.name,
														type: parameter.type,
														value:
															actionTemplateParameter.isParamsPredefined &&
																actionTemplateParameter.value !== undefined &&
																actionTemplateParameter.value !== null
																? value
																: parameterValue,
														actionTemplateId: actionTemplate.id,
														parameterId: parameter.id,
														isParamsPredefined: actionTemplateParameter.isParamsPredefined,
													},
												},
												transaction
											);
										} catch (err) {
											handleError({ err, shouldThrow: true });
										}
									})
								);
							}
							serverLogger.info(`ActionTemplate Successfully Generated: ${actionTemplate.id}`, {
								documentId: actionTemplate.id,
								documentName: actionTemplate.name,
								documentType: "ACTION_TEMPLATE",
								operation: "CREATE",
								ref: {
									itemId: actionTemplate?.itemId,
									messagingPolicyId: actionTemplate?.messagingPolicyId,
									actionTemplateType: actionTemplate?.actionTemplateType,
								},
							});
							return { actionTemplate };
						}
					)
				);
				return resp.map((actionTemplate) => {
					if (actionTemplate.status === "rejected" && actionTemplate.reason) {
						actionTemplate.reason = { message: actionTemplate.reason.message, stack: actionTemplate.reason.stack };
					}
					return actionTemplate;
				});
			},
			{ maxWait: 3000, timeout: 10000 }
		);

		actionTemplates.map((actionTemplate) => {
			if (actionTemplate.status === "fulfilled") {
				srvcActionTemplateCache(
					{
						item: actionTemplate.value.actionTemplate.Item,
						actionTemplate: actionTemplate.value.actionTemplate,
						messagingPolicy: actionTemplate.value.actionTemplate.MessagingPolicy,
					},
					"CREATE_MANY"
				);
			}
		});

		return actionTemplates;
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateUpdate(params: {
	actionTemplate: srvcActionTemplateReadByIdType;
	data: {
		name?: string;
		utterences?: string[];
		messagingPolicyId?: string;
		itemId?: string;
		actionTemplateType?: $Enums.ActionTemplateType;
		type?: $Enums.ParameterType;
		componentNumbers?: number[];
	};
}) {
	try {
		params.data = {
			name: params.data.name,
			utterences: params.data.utterences,
			messagingPolicyId: params.data.messagingPolicyId,
			itemId: params.data.itemId,
			actionTemplateType: params.data.actionTemplateType,
			type: params.data.type,
			componentNumbers: params.data.componentNumbers,
		};
		const { updatedActionTemplate } = await mongo.$transaction(
			async (transaction) => {
				if (!params.actionTemplate) throw new ServerError("Invalid Action Template Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				let messagingPolicy = params.actionTemplate.MessagingPolicy;
				let item = params.actionTemplate.Item;
				if (params?.data?.messagingPolicyId && params?.data?.messagingPolicyId !== params?.actionTemplate?.messagingPolicyId) {
					const messagingPolicyInput: srvcMessagingPolicyReadByIdType = await srvcMessagingPolicyReadById(params.data.messagingPolicyId);
					if (!messagingPolicyInput) throw new ServerError("Invalid Messaging Policy Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
					messagingPolicy = messagingPolicyInput;
				}
				if (params?.data?.itemId && params?.data?.itemId !== params?.actionTemplate?.itemId) {
					const itemInput: srvcItemReadByIdType = await srvcItemReadById(params.data.itemId);
					if (!itemInput) throw new ServerError("Invalid Item Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
					item = itemInput;
				}
				if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
					throw new ServerError(
						"ItemId and MessagiingPolicyId does not belong to same Communication Policy",
						ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
					);
				const updatedActionTemplate = await srvcActionTemplateUpdate(
					{
						where: { id: params.actionTemplate!.id },
						data: params.data,
					},
					transaction
				);
				serverLogger.info(`ActionTemplate Successfully Updated: ${updatedActionTemplate.id}`, {
					documentId: updatedActionTemplate.id,
					documentName: updatedActionTemplate.name,
					documentType: "ACTION_TEMPLATE",
					operation: "UPDATE",
					ref: {
						itemId: updatedActionTemplate?.itemId,
						messagingPolicyId: updatedActionTemplate?.messagingPolicyId,
						actionTemplateType: updatedActionTemplate?.actionTemplateType,
					},
				});
				return { updatedActionTemplate };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		srvcActionTemplateCache(
			{ item: updatedActionTemplate.Item, actionTemplate: updatedActionTemplate, messagingPolicy: updatedActionTemplate.MessagingPolicy },
			"UPDATE"
		);

		return { updatedActionTemplate };
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		utterences?: string[];
		messagingPolicyId?: string;
		itemId?: string;
		actionTemplateType?: $Enums.ActionTemplateType;
		type?: $Enums.ParameterType;
		componentNumbers?: number[];
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let actionTemplates = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (data: {
							id: string;
							name?: string;
							utterences?: string[];
							messagingPolicyId?: string;
							itemId?: string;
							actionTemplateType?: $Enums.ActionTemplateType;
							type?: $Enums.ParameterType;
							componentNumbers?: number[];
						}) => {
							let actionTemplate = await srvcActionTemplateReadById(data.id);
							if (!actionTemplate) throw new ServerError("Invalid Action Template Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							let messagingPolicy = actionTemplate.MessagingPolicy;
							let item = actionTemplate.Item;
							if (data?.messagingPolicyId && data?.messagingPolicyId !== actionTemplate?.messagingPolicyId) {
								const messagingPolicy: srvcMessagingPolicyReadByIdType = await srvcMessagingPolicyReadById(data.messagingPolicyId);
								if (!messagingPolicy) throw new ServerError("Invalid Messaging Policy Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							}
							if (data?.itemId && data?.itemId !== actionTemplate?.itemId) {
								const item: srvcItemReadByIdType = await srvcItemReadById(data.itemId);
								if (!item) throw new ServerError("Invalid Item Id.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
							}
							if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
								throw new ServerError(
									"ItemId and MessagiingPolicyId does not belong to same Communication Policy",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							let updateData = {
								name: data.name,
								utterences: data.utterences,
								messagingPolicyId: data.messagingPolicyId,
								itemId: data.itemId,
								actionTemplateType: data.actionTemplateType,
								type: data.type,
								componentNumbers: data.componentNumbers,
							};
							const updatedActionTemplate = await srvcActionTemplateUpdate(
								{
									where: { id: actionTemplate.id },
									data: updateData,
								},
								transaction
							);
							serverLogger.info(`ActionTemplate Successfully Updated: ${updatedActionTemplate.id}`, {
								documentId: updatedActionTemplate.id,
								documentName: updatedActionTemplate.name,
								operation: "UPDATE",
								documentType: "ACTION_TEMPLATE",
								ref: {
									itemId: updatedActionTemplate?.itemId,
									messagingPolicyId: updatedActionTemplate?.messagingPolicyId,
									actionTemplateType: updatedActionTemplate?.actionTemplateType,
								},
							});
							return { updatedActionTemplate };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		actionTemplates.map((actionTemplate) => {
			if (actionTemplate.status === "fulfilled") {
				srvcActionTemplateCache(
					{
						item: actionTemplate.value.updatedActionTemplate.Item,
						actionTemplate: actionTemplate.value.updatedActionTemplate,
						messagingPolicy: actionTemplate.value.updatedActionTemplate.MessagingPolicy,
					},
					"UPDATE_MANY"
				);
			}
			if (actionTemplate.status === "rejected" && actionTemplate.reason) {
				actionTemplate.reason = { message: actionTemplate.reason.message, stack: actionTemplate.reason.stack };
			}
			return actionTemplate;
		});
		return { actionTemplates, documentStore };
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateDelete(actionTemplate: srvcActionTemplateReadByIdType) {
	try {
		const { deletedActionTemplate } = await mongo.$transaction(
			async (transaction) => {
				const deletedActionTemplate = await srvcActionTemplateDelete(
					{
						where: { id: actionTemplate?.id },
					},
					transaction
				);
				serverLogger.info(`ActionTemplate Successfully Deleted: ${deletedActionTemplate.id}`, {
					documentId: deletedActionTemplate.id,
					documentName: deletedActionTemplate.name,
					operation: "DELETE",
					documentType: "ACTION_TEMPLATE",
					ref: {
						itemId: deletedActionTemplate?.itemId,
						messagingPolicyId: deletedActionTemplate?.messagingPolicyId,
						actionTemplateType: deletedActionTemplate?.actionTemplateType,
					},
				});
				return { deletedActionTemplate };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		return deletedActionTemplate;
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateTrigger(
	data: Record<string, any>,
	actionTemplate: srvcActionTemplateReadFirstType,
	device: srvcDeviceReadByIdType,
	auth?: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Organizations: Organization[]; Role: Role; Projects: Project[] };
	}
) {
	try {
		if (!actionTemplate) throw new ServerError("No Action Template found", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		if (!device) throw new ServerError("No Device Template found", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		if (device.itemId !== actionTemplate.itemId)
			throw new ServerError("Provided Device is not belongs to the actionTemplate's Item", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		if (!actionTemplate.MessagingPolicy?.id)
			throw new ServerError("No Messaging Policy found to the actionTemplate", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		const messagingPolicy = await srvcMessagingPolicyReadById(actionTemplate.MessagingPolicy.id);
		const deviceData: Record<string, any> = {
			// Data to be used for replacing values in the payload template
			device: device,
			deviceId: device.id,
			operation: {
				removeQuotes: (string: any) => {
					return string;
				},
			},
		};
		let actionBody: CreateActionRequest;
		actionBody = {
			action: [
				{
					topic: fillPayloadTemplateValues(messagingPolicy!.topic, deviceData).result,
					payload: {},
					options: {
						qos: messagingPolicy?.QOS,
						retain: messagingPolicy?.retain,
					},
				},
			],
			isUserGenerated: true,
			isAutomated: false,
			accountId: auth?.Account.id,
			actionType: messagingPolicy?.messageType,
		};
		actionTemplate.ActionTemplateParameters?.map((actionTemplateParameter) => {
			if (actionTemplateParameter.isParamsPredefined && actionTemplateParameter.value) {
				let value: any = actionTemplateParameter.value;
				actionBody.action[0].payload[actionTemplateParameter.name] = value[actionTemplateParameter.type];
			} else {
				if (data && data[actionTemplateParameter.name]) {
					actionBody.action[0].payload[actionTemplateParameter.name] = data[actionTemplateParameter.name];
				}
			}
		});
		serverLogger.info(`ActionTemplate Successfully Triggered: ${actionTemplate.id}`, {
			documentId: actionTemplate.id,
			documentName: actionTemplate.name,
			operation: "TRIGGER",
			documentType: "ACTION_TEMPLATE",
			ref: {
				itemId: actionTemplate?.itemId,
				messagingPolicyId: actionTemplate?.messagingPolicyId,
				actionTemplateType: actionTemplate?.actionTemplateType,
			},
		});
		const triggerActionTemplate = await handleActionRouting(actionBody, auth);
		return triggerActionTemplate;
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateParameterCreate(
	actionTemplate: ActionTemplate & { ActionTemplateParameter?: ActionTemplateParameter[] },
	data: { parameterId: string; name?: string; value?: any; isParamsPredefined: boolean }
) {
	try {
		data = {
			name: data.name,
			value: data.value,
			parameterId: data.parameterId,
			isParamsPredefined: data.isParamsPredefined,
		};
		const { actionTemplateParameter } = await mongo.$transaction(
			async (transaction) => {
				let parameter = await srvcParameterReadById(data.parameterId);
				if (!parameter)
					throw new ServerError("No Parameter found of provided ParameterId: " + data.parameterId, ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (data.isParamsPredefined && (data.value === undefined || data.value === null))
					throw new ServerError("Provide Parameter Value", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				let value: Record<string, any> = {};
				if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
					if (!isParameterTypeCheck(parameter, data.value))
						throw new ServerError("Invalid Parameter Value Sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					value[parameter.type] = data.value;
				}
				let parameterValue: any = parameter.value;
				let actionTemplateParameterData = {
					name: data.name || parameter.name,
					type: parameter.type,
					value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
					actionTemplateId: actionTemplate.id,
					parameterId: parameter.id,
					isParamsPredefined: data.isParamsPredefined,
				};
				const actionTemplateParameter = await srvcActionTemplateParameterCreate(
					{
						data: actionTemplateParameterData,
					},
					transaction
				);
				return { actionTemplateParameter };
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		serverLogger.info(`ActionTemplateParameter Successfully Generated: ${actionTemplateParameter.id}`, {
			documentId: actionTemplateParameter.id,
			documentName: actionTemplateParameter.name,
			operation: "CREATE",
			documentType: "ACTION_TEMPLATE_PARAMETER",
			ref: {
				actionTemplateId: actionTemplateParameter?.actionTemplateId,
				parameterId: actionTemplateParameter?.parameterId,
				type: actionTemplateParameter?.type,
				value: JSON.stringify(actionTemplateParameter?.value),
			},
		});
		return { actionTemplateParameter };
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateParameterCreateMany(
	actionTemplate: ActionTemplate & { ActionTemplateParameter?: ActionTemplateParameter[] },
	data: { parameterId: string; name?: string; value?: any; isParamsPredefined: boolean }[]
) {
	try {
		let actionTemplateParameters = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (data: { parameterId: string; name?: string; value?: any; isParamsPredefined: boolean }) => {
						data = {
							name: data.name,
							value: data.value,
							parameterId: data.parameterId,
							isParamsPredefined: data.isParamsPredefined,
						};
						let parameter = await srvcParameterReadById(data.parameterId);
						if (!parameter)
							throw new ServerError(
								"No Parameter found of provided ParameterId: " + data.parameterId,
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (data.isParamsPredefined && (data.value === undefined || data.value === null))
							throw new ServerError("Provide Parameter Value", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let value: Record<string, any> = {};
						if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
							if (!isParameterTypeCheck(parameter, data.value))
								throw new ServerError("Invalid Parameter Value Sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							value[parameter.type] = data.value;
						}
						let parameterValue: any = parameter.value;
						let actionTemplateParameterData = {
							name: data.name || parameter.name,
							type: parameter.type,
							value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
							actionTemplateId: actionTemplate.id,
							parameterId: parameter.id,
							isParamsPredefined: data.isParamsPredefined,
						};
						const actionTemplateParameter = await srvcActionTemplateParameterCreate(
							{
								data: actionTemplateParameterData,
							},
							transaction
						);
						serverLogger.info(`ActionTemplateParameter Successfully Generated: ${actionTemplateParameter.id}`, {
							documentId: actionTemplateParameter.id,
							documentName: actionTemplateParameter.name,
							operation: "CREATE",
							ref: {
								actionTemplateId: actionTemplateParameter?.actionTemplateId,
								parameterId: actionTemplateParameter?.parameterId,
								type: actionTemplateParameter?.type,
								value: JSON.stringify(actionTemplateParameter?.value),
							},
						});
						return { actionTemplateParameter };
					})
				);
				return resp.map((actionTemplateParameter) => {
					if (actionTemplateParameter.status === "rejected" && actionTemplateParameter.reason) {
						actionTemplateParameter.reason = {
							message: actionTemplateParameter.reason.message,
							stack: actionTemplateParameter.reason.stack,
						};
					}
					return actionTemplateParameter;
				});
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		return actionTemplateParameters;
	} catch (err) {
		throw err;
	}
}

export async function handleActionTemplateParameterUpdate(
	actionTemplateParameter: ActionTemplateParameter,
	data: { parameterId?: string; name?: string; value?: any; isParamsPredefined?: boolean }
) {
	data = {
		name: data.name,
		value: data.value,
		parameterId: data.parameterId,
		isParamsPredefined: data.isParamsPredefined,
	};

	try {
		let parameter = await srvcParameterReadById(actionTemplateParameter.parameterId);
		if (!parameter)
			throw new ServerError("No Parameter found of provided ParameterId: " + data.parameterId, ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		if (data.parameterId && data.parameterId !== actionTemplateParameter.parameterId) {
			parameter = await srvcParameterReadById(data.parameterId);
			if (!parameter)
				throw new ServerError("No Parameter found of provided ParameterId: " + data.parameterId, ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		if (data.isParamsPredefined && (data.value === undefined || data.value === null))
			throw new ServerError("Provide Parameter Value", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		let value: Record<string, any> = {};
		if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
			if (!isParameterTypeCheck(parameter, data.value))
				throw new ServerError("Invalid Parameter Value Sent", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			value[parameter.type] = data.value;
		}
		if (data.isParamsPredefined === false) {
			actionTemplateParameter.value = parameter.value;
		}
		let parameterValue: any = actionTemplateParameter.value;
		let actionTemplateParameterData = {
			name: data.name,
			type: actionTemplateParameter.type,
			value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
			parameterId: data.parameterId,
			isParamsPredefined: data.isParamsPredefined,
		};
		const actionTemplateParameterUpdate = await srvcActionTemplateParameterUpdate({
			where: {
				id: actionTemplateParameter.id,
			},
			data: actionTemplateParameterData,
		});
		serverLogger.info(`ActionTemplateParameter Successfully Updated: ${actionTemplateParameterUpdate.id}`, {
			documentId: actionTemplateParameterUpdate.id,
			documentName: actionTemplateParameterUpdate.name,
			operation: "UPDATE",
			ref: {
				actionTemplateId: actionTemplateParameterUpdate?.actionTemplateId,
				parameterId: actionTemplateParameterUpdate?.parameterId,
				type: actionTemplateParameterUpdate?.type,
				value: JSON.stringify(actionTemplateParameterUpdate?.value),
			},
		});
		return actionTemplateParameterUpdate;
	} catch (err) {
		throw err;
	}
}
