import { postgres } from "../../core/prisma";
import {
	srvcActionSequenceReadById,
	srvcActionTemplateReadById,
	srvcActionTemplateReadFirst,
	srvcDeviceReadById,
	srvcSpaceReadById,
	srvcTriggerCache,
	srvcTriggerCreate,
	srvcTriggerReadById,
	srvcTriggerUpdate,
} from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { Trigger } from "../../core/prisma/generated/postgresClient";

type handleTriggerCreateData = {
	name: string;
	order: number;
	DeviceId: string;
	ActionTemplateId: string;
	actionSequenceId: string;
	payload?: Record<string, any>;
};

type handleTriggerUpdateData = {
	name?: string;
	order?: number;
	DeviceId?: string;
	ActionTemplateId?: string;
	actionSequenceId?: string;
	payload?: Record<string, any>;
};

/**
 * Function to handle the creation of a trigger based on the provided data.
 *
 * @async
 * @function
 * @name handleTriggerCreate
 * @param {handleTriggerData} data - Data containing information for trigger creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created trigger and its associated vendor.
 *
 * @throws {Error} If an error occurs during the trigger creation process.
 *
 */
export async function handleTriggerCreate(data: handleTriggerCreateData) {
	try {
		data = {
			name: data.name,
			order: data.order,
			DeviceId: data.DeviceId,
			ActionTemplateId: data.ActionTemplateId,
			actionSequenceId: data.actionSequenceId,
			payload: data.payload,
		};
		const trigger = await postgres.$transaction(
			async (transaction) => {
				let device = await srvcDeviceReadById(data.DeviceId);
				if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				let actionTemplate = await srvcActionTemplateReadById(data.ActionTemplateId);
				if (!actionTemplate)
					throw new ServerError("Invalid ActionTemplateId, review if ActionTemplate Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (actionTemplate.itemId !== device.itemId)
					throw new ServerError("Device Does not exist in the provided ActionTemplate", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				let actionSequence = await srvcActionSequenceReadById(data.actionSequenceId);
				if (!actionSequence)
					throw new ServerError("Invalid ActionSequenceId, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				let space = await srvcSpaceReadById(actionSequence.spaceId);
				if (!space)
					throw new ServerError(
						"Invalid ActionSequence's Space, review if ActionSequence's Space Exists",
						ErrorCodes.FAILED_TO_CREATE_DOCUMENT
					);
				if (!space.DeviceIds.includes(device.id))
					throw new ServerError("Invalid Device Id, Device must exist in ActionSequence's Space", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

				const trigger = await srvcTriggerCreate({ data: data }, transaction);
				return trigger;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		serverLogger.info("Trigger Successfully Generated: " + trigger.id, {
			documentId: trigger.id,
			documentName: trigger.name,
			operation: "CREATE",
			ref: {
				name: trigger.name,
				order: trigger.order,
				DeviceId: trigger.DeviceId,
				ActionTemplateId: trigger.ActionTemplateId,
				actionSequenceId: trigger.actionSequenceId,
			},
		});
		srvcTriggerCache(
			{
				ActionSequence: trigger.ActionSequence,
				Trigger: trigger,
			},
			"CREATE"
		);

		return { trigger };
	} catch (err) {
		//
		throw err;
	}
}

export async function handleTriggerCreateMany(data: handleTriggerCreateData[]) {
	try {
		let triggers = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleTriggerCreateData) => {
						e = {
							name: e.name,
							order: e.order,
							DeviceId: e.DeviceId,
							ActionTemplateId: e.ActionTemplateId,
							actionSequenceId: e.actionSequenceId,
							payload: e.payload,
						};

						let device = await srvcDeviceReadById(e.DeviceId);
						if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let actionTemplate = await srvcActionTemplateReadById(e.ActionTemplateId);
						if (!actionTemplate)
							throw new ServerError("Invalid ActionTemplateId, review if ActionTemplate Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						if (actionTemplate.itemId !== device.itemId)
							throw new ServerError("Device Does not exist in the provided ActionTemplate", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let actionSequence = await srvcActionSequenceReadById(e.actionSequenceId);
						if (!actionSequence)
							throw new ServerError("Invalid ActionSequenceId, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let space = await srvcSpaceReadById(actionSequence.spaceId);
						if (!space)
							throw new ServerError(
								"Invalid ActionSequence's Space, review if ActionSequence's Space Exists",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (!space.DeviceIds.includes(device.id))
							throw new ServerError(
								"Invalid Device Id, Device must exist in ActionSequence's Space",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						const trigger = await srvcTriggerCreate(
							{
								data: e,
							},
							transaction
						);

						serverLogger.info("Trigger Successfully Generated: " + trigger.id, {
							documentId: trigger.id,
							documentName: trigger.name,
							documentType: "TRIGGER",
							operation: "CREATE",
							ref: {
								name: trigger.name,
								order: trigger.order,
								DeviceId: trigger.DeviceId,
								ActionTemplateId: trigger.ActionTemplateId,
								actionSequenceId: trigger.actionSequenceId,
							},
						});
						return { trigger, actionSequence };
					})
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		triggers.map((trigger) => {
			if (trigger.status === "fulfilled") {
				srvcTriggerCache(
					{
						ActionSequence: trigger.value.actionSequence,
						Trigger: trigger.value.trigger,
					},
					"CREATE_MANY"
				);
			} else if (trigger.status === "rejected" && trigger.reason) {
				trigger.reason = { message: trigger.reason.message, stack: trigger.reason.stack };
			}
			return trigger;
		});
		return triggers;
	} catch (err) {
		throw err;
	}
}

/**
 * Function to handle the update of a trigger based on the provided data.
 *
 * @async
 * @function
 * @name handleTriggerUpdate
 * @param {Trigger} trigger - The trigger to be updated.
 * @param {handleTriggerData} data - Data containing information for trigger update.
 * @returns {Promise<Trigger>} - A promise that resolves to the updated trigger.
 *
 * @throws {Error} If an error occurs during the trigger update process.
 *
 */
export async function handleTriggerUpdate(params: { trigger: Trigger; data: handleTriggerUpdateData }) {
	try {
		params.data = {
			name: params.data.name,
			order: params.data.order,
			DeviceId: params.data.DeviceId,
			ActionTemplateId: params.data.ActionTemplateId,
			actionSequenceId: params.data.actionSequenceId,
			payload: params.data.payload,
		};

		let device = await srvcDeviceReadById(params.data.DeviceId ? params.data.DeviceId : params.trigger.DeviceId);
		if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let actionTemplate = await srvcActionTemplateReadById(
			params.data.ActionTemplateId ? params.data.ActionTemplateId : params.trigger.ActionTemplateId
		);
		if (!actionTemplate) throw new ServerError("Invalid ActionTemplateId, review if ActionTemplate Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (actionTemplate.itemId !== device.itemId)
			throw new ServerError("Device Does not exist in the provided ActionTemplate", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

		let actionSequence = await srvcActionSequenceReadById(
			params.data.actionSequenceId ? params.data.actionSequenceId : params.trigger.actionSequenceId
		);
		if (!actionSequence) throw new ServerError("Invalid ActionSequenceId, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

		let space = await srvcSpaceReadById(actionSequence.spaceId);
		if (!space) throw new ServerError("Invalid SpaceId, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (!space?.DeviceIds || !space?.DeviceIds.includes(device.id))
			throw new ServerError("Device Does not exist in the provided Space", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

		const updatedTrigger = await srvcTriggerUpdate({ where: { id: params.trigger.id }, data: params.data });

		serverLogger.info("Trigger Successfully Updated: " + updatedTrigger.id, {
			documentId: updatedTrigger.id,
			documentName: updatedTrigger.name,
			operation: "UPDATE",
			ref: {
				name: updatedTrigger.name,
				order: updatedTrigger.order,
				DeviceId: updatedTrigger.DeviceId,
				ActionTemplateId: updatedTrigger.ActionTemplateId,
				actionSequenceId: updatedTrigger.actionSequenceId,
			},
		});
		srvcTriggerCache(
			{
				ActionSequence: updatedTrigger.ActionSequence,
				Trigger: updatedTrigger,
			},
			"UPDATE"
		);
		return updatedTrigger;
	} catch (err) {
		//
		throw err;
	}
}

export async function handleTriggerUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		order?: number;
		DeviceId?: string;
		ActionTemplateId?: string;
		actionSequenceId?: string;
		payload?: string;
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let triggers = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (_triggers: {
							id: string;
							name?: string;
							order?: number;
							DeviceId?: string;
							ActionTemplateId?: string;
							actionSequenceId?: string;
							payload?: string;
						}) => {
							let trigger = await srvcTriggerReadById(_triggers.id);
							if (!trigger)
								throw new ServerError(
									"Could not find the specified Trigger. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							_triggers = {
								id: _triggers.id,
								name: _triggers.name,
								order: _triggers.order,
								DeviceId: _triggers.DeviceId,
								ActionTemplateId: _triggers.ActionTemplateId,
								actionSequenceId: _triggers.actionSequenceId,
								payload: _triggers.payload,
							};

							let device = await srvcDeviceReadById(_triggers.DeviceId ? _triggers.DeviceId : trigger.DeviceId);
							if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							let actionTemplate = await srvcActionTemplateReadById(
								_triggers.ActionTemplateId ? _triggers.ActionTemplateId : trigger.ActionTemplateId
							);
							if (!actionTemplate)
								throw new ServerError(
									"Invalid ActionTemplateId, review if ActionTemplate Exists",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
							if (actionTemplate.itemId !== device.itemId)
								throw new ServerError("Device Does not exist in the provided ActionTemplate", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

							let actionSequence = await srvcActionSequenceReadById(
								_triggers.actionSequenceId ? _triggers.actionSequenceId : trigger.actionSequenceId
							);
							if (!actionSequence)
								throw new ServerError(
									"Invalid ActionSequenceId, review if ActionSequence Exists",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);

							let space = await srvcSpaceReadById(actionSequence.spaceId);
							if (!space) throw new ServerError("Invalid SpaceId, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							if (!space?.DeviceIds || !space?.DeviceIds.includes(device.id))
								throw new ServerError("Device Does not exist in the provided Space", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

							const updatedTrigger = await srvcTriggerUpdate(
								{
									where: { id: trigger.id },
									data: _triggers,
								},
								transaction
							);
							documentStore.push({
								documentId: updatedTrigger.id,
								newDocument: updatedTrigger,
								oldDocument: trigger,
								requestedUpdate: params.data,
								documentName: "TRIGGER",
							});
							serverLogger.info("Trigger Successfully UPDATED: " + updatedTrigger.id, {
								documentId: updatedTrigger.id,
								documentName: updatedTrigger.name,
								documentType: "TRIGGER",
								operation: "UPDATE",
								ref: {
									name: updatedTrigger.name,
									order: updatedTrigger.order,
									DeviceId: updatedTrigger.DeviceId,
									ActionTemplateId: updatedTrigger.ActionTemplateId,
									actionSequenceId: updatedTrigger.actionSequenceId,
								},
							});
							return { updatedTrigger };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		triggers.map((trigger) => {
			if (trigger.status === "fulfilled") {
				srvcTriggerCache(
					{
						ActionSequence: trigger.value.updatedTrigger.ActionSequence,
						Trigger: trigger.value.updatedTrigger,
					},
					"UPDATE_MANY"
				);
			} else if (trigger.status === "rejected" && trigger.reason) {
				trigger.reason = { message: trigger.reason.message, stack: trigger.reason.stack };
			}
			return trigger;
		});
		return { triggers, documentStore };
	} catch (err) {
		throw err;
	}
}

export async function handleTriggerCreateDuplicates(data: {
	name: string;
	order: number;
	DeviceId: string;
	utterences: string[];
	actionSequenceId: string;
	payload?: Record<string, any>;
}) {
	try {
		const device = await srvcDeviceReadById(data.DeviceId);
		if (!device) throw new ServerError("Invalid DeviceId, review if Device Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (data.utterences.length === 0) throw new ServerError("No Utterences provided", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let triggers = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.utterences.map(async (utterence: string) => {
						let actionTemplate = await srvcActionTemplateReadFirst({
							where: {
								itemId: device.Item.id,
								utterences: {
									has: utterence,
								},
							},
							include: {
								MessagingPolicy: true,
								ActionTemplateParameters: true,
							},
						});
						if (!actionTemplate)
							throw new ServerError("Invalid ActionTemplateId, review if ActionTemplate Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let actionSequence = await srvcActionSequenceReadById(data.actionSequenceId);
						if (!actionSequence)
							throw new ServerError("Invalid ActionSequenceId, review if ActionSequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let space = await srvcSpaceReadById(actionSequence.spaceId);
						if (!space)
							throw new ServerError(
								"Invalid ActionSequence's Space, review if ActionSequence's Space Exists",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						if (!space.DeviceIds.includes(device.id))
							throw new ServerError(
								"Invalid Device Id, Device must exist in ActionSequence's Space",
								ErrorCodes.FAILED_TO_CREATE_DOCUMENT
							);
						const modData = {
							name: data.name + "_" + utterence,
							order: data.order,
							DeviceId: data.DeviceId,
							ActionTemplateId: actionTemplate.id,
							actionSequenceId: data.actionSequenceId,
							payload: data.payload,
						};
						const trigger = await srvcTriggerCreate({ data: modData }, transaction);
						serverLogger.info("Trigger Successfully Generated: " + trigger.id, {
							documentId: trigger.id,
							documentName: trigger.name,
							documentType: "TRIGGER",
							operation: "CREATE",
							ref: {
								name: trigger.name,
								order: trigger.order,
								DeviceId: trigger.DeviceId,
								ActionTemplateId: trigger.ActionTemplateId,
								actionSequenceId: trigger.actionSequenceId,
							},
						});
						return { trigger };
					})
				);
				return resp;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		triggers.map((trigger) => {
			if (trigger.status === "fulfilled") {
				srvcTriggerCache(
					{
						ActionSequence: trigger.value.trigger.ActionSequence,
						Trigger: trigger.value.trigger,
					},
					"CREATE_MANY"
				);
			} else if (trigger.status === "rejected" && trigger.reason) {
				trigger.reason = { message: trigger.reason.message, stack: trigger.reason.stack };
			}
			return trigger;
		});
		return triggers;
	} catch (err) {
		throw err;
	}
}
