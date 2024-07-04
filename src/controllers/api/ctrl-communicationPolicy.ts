import { $Enums, CommunicationPolicy, DeviceSessionConfig, MessagingPolicy, Parameter } from "../../core/prisma/generated/mongoClient";
import { deviceRegex, extractData, extractDataFromObjectTemplate, extractNestedStrings, paramRegex, processSpreadOfPayload } from "./action";
import {
	MessagingPolicyRelation,
	srvcCommunicationPolicyCache,
	srvcCommunicationPolicyCreate,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyUpdate,
	srvcDeviceSessionConfigCreate,
	srvcDeviceSessionConfigDelete,
	srvcDeviceSessionConfigReadById,
	srvcDeviceSessionConfigUpdate,
	srvcDeviceSessionDeleteMany,
	srvcDeviceSessionReadMany,
	srvcItemTypeReadById,
	srvcMessagingPolicyCache,
	srvcMessagingPolicyCreate,
	srvcMessagingPolicyDelete,
	srvcMessagingPolicyReadManyById,
	srvcMessagingPolicyUpdate,
	srvcMessagingPolicyUpdateMany,
	srvcParameterReadById,
	srvcParameterReadFirst,
	srvcParameterReadManyById,
	srvcParameterUpdate,
	srvcVendorAuthTokenReadById,
	srvcVendorReadById,
} from "../../core/services";

import { MongoPrismaTransaction } from "../../core/services/index";
import { mongo } from "../../core/prisma";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { isValidPayload } from "../../middleware/route-validations";

type handleCommunicationPolicyData = {
	name: string;
	protocol: $Enums.ProtocolType;
	itemTypeId: string;
	isFirmwareControlled: boolean;
	version?: number;
	messageStructure?: string;
	messageFormat?: $Enums.MessageFormat;
	confMessageStructure?: string;
	payloadCentricMessageStructure?: string;
	payloadCentricConfMessageStructure?: string;
	payloadCentricTopics?: string[];
	centric?: $Enums.Centric;
	defaultConfMessage?: string;
};

type handleMessagingPolicyData = {
	topic: string;
	parameterIds: string[];
	communicationPolicyId: string;
	isTopicUnique?: boolean;
	payloadCentricTopic?: string;
	payloadFormat?: string;
	confPayloadFormat?: string;
	isPreFilled?: boolean;
	headers?: string;
	QOS?: number;
	retain?: boolean;
	messageExpiry?: number;
	correlationData?: string;
	frequency?: number;
	isLoggedMessage?: boolean;
	messageType?: $Enums.MessageType;
	commandType?: $Enums.CommandType;
	policyType?: $Enums.PolicyType;
	sessionConfigId?: string;
};

type handleMessagingPolicyUpdateData = {
	topic: string;
	parameterIds: string[] | { push?: string[]; pop?: string[] };
	communicationPolicyId: string;
	isTopicUnique?: boolean;
	payloadCentricTopic?: string;
	payloadFormat?: string;
	confPayloadFormat?: string;
	headers?: string;
	QOS?: number;
	retain?: boolean;
	messageExpiry?: number;
	correlationData?: string;
	frequency?: number;
	isLoggedMessage?: boolean;
	messageType?: $Enums.MessageType;
	commandType?: $Enums.CommandType;
	policyType?: $Enums.PolicyType;
	sessionConfigId?: string;
};

type handleSessionConfigData = {
	updates: string[];
	start: string;
	stop: string;
	timeout?: number;
};

/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreate
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */

export async function handleCommunicationPolicyCreate(data: handleCommunicationPolicyData, organizationId: string) {
	try {
		data = {
			isFirmwareControlled: data.isFirmwareControlled,
			itemTypeId: data.itemTypeId,
			name: data.name,
			version: data.version,
			protocol: data.protocol,
			messageFormat: data.messageFormat,
			messageStructure: data.messageStructure,
			confMessageStructure: data.confMessageStructure,
			defaultConfMessage: data.defaultConfMessage,
			payloadCentricMessageStructure: data.payloadCentricMessageStructure,
			payloadCentricConfMessageStructure: data.payloadCentricConfMessageStructure,
			payloadCentricTopics: data.payloadCentricTopics || [],
			centric: data.centric || "TOPIC",
		};
		const { communicationPolicy, baseMessagingPolicies, itemType } = await mongo.$transaction(
			async (transaction) => {
				let baseMessagingPolicies;
				const itemType = await srvcItemTypeReadById(data.itemTypeId);
				if (!itemType) {
					throw new ServerError("Invalid Item Type Id, This Item Type does not exist.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}

				if (!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID") {
					if (!data.messageStructure)
						throw new ServerError(
							`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`,
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
					if (!data.confMessageStructure)
						throw new ServerError(
							`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`,
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
				}

				if (data.centric === "PAYLOAD" || data.centric === "HYBRID") {
					if (!data.payloadCentricMessageStructure)
						throw new ServerError(`Provide message structure for centric type ${data.centric}.`, ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					if (!data.payloadCentricConfMessageStructure)
						throw new ServerError(
							`Provide confirmation message structure for centric type ${data.centric}.`,
							ErrorCodes.FAILED_TO_CREATE_DOCUMENT
						);
				}

				if (data.protocol === "HTTP") {
					data.messageStructure = "@{payload}";
					data.confMessageStructure = "@{payload}";
				} else if (
					(data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) ||
					(data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))
				) {
					throw new ServerError(
						"There is no @{transactionId} kept in confirmation message structure.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				}

				const communicationPolicy = await srvcCommunicationPolicyCreate(
					{ data: { ...data, organizationId: organizationId, vendorId: itemType.vendorId, version: 1.0 } },
					transaction
				);

				if (communicationPolicy.isFirmwareControlled) {
					baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
				}
				let createdCommunicationPolicy = await srvcCommunicationPolicyReadById(communicationPolicy.id, transaction);
				serverLogger.info("Communication Policy Successfully Generated: " + communicationPolicy.id, {
					documentId: communicationPolicy.id,
					documentName: communicationPolicy.name,
					documentType: "COMMUNICATION_POLICY",
					operation: "CREATE",
					ref: {
						organizationId: communicationPolicy.organizationId,
						vendorId: communicationPolicy.vendorId,
						itemTypeId: communicationPolicy.itemTypeId,
						protocol: communicationPolicy.protocol,
						centric: communicationPolicy.centric,
						messageFormat: communicationPolicy.messageFormat,
					},
				});
				return {
					communicationPolicy: createdCommunicationPolicy,
					baseMessagingPolicies,
					itemType,
				};
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		srvcCommunicationPolicyCache({ communicationPolicy: communicationPolicy, baseMessagingPolicies: baseMessagingPolicies }, "CREATE");

		return { communicationPolicy, baseMessagingPolicies, itemType };
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreateMany
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */

export async function handleCommunicationPolicyCreateMany(data: handleCommunicationPolicyData[], organizationId: string) {
	try {
		let communicationPolicies: any[] = await mongo.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: any) => {
						e = {
							isFirmwareControlled: e.isFirmwareControlled,
							itemTypeId: e.itemTypeId,
							name: e.name,
							protocol: e.protocol,
							version: e.version,
							messageFormat: e.messageFormat,
							messageStructure: e.messageStructure,
							confMessageStructure: e.confMessageStructure,
							defaultConfMessage: e.defaultConfMessage,
							payloadCentricMessageStructure: e.payloadCentricMessageStructure,
							payloadCentricConfMessageStructure: e.payloadCentricConfMessageStructure,
							payloadCentricTopics: e.payloadCentricTopics,
							centric: e.centric,
						};
						const itemType = await srvcItemTypeReadById(e.itemTypeId);
						if (!itemType) {
							throw new ServerError("Invalid Item Type Id, This Item Type does not exist.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}

						if (!e.centric || e.centric === "TOPIC" || e.centric === "HYBRID") {
							if (!e.messageStructure)
								throw new ServerError(
									`Provide message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`,
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							if (!e.confMessageStructure)
								throw new ServerError(
									`Provide confirmation message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`,
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
						}

						if (e.centric === "PAYLOAD" || e.centric === "HYBRID") {
							if (!e.payloadCentricMessageStructure)
								throw new ServerError(
									`Provide message structure for centric type ${e.centric}.`,
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							if (!e.payloadCentricConfMessageStructure)
								throw new ServerError(
									`Provide confirmation message structure for centric type ${e.centric}.`,
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
						}

						if (e.protocol === "HTTP") {
							e.messageStructure = "@{payload}";
							e.confMessageStructure = "@{payload}";
						} else if (
							(e.confMessageStructure && !e.confMessageStructure.match("@{transactionId}")) ||
							(e.payloadCentricConfMessageStructure && !e.payloadCentricConfMessageStructure.match("@{transactionId}"))
						) {
							throw new ServerError(
								"There is no @{transactionId} kept in confirmation message structure.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}

						const communicationPolicy = await srvcCommunicationPolicyCreate(
							{ data: { ...e, vendorId: itemType.vendorId, organizationId: organizationId, version: 1.0 } },
							transaction
						);
						let baseMessagingPolicies;
						if (communicationPolicy.isFirmwareControlled) {
							baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
						}
						let createdCommunicationPolicy = await srvcCommunicationPolicyReadById(communicationPolicy.id, transaction);
						serverLogger.info("Communication Policy Successfully Generated: " + communicationPolicy.id, {
							documentId: communicationPolicy.id,
							documentName: communicationPolicy.name,
							documentType: "COMMUNICATION_POLICY",
							operation: "CREATE",
							ref: {
								organizationId: communicationPolicy.organizationId,
								vendorId: communicationPolicy.vendorId,
								itemTypeId: communicationPolicy.itemTypeId,
								protocol: communicationPolicy.protocol,
								centric: communicationPolicy.centric,
								messageFormat: communicationPolicy.messageFormat,
							},
						});
						return {
							communicationPolicy: createdCommunicationPolicy,
							baseMessagingPolicies,
							itemType,
						};
					})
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

		let createdCommunicationPolicies: any[] = [];

		communicationPolicies.map((communicationPolicy: any) => {
			if (communicationPolicy.status === "fulfilled") {
				srvcCommunicationPolicyCache(
					{
						communicationPolicy: communicationPolicy.value.communicationPolicy,
						baseMessagingPolicies: communicationPolicy.value.baseMessagingPolicies,
					},
					"CREATE_MANY"
				);
				createdCommunicationPolicies.push({ status: "fulfilled", value: communicationPolicy.value.communicationPolicy });
			} else {
				createdCommunicationPolicies.push(communicationPolicy);
			}
		});
		return createdCommunicationPolicies;
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the update of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyUpdate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleCommunicationPolicyData} data - The data to update the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policy.
 *
 * @throws {Error} If there is an error during the communication policy update.
 *
 */

export async function handleCommunicationPolicyUpdate(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicyRelation[] },
	data: handleCommunicationPolicyData
) {
	data = {
		isFirmwareControlled: data.isFirmwareControlled,
		itemTypeId: data.itemTypeId,
		name: data.name,
		protocol: data.protocol,
		version: data.version,
		messageFormat: data.messageFormat,
		confMessageStructure: data.confMessageStructure,
		messageStructure: data.messageStructure,
		defaultConfMessage: data.defaultConfMessage,
		payloadCentricMessageStructure: data.payloadCentricMessageStructure,
		payloadCentricConfMessageStructure: data.payloadCentricConfMessageStructure,
		payloadCentricTopics: data.payloadCentricTopics,
		centric: data.centric,
	};

	if (data.itemTypeId) {
		const itemType = await srvcItemTypeReadById(data.itemTypeId);
		if (!itemType) {
			throw new ServerError("Invalid Item Type Id, This Item Type does not exist.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}

		if (!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID") {
			if (!data.messageStructure)
				throw new ServerError(
					`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`,
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			if (!data.confMessageStructure)
				throw new ServerError(
					`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`,
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
		}

		if (data.centric === "PAYLOAD" || data.centric === "HYBRID") {
			if (!data.payloadCentricMessageStructure)
				throw new ServerError(`Provide message structure for centric type ${data.centric}.`, ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			if (!data.payloadCentricConfMessageStructure)
				throw new ServerError(
					`Provide confirmation message structure for centric type ${data.centric}.`,
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
		}

		if (communicationPolicy) {
			//! change
			data.messageStructure = "@{payload}";
			data.confMessageStructure = "@{payload}";
		} else if (
			(data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) ||
			(data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))
		) {
			throw new ServerError("There is no @{transactionId} kept in confirmation message structure.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}

		//Retrieve parameters from messaging policies and validate if itemType supports these parameters.
		let communicationPolicyParameterIds: string[] = [];
		if (communicationPolicy?.Messages) {
			communicationPolicy?.Messages.forEach((e: any) => {
				if (e.parameterIds) {
					communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
				}
			});
		}
		communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
		const validateParameterSet = async (itemTypeParams: string[], commPolParams: string[]) => {
			let invalidParameters: Parameter[] = [];
			for (let i = 0; i < commPolParams.length; i++) {
				if (!itemTypeParams.includes(commPolParams[i])) {
					let parameter = await srvcParameterReadById(commPolParams[i]);
					if (parameter) invalidParameters.push(parameter);
				}
			}
			return invalidParameters;
		};
		let invalidParameters: Parameter[] = await validateParameterSet(itemType.parameterIds, communicationPolicyParameterIds);
		if (invalidParameters.length > 0) {
			let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
			throw new ServerError(
				`Item Type does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`,
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
	}
	const updatedCommunicationPolicy = await srvcCommunicationPolicyUpdate({
		where: { id: communicationPolicy.id },
		data: { ...data },
	});
	serverLogger.info("Communication Policy Successfully Updated: " + updatedCommunicationPolicy.id, {
		documentId: updatedCommunicationPolicy.id,
		documentName: updatedCommunicationPolicy.name,
		documentType: "COMMUNICATION_POLICY",
		operation: "UPDATE",
		ref: {
			organizationId: updatedCommunicationPolicy.organizationId,
			vendorId: updatedCommunicationPolicy.vendorId,
			itemTypeId: updatedCommunicationPolicy.itemTypeId,
			protocol: updatedCommunicationPolicy.protocol,
			centric: updatedCommunicationPolicy.centric,
			messageFormat: updatedCommunicationPolicy.messageFormat,
		},
	});
	return updatedCommunicationPolicy;
}

/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */

export async function handleMessagingPolicyCreate(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicyRelation[] },
	data: handleMessagingPolicyData & { stopMessagingPolicy?: string; updateMessagingPolicies?: string[]; syncTimeout?: number },
	transaction?: MongoPrismaTransaction
) {
	data = {
		topic: data.topic,
		isTopicUnique: data.isTopicUnique,
		payloadCentricTopic: data.payloadCentricTopic,
		parameterIds: data.parameterIds,
		communicationPolicyId: data.communicationPolicyId,
		payloadFormat: data.payloadFormat,
		confPayloadFormat: data.confPayloadFormat,
		isPreFilled: data.isPreFilled,
		headers: data.headers,
		QOS: data.QOS,
		retain: data.retain,
		messageExpiry: data.messageExpiry,
		correlationData: data.correlationData,
		frequency: data.frequency,
		isLoggedMessage: data.isLoggedMessage,
		messageType: data.messageType,
		commandType: data.commandType,
		policyType: data.policyType,
		stopMessagingPolicy: data.stopMessagingPolicy,
		updateMessagingPolicies: data.updateMessagingPolicies,
		syncTimeout: data.syncTimeout,
	};
	let messageStructure = "";
	let confMessageStructure = "";
	let protocol = communicationPolicy?.protocol.toLowerCase();
	try {
		if (isValidTopicFormat(data.topic)) {
			data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
		}
		if (
			communicationPolicy.Messages &&
			communicationPolicy.Messages.filter((e: any) => {
				return e.topic === data.topic;
			}).length > 0
		)
			throw new ServerError("Communication Policy already has this Messaging Policy Topic Registered", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
		if (
			(data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
			(data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))
		) {
			throw new ServerError("Messaging Policy Type already exists in this Communication Policy.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}
		if (data.isPreFilled || data.isPreFilled === undefined || data.isPreFilled === null) {
			let vendor = await srvcVendorReadById(communicationPolicy.vendorId);
			if (vendor && vendor.VendorAuthToken) {
				let vendorAuthToken = await srvcVendorAuthTokenReadById(vendor?.VendorAuthToken?.id);
				if (data.headers && isValidPayload(data.headers)) {
					if (vendorAuthToken?.headers && typeof vendorAuthToken.headers === "string" && isValidPayload(vendorAuthToken.headers)) {
						let messagingPolicyHeaders = JSON.parse(
							data.headers.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
						);
						let vendorHeaders = JSON.parse(
							vendorAuthToken.headers.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
						);
						let headers = { ...messagingPolicyHeaders, ...vendorHeaders };
						data.headers = JSON.stringify(headers);
					}
				} else if (vendorAuthToken?.headers && typeof vendorAuthToken.headers === "string" && isValidPayload(vendorAuthToken.headers)) {
					data.headers = vendorAuthToken.headers;
				}
			}
		} else if (data.headers) {
			data.headers = isValidPayload(data.headers) ? data.headers : undefined;
		}

		let parameters: string[] = [];

		if (
			data.payloadFormat &&
			(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
				communicationPolicy.messageStructure !== "@{payload}") ||
				((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
					communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))
		) {
			messageStructure =
				communicationPolicy.messageStructure &&
					(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
					? communicationPolicy.messageStructure
					: "";
			messageStructure =
				communicationPolicy.payloadCentricMessageStructure &&
					(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
					? communicationPolicy.payloadCentricMessageStructure
					: messageStructure;
			let communicationPolicyTemplate = messageStructure.replace(deviceRegex, (match) => `"${match}"`);
			parameters = [...parameters, ...(data.payloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
			let string = data.payloadFormat;
			let matches = extractNestedStrings(string);

			for (let i = 0; i < matches.length; ++i) {
				if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
					let result = `"${i}"`;
					for (let j = i + 1; j < matches.length; ++j) {
						while (matches[j].includes(matches[i])) {
							matches[j] = matches[j].replace(matches[i], result);
						}
					}
					while (string.includes(matches[i])) {
						string = string.replace(matches[i], result);
					}
				}
			}
			string = string.replace(/\.\.\./g, "");
			let result = JSON.parse(string);
			let extractedPayload: Record<string, any> = {};
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
			} else {
				extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), result, deviceRegex, extractData);
			}
			for (let key in extractedPayload) {
				if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
					throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
			}
		}

		if (
			data.confPayloadFormat &&
			(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
				communicationPolicy.confMessageStructure !== "@{payload}") ||
				((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
					communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))
		) {
			confMessageStructure =
				communicationPolicy.confMessageStructure &&
					(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
					? communicationPolicy.confMessageStructure
					: "";
			confMessageStructure =
				communicationPolicy.payloadCentricConfMessageStructure &&
					(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
					? communicationPolicy.payloadCentricConfMessageStructure
					: confMessageStructure;
			let communicationPolicyTemplate = confMessageStructure.replace(deviceRegex, (match) => `"${match}"`);
			parameters = [...parameters, ...(data.confPayloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
			let string = data.confPayloadFormat;
			let matches = extractNestedStrings(string);

			for (let i = 0; i < matches.length; ++i) {
				if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
					let result = `"${i}"`;
					for (let j = i + 1; j < matches.length; ++j) {
						while (matches[j].includes(matches[i])) {
							matches[j] = matches[j].replace(matches[i], result);
						}
					}
					while (string.includes(matches[i])) {
						string = string.replace(matches[i], result);
					}
				}
			}
			string = string.replace(/\.\.\./g, "");
			let result = JSON.parse(string);
			let extractedPayload: Record<string, any> = {};
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
			} else {
				extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), result, deviceRegex, extractData);
			}
			for (let key in extractedPayload) {
				if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
					throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
			}
		}

		parameters = [...new Set(parameters)];
		if (data.parameterIds) {
			const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
			if (!itemType)
				throw new ServerError(
					"Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			const allIncluded = data.parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new ServerError(
					"Invalid Parameters, Parameter is not associated with this Item Type or does not exist.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (parameters.length) {
				let dbParameters = (await srvcParameterReadManyById(data.parameterIds)).filter((e) => e);
				if (
					!parameters.every((parameter) =>
						dbParameters.find(
							(dbParameter) =>
								dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)
						)
					)
				) {
					throw new ServerError(
						"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				}
			}
		} else if (parameters.length > 0) {
			throw new ServerError(
				"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
				ErrorCodes.FAILED_TO_CREATE_DOCUMENT
			);
		}

		const modParameters =
			data.parameterIds?.map((e) => {
				return { id: e };
			}) || [];
		data.communicationPolicyId = communicationPolicy?.id;

		let messagingPolicy = await srvcMessagingPolicyCreate(
			{
				data: {
					topic: data.topic,
					isTopicUnique: data.isTopicUnique,
					payloadCentricTopic: data.payloadCentricTopic,
					communicationPolicyId: data.communicationPolicyId,
					payloadFormat: data.payloadFormat,
					confPayloadFormat: data.confPayloadFormat,
					headers: data.headers,
					QOS: data.QOS,
					retain: data.retain,
					messageExpiry: data.messageExpiry,
					correlationData: data.correlationData,
					frequency: data.frequency,
					isLoggedMessage: data.isLoggedMessage,
					messageType: data.messageType,
					commandType: data.commandType,
					policyType: data.policyType,
					Parameters: {
						connect: modParameters,
					},
				},
			},
			transaction
		);

		serverLogger.info("Messaging Policy Successfully Generated: " + messagingPolicy.id, {
			documentId: messagingPolicy.id,
			documentName: messagingPolicy.topic,
			documentType: "MESSAGING_POLICY",
			operation: "CREATE",
			ref: {
				organizationId: communicationPolicy.organizationId,
				vendorId: communicationPolicy.vendorId,
				itemTypeId: communicationPolicy.itemTypeId,
				protocol: communicationPolicy.protocol,
				topic: messagingPolicy.topic,
				isTopicUnique: messagingPolicy.isTopicUnique,
				commandType: messagingPolicy.commandType,
				messageType: messagingPolicy.messageType,
				qos: messagingPolicy.QOS,
			},
		});

		return messagingPolicy;
	} catch (err) {
		throw err;
	}
}

/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */

export async function handleMessagingPolicyCreateMany(
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicyRelation[] },
	data: (handleMessagingPolicyData & { stopMessagingPolicy?: string; updateMessagingPolicies?: string[]; syncTimeout?: number })[]
) {
	if (data.filter((e) => e.policyType === "SYNC").length > 1) {
		throw new ServerError(
			"There are more than 1 messaging policy that has SYNC policy type. You are only allowed to send a maximum of 1 SYNC Message.",
			ErrorCodes.FAILED_TO_CREATE_DOCUMENT
		);
	}
	let messagingPolicies = await mongo.$transaction(
		async (transaction) => {
			let resp = await Promise.allSettled(
				data.map(async (e) => {
					e = {
						topic: e.topic,
						isTopicUnique: e.isTopicUnique,
						payloadCentricTopic: e.payloadCentricTopic,
						parameterIds: e.parameterIds,
						communicationPolicyId: e.communicationPolicyId,
						payloadFormat: e.payloadFormat,
						confPayloadFormat: e.confPayloadFormat,
						isPreFilled: e.isPreFilled,
						headers: e.headers,
						QOS: e.QOS,
						retain: e.retain,
						messageExpiry: e.messageExpiry,
						correlationData: e.correlationData,
						frequency: e.frequency,
						isLoggedMessage: e.isLoggedMessage,
						messageType: e.messageType,
						commandType: e.commandType,
						policyType: e.policyType,
						stopMessagingPolicy: e.stopMessagingPolicy,
						updateMessagingPolicies: e.updateMessagingPolicies,
						syncTimeout: e.syncTimeout,
					};

					let protocol = communicationPolicy?.protocol.toLowerCase();
					try {
						if (isValidTopicFormat(e.topic)) {
							e.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + e.topic;
						}
						if (
							communicationPolicy.Messages &&
							communicationPolicy.Messages.filter((message: any) => {
								return e.topic === message.topic;
							}).length > 0
						)
							throw new ServerError(
								"Communication Policy already has this Messaging Policy Topic Registered",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
						if (
							(e.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
							(e.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))
						) {
							throw new ServerError(
								"Messaging Policy Type already exists in this Communication Policy.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}

						if (e.isPreFilled || e.isPreFilled === undefined || e.isPreFilled === null) {
							let vendor = await srvcVendorReadById(communicationPolicy.vendorId);
							if (vendor && vendor.VendorAuthToken) {
								let vendorAuthToken = await srvcVendorAuthTokenReadById(vendor?.VendorAuthToken?.id);
								if (e.headers && isValidPayload(e.headers)) {
									if (vendorAuthToken?.headers && typeof vendorAuthToken.headers === "string" && isValidPayload(vendorAuthToken.headers)) {
										let messagingPolicyHeaders = JSON.parse(
											e.headers.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
										);
										let vendorHeaders = JSON.parse(
											vendorAuthToken.headers.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
										);
										let headers = { ...messagingPolicyHeaders, ...vendorHeaders };
										e.headers = JSON.stringify(headers);
									}
								} else if (vendorAuthToken?.headers && typeof vendorAuthToken.headers === "string" && isValidPayload(vendorAuthToken.headers)) {
									e.headers = vendorAuthToken.headers;
								}
							}
						} else if (e.headers) {
							e.headers = isValidPayload(e.headers) ? e.headers : undefined;
						}

						let parameters: string[] = [];

						if (
							e.payloadFormat &&
							(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
								communicationPolicy.messageStructure !== "@{payload}") ||
								((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
									communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))
						) {
							let messageStructure =
								communicationPolicy.messageStructure &&
									(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))
									? communicationPolicy.messageStructure
									: "";
							messageStructure =
								communicationPolicy.payloadCentricMessageStructure &&
									(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))
									? communicationPolicy.payloadCentricMessageStructure
									: messageStructure;
							let communicationPolicyTemplate = messageStructure.replace(deviceRegex, (match) => `"${match}"`);
							parameters = [...parameters, ...(e.payloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
							let string = e.payloadFormat;
							let matches = extractNestedStrings(string);

							for (let i = 0; i < matches.length; ++i) {
								if (
									(matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
									matches[i].split("}").length >= 2
								) {
									let result = `"${i}"`;
									for (let j = i + 1; j < matches.length; ++j) {
										while (matches[j].includes(matches[i])) {
											matches[j] = matches[j].replace(matches[i], result);
										}
									}
									while (string.includes(matches[i])) {
										string = string.replace(matches[i], result);
									}
								}
							}
							string = string.replace(/\.\.\./g, "");
							let result = JSON.parse(string);
							let extractedPayload: Record<string, any> = {};
							if (communicationPolicyTemplate.includes('..."@{payload}"')) {
								extractedPayload = processSpreadOfPayload(
									communicationPolicyTemplate,
									result,
									communicationPolicy.messageFormat || "JSON"
								);
							} else {
								extractedPayload = extractDataFromObjectTemplate(
									JSON.parse(communicationPolicyTemplate),
									result,
									deviceRegex,
									extractData
								);
							}
							for (let key in extractedPayload) {
								if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
									throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
								}
							}
						}

						if (
							e.confPayloadFormat &&
							(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
								communicationPolicy.confMessageStructure !== "@{payload}") ||
								((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
									communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))
						) {
							let confMessageStructure =
								communicationPolicy.confMessageStructure &&
									(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))
									? communicationPolicy.confMessageStructure
									: "";
							confMessageStructure =
								communicationPolicy.payloadCentricConfMessageStructure &&
									(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))
									? communicationPolicy.payloadCentricConfMessageStructure
									: confMessageStructure;
							let communicationPolicyTemplate = confMessageStructure.replace(deviceRegex, (match) => `"${match}"`);
							parameters = [...parameters, ...(e.confPayloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
							let string = e.confPayloadFormat;
							let matches = extractNestedStrings(string);

							for (let i = 0; i < matches.length; ++i) {
								if (
									(matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
									matches[i].split("}").length >= 2
								) {
									let result = `"${i}"`;
									for (let j = i + 1; j < matches.length; ++j) {
										while (matches[j].includes(matches[i])) {
											matches[j] = matches[j].replace(matches[i], result);
										}
									}
									while (string.includes(matches[i])) {
										string = string.replace(matches[i], result);
									}
								}
							}
							string = string.replace(/\.\.\./g, "");
							let result = JSON.parse(string);
							let extractedPayload: Record<string, any> = {};
							if (communicationPolicyTemplate.includes('..."@{payload}"')) {
								extractedPayload = processSpreadOfPayload(
									communicationPolicyTemplate,
									result,
									communicationPolicy.messageFormat || "JSON"
								);
							} else {
								extractedPayload = extractDataFromObjectTemplate(
									JSON.parse(communicationPolicyTemplate),
									result,
									deviceRegex,
									extractData
								);
							}
							for (let key in extractedPayload) {
								if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
									throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
								}
							}
						}
						parameters = [...new Set(parameters)];
						if (e.parameterIds) {
							const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
							if (!itemType)
								throw new ServerError(
									"Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							const allIncluded = e.parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
							if (!allIncluded) {
								throw new ServerError(
									"Invalid Parameters, Parameter is not associated with this Item Type or does not exist.",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							}
							if (parameters.length) {
								let dbParameters = (await srvcParameterReadManyById(e.parameterIds)).filter((e) => e);
								if (
									!parameters.every((parameter) =>
										dbParameters.find(
											(dbParameter) =>
												dbParameter?.name ===
												(parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)
										)
									)
								) {
									throw new ServerError(
										"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
										ErrorCodes.FAILED_TO_CREATE_DOCUMENT
									);
								}
							}
						} else if (parameters.length > 0) {
							throw new ServerError(
								"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						}

						const modParameters =
							e.parameterIds?.map((e: string) => {
								return { id: e };
							}) || [];
						e.communicationPolicyId = communicationPolicy?.id;
						const messagingPolicy = await srvcMessagingPolicyCreate(
							{
								data: {
									topic: e.topic,
									isTopicUnique: e.isTopicUnique,
									payloadCentricTopic: e.payloadCentricTopic,
									communicationPolicyId: e.communicationPolicyId,
									payloadFormat: e.payloadFormat,
									confPayloadFormat: e.confPayloadFormat,
									headers: e.headers,
									QOS: e.QOS,
									retain: e.retain,
									messageExpiry: e.messageExpiry,
									correlationData: e.correlationData,
									frequency: e.frequency,
									isLoggedMessage: e.isLoggedMessage,
									messageType: e.messageType,
									commandType: e.commandType,
									policyType: e.policyType,
									Parameters: {
										connect: modParameters,
									},
								},
							},
							transaction
						);
						serverLogger.info("Messaging Policy Successfully Generated: " + messagingPolicy.id, {
							documentId: messagingPolicy.id,
							documentName: messagingPolicy.topic,
							documentType: "MESSAGING_POLICY",
							operation: "CREATE",
							ref: {
								organizationId: communicationPolicy.organizationId,
								vendorId: communicationPolicy.vendorId,
								itemTypeId: communicationPolicy.itemTypeId,
								protocol: communicationPolicy.protocol,
								topic: messagingPolicy.topic,
								isTopicUnique: messagingPolicy.isTopicUnique,
								commandType: messagingPolicy.commandType,
								messageType: messagingPolicy.messageType,
								qos: messagingPolicy.QOS,
							},
						});
						return messagingPolicy;
					} catch (err) {
						throw err;
					}
				})
			);
			return resp.map((messagingPolicy) => {
				if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
					messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
				}
				return messagingPolicy;
			});
		},
		{ maxWait: 3000, timeout: 10000 }
	);

	messagingPolicies.map((messagingPolicy) => {
		if (messagingPolicy.status === "fulfilled") {
			srvcMessagingPolicyCache({ messagingPolicy: messagingPolicy.value }, "CREATE_MANY");
		}
	});

	return messagingPolicies;
}

/**
 * Handles the update of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyUpdate
 * @param {MessagingPolicy} messagingPolicy - The existing messaging policy object.
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for updating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy update.
 *
 */

export async function handleMessagingPolicyUpdate(
	messagingPolicy: MessagingPolicy,
	communicationPolicy: CommunicationPolicy & { Messages?: MessagingPolicyRelation[] },
	data: handleMessagingPolicyUpdateData & { stopMessagingPolicy?: string; updateMessagingPolicies?: string[]; syncTimeout?: number }
) {
	data = {
		topic: data.topic,
		isTopicUnique: data.isTopicUnique === undefined || data.isTopicUnique === null ? true : data.isTopicUnique,
		payloadCentricTopic: data.payloadCentricTopic,
		parameterIds: data.parameterIds,
		communicationPolicyId: data.communicationPolicyId,
		payloadFormat: data.payloadFormat,
		confPayloadFormat: data.confPayloadFormat,
		headers: data.headers,
		QOS: data.QOS,
		retain: data.retain,
		messageExpiry: data.messageExpiry,
		correlationData: data.correlationData,
		frequency: data.frequency,
		isLoggedMessage: data.isLoggedMessage,
		messageType: data.messageType,
		commandType: data.commandType,
		policyType: data.policyType,
		sessionConfigId: data.sessionConfigId,
		stopMessagingPolicy: data.stopMessagingPolicy,
		updateMessagingPolicies: data.updateMessagingPolicies,
		syncTimeout: data.syncTimeout,
	};

	try {
		if (data.headers) {
			data.headers = isValidPayload(data.headers) ? data.headers : undefined;
		}
		let parameterIds: string[] = [...messagingPolicy?.parameterIds];
		if (!(data.parameterIds instanceof Array)) {
			if (data.parameterIds && data.parameterIds.push) {
				data.parameterIds.push.forEach((e: string) => {
					if (!parameterIds.includes(e)) {
						parameterIds.push(e);
					}
				});
			}
			if (data?.parameterIds?.pop) {
				data.parameterIds.pop.forEach((e: string) => {
					if (parameterIds.includes(e)) {
						let index = parameterIds.indexOf(e);
						parameterIds.splice(index, 1);
					}
				});
			}
		} else {
			parameterIds = data.parameterIds;
		}
		let protocol = communicationPolicy?.protocol.toLowerCase();
		if (data.topic && isValidTopicFormat(data.topic)) {
			data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
		}
		if (
			communicationPolicy.Messages &&
			communicationPolicy.Messages.filter((e: any) => {
				return e.topic === data.topic;
			}).length > 0
		)
			throw new ServerError("Communication Policy already has this Messaging Policy Topic Registered", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		let messagePolicyTypes = communicationPolicy.Messages?.filter((e) => e.id !== messagingPolicy.id).map((e) => e.policyType);
		if (
			(data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
			(data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))
		) {
			throw new ServerError("Messaging Policy Type already exists in this Communication Policy.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}

		let parameters: string[] = [];
		if (
			data.payloadFormat &&
			(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
				communicationPolicy.messageStructure !== "@{payload}") ||
				((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
					communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))
		) {
			let messageStructure =
				communicationPolicy.messageStructure &&
					(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
					? communicationPolicy.messageStructure
					: "";
			messageStructure =
				communicationPolicy.payloadCentricMessageStructure &&
					(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
					? communicationPolicy.payloadCentricMessageStructure
					: messageStructure;
			let communicationPolicyTemplate = messageStructure.replace(deviceRegex, (match) => `"${match}"`);
			parameters = [...parameters, ...(data.payloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
			let string = data.payloadFormat;
			let matches = extractNestedStrings(string);

			for (let i = 0; i < matches.length; ++i) {
				if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
					let result = `"${i}"`;
					for (let j = i + 1; j < matches.length; ++j) {
						while (matches[j].includes(matches[i])) {
							matches[j] = matches[j].replace(matches[i], result);
						}
					}
					while (string.includes(matches[i])) {
						string = string.replace(matches[i], result);
					}
				}
			}
			string = string.replace(/\.\.\./g, "");
			let result = JSON.parse(string);
			let extractedPayload: Record<string, any> = {};
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
			} else {
				extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), result, deviceRegex, extractData);
			}
			for (let key in extractedPayload) {
				if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
					throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				}
			}
		}

		if (
			data.confPayloadFormat &&
			(((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
				communicationPolicy.confMessageStructure !== "@{payload}") ||
				((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
					communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))
		) {
			let confMessageStructure =
				communicationPolicy.confMessageStructure &&
					(communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
					? communicationPolicy.confMessageStructure
					: "";
			confMessageStructure =
				communicationPolicy.payloadCentricConfMessageStructure &&
					(communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
					? communicationPolicy.payloadCentricConfMessageStructure
					: confMessageStructure;
			let communicationPolicyTemplate = confMessageStructure.replace(deviceRegex, (match) => `"${match}"`);
			parameters = [...parameters, ...(data.confPayloadFormat.match(paramRegex)?.map((match) => match.slice(2, -1)) || [])];
			let string = data.confPayloadFormat;
			let matches = extractNestedStrings(string);

			for (let i = 0; i < matches.length; ++i) {
				if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
					let result = `"${i}"`;
					for (let j = i + 1; j < matches.length; ++j) {
						while (matches[j].includes(matches[i])) {
							matches[j] = matches[j].replace(matches[i], result);
						}
					}
					while (string.includes(matches[i])) {
						string = string.replace(matches[i], result);
					}
				}
			}
			string = string.replace(/\.\.\./g, "");
			let result = JSON.parse(string);
			let extractedPayload: Record<string, any> = {};
			if (communicationPolicyTemplate.includes('..."@{payload}"')) {
				extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
			} else {
				extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), result, deviceRegex, extractData);
			}
			for (let key in extractedPayload) {
				if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
					throw new ServerError("Invalid payload structure has been sent", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
				}
			}
		}

		if (parameterIds && parameterIds.length > 0) {
			const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
			if (!itemType)
				throw new ServerError(
					"Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			const allIncluded = parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new ServerError(
					"Invalid Parameters, Parameter is not associated with this Item Type or does not exist.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (parameters.length) {
				let dbParameters = (await srvcParameterReadManyById(parameterIds)).filter((e) => e);
				if (
					!parameters.every((parameter) =>
						dbParameters.find(
							(dbParameter) =>
								dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)
						)
					)
				) {
					throw new ServerError(
						"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
						ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
					);
				}
			}
		} else if (parameters.length > 0) {
			throw new ServerError(
				"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
				ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
			);
		}
		parameters = [...new Set(parameters)];
		if (parameterIds && parameterIds.length > 0) {
			const itemType = await srvcItemTypeReadById(communicationPolicy.itemTypeId);
			if (!itemType)
				throw new ServerError(
					"Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			const allIncluded = parameterIds.every((val: any) => itemType?.parameterIds.includes(val));
			if (!allIncluded) {
				throw new ServerError(
					"Invalid Parameters, Parameter is not associated with this Item Type or does not exist.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			if (parameters.length > 0) {
				let dbParameters = (await srvcParameterReadManyById(parameterIds)).filter((e) => e);
				if (
					!parameters.every((parameter) =>
						dbParameters.find(
							(dbParameter) =>
								dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)
						)
					)
				) {
					throw new ServerError(
						"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
						ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
					);
				}
			}
		} else if (parameters.length > 0) {
			let dbParameters = (await srvcParameterReadManyById(messagingPolicy.parameterIds)).filter((e) => e);
			if (
				!parameters.every((parameter) =>
					dbParameters.find(
						(dbParameter) => dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)
					)
				)
			) {
				throw new ServerError(
					"PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
		}

		if (data.sessionConfigId && data.sessionConfigId !== messagingPolicy.sessionConfigId) {
			if (messagingPolicy.sessionConfigId) {
				let sessionConfig = await srvcDeviceSessionConfigReadById(messagingPolicy.sessionConfigId);
				if (sessionConfig) {
					//! This check is to see if the messaging policy actually belongs to the sessionConfig or not.
					if (
						sessionConfig.start === messagingPolicy.id ||
						sessionConfig.stop === messagingPolicy.id ||
						sessionConfig.updates.includes(messagingPolicy.id)
					) {
						//! If update logic for sessionConfig is incorrect, implement transaction and then remove id from session config update using that Id.
						throw new ServerError(
							`Messaging Policy: ${messagingPolicy.id} is part of a session config's messaging policy. Either change the messaging policy or delete the session config document.`,
							ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
						);
					}
				}
			}
		}
		const updatedMessagingPolicy = await srvcMessagingPolicyUpdate({
			where: { id: messagingPolicy.id },
			data: {
				topic: data.topic,
				payloadCentricTopic: data.payloadCentricTopic,
				parameterIds: data.parameterIds,
				communicationPolicyId: data.communicationPolicyId,
				payloadFormat: data.payloadFormat,
				confPayloadFormat: data.confPayloadFormat,
				headers: data.headers,
				QOS: data.QOS,
				retain: data.retain,
				messageExpiry: data.messageExpiry,
				correlationData: data.correlationData,
				frequency: data.frequency,
				isLoggedMessage: data.isLoggedMessage,
				messageType: data.messageType,
				commandType: data.commandType,
				policyType: data.policyType,
				sessionConfigId: data.sessionConfigId,
			},
		});
		serverLogger.info("Messaging Policy Successfully Updated: " + updatedMessagingPolicy?.id, {
			documentId: updatedMessagingPolicy?.id,
			documentName: updatedMessagingPolicy?.topic,
			documentType: "MESSAGING_POLICY",
			operation: "UPDATE",
			ref: {
				organizationId: communicationPolicy?.organizationId,
				vendorId: communicationPolicy?.vendorId,
				itemTypeId: communicationPolicy?.itemTypeId,
				protocol: communicationPolicy?.protocol,
				topic: updatedMessagingPolicy?.topic,
				isTopicUnique: updatedMessagingPolicy?.isTopicUnique,
				commandType: updatedMessagingPolicy?.commandType,
				messageType: updatedMessagingPolicy?.messageType,
				qos: updatedMessagingPolicy?.QOS,
			},
		});
		return updatedMessagingPolicy;
	} catch (err) {
		throw err;
	}
}

export async function handleMessagingPolicyDelete(messagingPolicy: MessagingPolicy) {
	if (messagingPolicy.sessionConfigId) {
		let sessionConfig = await srvcDeviceSessionConfigReadById(messagingPolicy.sessionConfigId);
		if (sessionConfig) {
			if (sessionConfig.start === messagingPolicy.id || sessionConfig.stop === messagingPolicy.id) {
				throw new ServerError(
					"This Messaging Policy [" +
					messagingPolicy.id +
					"] belongs to a Start/Stop message of a sessionConfig. To delete this messaging policy, remove the messaging policy from the sessionConfig it belongs to.",
					ErrorCodes.FAILED_TO_DELETE_DOCUMENT
				);
			} else {
				await srvcDeviceSessionConfigUpdate({
					where: {
						id: sessionConfig.id,
					},
					data: {
						updates: sessionConfig.updates.filter((e) => e !== messagingPolicy.id),
					},
				});
			}
		}
	}
	let deletedMessagingPolicy = await srvcMessagingPolicyDelete({ where: { id: messagingPolicy?.id } });
	serverLogger.info("Messaging Policy Successfully Deleted: " + deletedMessagingPolicy?.id, {
		documentId: deletedMessagingPolicy?.id,
		documentName: deletedMessagingPolicy?.topic,
		documentType: "MESSAGING_POLICY",
		operation: "DELETE",
		ref: {
			organizationId: deletedMessagingPolicy?.CommunicationPolicy?.organizationId,
			vendorId: deletedMessagingPolicy?.CommunicationPolicy?.vendorId,
			itemTypeId: deletedMessagingPolicy?.CommunicationPolicy?.itemTypeId,
			protocol: deletedMessagingPolicy?.CommunicationPolicy?.protocol,
			topic: deletedMessagingPolicy?.topic,
			isTopicUnique: deletedMessagingPolicy?.isTopicUnique,
			commandType: deletedMessagingPolicy?.commandType,
			messageType: deletedMessagingPolicy?.messageType,
			qos: deletedMessagingPolicy?.QOS,
		},
	});
	return deletedMessagingPolicy;
}

export async function handleSessionConfigCreate(data: handleSessionConfigData) {
	data = {
		start: data.start,
		stop: data.stop,
		timeout: data.timeout,
		updates: data.updates,
	};

	try {
		let messagingPolicies = await srvcMessagingPolicyReadManyById([...data.updates, data.start, data.stop]);
		if (messagingPolicies.find((e) => !e)) {
			throw new ServerError(
				"Session Config: There are one or many messaging policy ids that don't exist in database!",
				ErrorCodes.FAILED_TO_CREATE_DOCUMENT
			);
		}
		if (messagingPolicies.filter((e) => e!.sessionConfigId).length > 0) {
			throw new ServerError(
				"Session Config: There are one or more messaging policies that belong to a sessionConfig. Either change the messaging policy or delete the session config document.",
				ErrorCodes.FAILED_TO_CREATE_DOCUMENT
			);
		}
		let sessionConfig = await srvcDeviceSessionConfigCreate({
			data: {
				...data,
			},
		});
		await srvcMessagingPolicyUpdateMany({
			where: {
				id: {
					in: messagingPolicies.filter((e) => e).map((e) => e!.id),
				},
			},
			data: {
				sessionConfigId: sessionConfig.id,
			},
		});

		serverLogger.info("Session Successfully Generated: " + sessionConfig?.id, {
			documentId: sessionConfig?.id,
			documentType: "DEVICE_SESSION_CONFIG",
			operation: "CREATE",
		});

		return sessionConfig;
	} catch (err) {
		throw err;
	}
}

export async function handleSessionConfigDelete(sessionConfig: DeviceSessionConfig) {
	try {
		const { sessionConfig: deletedSessionConfig } = await mongo.$transaction(
			async (transaction) => {
				let sessions = await srvcDeviceSessionReadMany({
					where: {
						deviceSessionConfigId: sessionConfig.id,
						isActive: true,
					},
				});

				if (sessions.length > 0) {
					throw new ServerError(
						"Session Config: There are one or many active sessions using this sessionConfig. Cannot delete until they end their session!",
						ErrorCodes.FAILED_TO_DELETE_DOCUMENT
					);
				}

				await srvcMessagingPolicyUpdateMany(
					{
						where: {
							id: {
								in: [...sessionConfig.updates, sessionConfig.start, sessionConfig.stop],
							},
						},
						data: {
							sessionConfigId: null,
						},
					},
					transaction
				);

				await srvcDeviceSessionDeleteMany(
					{
						where: {
							deviceSessionConfigId: sessionConfig.id,
							isActive: false,
						},
					},
					transaction
				);

				await srvcDeviceSessionConfigDelete(
					{
						//! If all sessions are not deleted, prisma will throw an error when I try deleting sessionConfig. Later try processing that error into another message.
						where: {
							id: sessionConfig.id,
						},
					},
					transaction
				);
				serverLogger.info("Session Successfully Deleted: " + sessionConfig?.id, {
					documentId: sessionConfig?.id,
					documentType: "DEVICE_SESSION_CONFIG",
					operation: "DELETE",
				});
				return {
					sessionConfig,
				};
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		return deletedSessionConfig;
	} catch (err) {
		throw err;
	}
}

/**
 * Generates and creates base messaging policies for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseMessagingPolicies
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base messaging policies.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the generated base messaging policies.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */

export async function generateBaseMessagingPolicies(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction) {
	try {
		let baseParams = await generateBaseParameters(communicationPolicy, transaction);
		let protocol = communicationPolicy.protocol.toLowerCase();
		if (baseParams) {
			const promiseArray: Promise<any>[] = [];
			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/sync`,
							policyType: "SYNC",
							commandType: "SUBSCRIBE",
							messageType: "AUTHENTICATE",
							communicationPolicyId: communicationPolicy.id,
							QOS: 3,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"componentIds": @{componentIds}, "deviceId": @{deviceId}, "publicKey": @{publicKey}}}'
									: '{"transactionId": @{transactionId}, "payload": {"componentIds": @{componentIds}, "deviceId": @{deviceId}, "publicKey": @{publicKey}}}',
							confPayloadFormat:
								protocol === "http"
									? '{"payload": {"sync": ${status}}}'
									: '{"transactionId": @{transactionId}, "payload": {"sync": ${status}}}',
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/bluetooth`,
							policyType: "BLUETOOTH",
							commandType: "SUBSCRIBE",
							messageType: "UPDATE",
							communicationPolicyId: communicationPolicy.id,
							QOS: 2,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"bluetooth": ${status}}}'
									: '{"transactionId": @{transactionId}, "payload": {"bluetooth": ${status}}}',
							confPayloadFormat:
								protocol === "http"
									? '{"payload": {"bluetooth": ${status}}}'
									: '{"transactionId": @{transactionId}, "payload": {"bluetooth": ${status}}}',
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/request`,
							policyType: "OTA",
							commandType: "SUBSCRIBE",
							messageType: "UPDATE",
							communicationPolicyId: communicationPolicy.id,
							parameterIds: [],
							QOS: 3,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"actionId": @{actionId}}}'
									: '{"transactionId": @{transactionId}, "payload": {"actionId": @{actionId}}}',
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/validate`,
							policyType: "OTA",
							commandType: "PUBLISH",
							messageType: "UPDATE",
							communicationPolicyId: communicationPolicy.id,
							QOS: 3,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"otaRequestActionId": ${otaRequestActionId}, "secret": ${secret}}}'
									: '{"transactionId": @{transactionId}, "payload": {"otaRequestActionId": ${otaRequestActionId}, "secret": ${secret}}}',
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/initialize`,
							policyType: "OTA",
							commandType: "SUBSCRIBE",
							messageType: "UPDATE",
							communicationPolicyId: communicationPolicy.id,
							parameterIds: [],
							QOS: 3,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"url": @{url}}}'
									: '{"transactionId": @{transactionId}, "payload": {"url": @{url}}}',
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);
			let parameterId = await mongo.parameter.findFirst({
				where: {
					name: "data",
					vendorId: communicationPolicy.vendorId,
				},
				select: {
					id: true,
				},
			});
			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/publish`,
							policyType: "EXECUTE",
							commandType: "PUBLISH",
							messageType: "NOTIFICATION",
							communicationPolicyId: communicationPolicy.id,
							parameterIds: parameterId?.id ? [parameterId?.id] : [],
							QOS: 1,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"data": ${data}}}'
									: '{"transactionId": @{transactionId}, "payload": {"data": ${data}}}',
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			promiseArray.push(
				srvcMessagingPolicyCreate(
					{
						data: {
							topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/publish/boot`,
							policyType: "BOOT",
							commandType: "PUBLISH",
							messageType: "CONNECTION",
							communicationPolicyId: communicationPolicy.id,
							QOS: 1,
							retain: true,
							payloadFormat:
								protocol === "http"
									? '{"payload": {"boot": ${status}, "data": ${data}}}'
									: '{"transactionId": @{transactionId}, "payload": {"boot": ${status}, "data": ${data}}}',
							confPayloadFormat: "",
						},
					},
					transaction
				)
			);

			const [
				syncMessagePolicy,
				lockUnlockMessagePolicy,
				otaRequestMessagePolicy,
				otaValidateMessagePolicy,
				otaInitializeMessagePolicy,
				publishMessagePolicy,
				bootMessagePolicy,
			] = await Promise.all(promiseArray);

			await Promise.all([
				srvcParameterUpdate(
					{
						where: { id: baseParams.statusParam.id },
						data: { messagingPolicyIds: { push: [syncMessagePolicy.id, lockUnlockMessagePolicy.id, bootMessagePolicy.id] } },
					},
					transaction
				),
				srvcParameterUpdate(
					{ where: { id: baseParams.secret.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } },
					transaction
				),
				srvcParameterUpdate(
					{ where: { id: baseParams.otaRequestActionId.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } },
					transaction
				),
				srvcParameterUpdate(
					{
						where: { id: baseParams.dataParam.id },
						data: { messagingPolicyIds: { push: [publishMessagePolicy.id, bootMessagePolicy.id] } },
					},
					transaction
				),
			]);

			return {
				syncMessagePolicy,
				lockUnlockMessagePolicy,
				publishMessagePolicy,
				otaRequestMessagePolicy,
				otaValidateMessagePolicy,
				otaInitializeMessagePolicy,
				bootMessagePolicy,
			};
		}
	} catch (err) {
		throw err;
	}
}

/**
 * Generates and retrieves base parameters for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseParameters
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base parameters.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<?Object>} - A promise that resolves to an object containing the generated base parameters, or `null` if any base parameter is not found.
 *
 * @throws {Error} If there is an error during the base parameter generation.
 *
 */

export async function generateBaseParameters(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction) {
	const promiseArray: Promise<any>[] = [];
	promiseArray.push(
		srvcParameterReadFirst(
			{
				where: {
					name: "status",
					type: "BOOLEAN",
					vendorId: communicationPolicy.vendorId,
					itemTypeIds: { has: communicationPolicy.itemTypeId },
				},
			},
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{ where: { name: "data", type: "JSON", vendorId: communicationPolicy.vendorId, itemTypeIds: { has: communicationPolicy.itemTypeId } } },
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{
				where: {
					name: "otaActionIdRequest",
					type: "STRING",
					vendorId: communicationPolicy.vendorId,
					itemTypeIds: { has: communicationPolicy.itemTypeId },
				},
			},
			transaction
		)
	);
	promiseArray.push(
		srvcParameterReadFirst(
			{
				where: {
					name: "secret",
					type: "STRING",
					vendorId: communicationPolicy.vendorId,
					itemTypeIds: { has: communicationPolicy.itemTypeId },
				},
			},
			transaction
		)
	);
	let [statusParam, dataParam, otaRequestActionId, secret] = await Promise.all(promiseArray);
	if (!statusParam || !dataParam || !otaRequestActionId || !secret) {
		return null;
	}
	return { statusParam, otaRequestActionId, dataParam, secret };
}

function isValidTopicFormat(topic: string) {
	const protocols = Object.values($Enums.ProtocolType);
	for (let protocol of protocols) {
		if (
			topic.startsWith(`${protocol.toLowerCase()}/device/@{deviceId}/`) ||
			topic.startsWith(`${protocol.toLowerCase()}/group/@{groupName}/`) ||
			topic.startsWith(`${protocol.toLowerCase()}/device/@{operation.removeQuotes(@{deviceId})}/`) ||
			topic.startsWith(`${protocol.toLowerCase()}/device/@{operation.removeQuotes(@{groupName})}/`)
		) {
			return false;
		}
	}
	return true;
}