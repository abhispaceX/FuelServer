import { postgres } from "../../core/prisma";
import {
	srvcActionSequenceCache,
	srvcActionSequenceCreate,
	srvcActionSequenceReadById,
	srvcActionSequenceReadByIdType,
	srvcActionSequenceUpdate,
	srvcAutomationLogReadById,
	srvcConditionCreate,
	srvcConditionCreateType,
	srvcConditionUpdate,
	srvcCycleCreate,
	srvcCycleCreateType,
	srvcCycleUpdate,
	srvcParameterReadById,
	srvcSceneReadById,
	srvcSpaceReadById,
} from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { $Enums } from "../../core/prisma/generated/postgresClient";

type handleCreateActionSequenceData = {
	name: string;
	order: number;
	sceneId: string;
	spaceId: string;
	automationLogId?: string;
	cycle?: {
		Occurance: $Enums.CycleOccurance;
	};
	condition?: {
		ParameterId: string;
		rangeMin?: number;
		rangeMax?: number;
		isMet?: boolean;
	};
};

type handleUpdateActionSequenceData = {
	name?: string;
	order?: number;
	sceneId?: string;
	spaceId?: string;
	automationLogId?: string;
	cycle?: {
		Occurance?: $Enums.CycleOccurance;
	};
	condition?: {
		ParameterId?: string;
		rangeMin?: number;
		rangeMax?: number;
		isMet?: boolean;
	};
};

/**
 * Function to handle the creation of a actionSequence based on the provided data.
 *
 * @async
 * @function
 * @name handleActionSequenceCreate
 * @param {handleActionSequenceData} data - Data containing information for actionSequence creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created actionSequence and its associated vendor.
 *
 * @throws {Error} If an error occurs during the actionSequence creation process.
 *
 */
export async function handleActionSequenceCreate(data: handleCreateActionSequenceData) {
	try {
		data = {
			name: data.name,
			order: data.order,
			sceneId: data.sceneId,
			spaceId: data.spaceId,
			automationLogId: data.automationLogId,
			cycle: data.cycle,
			condition: data.condition,
		};
		const actionSequence = await postgres.$transaction(
			async (transaction) => {
				let modData: {
					name: string;
					order: number;
					sceneId: string;
					spaceId: string;
					automationLogId?: string;
					cycleId?: string;
					conditionId?: string;
				} = {
					name: data.name,
					order: data.order,
					sceneId: data.sceneId,
					spaceId: data.spaceId,
					automationLogId: data.automationLogId,
				};
				let scene = await srvcSceneReadById(data.sceneId);
				if (!scene) throw new ServerError("Invalid Scene Id, review if Scene Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				let space = await srvcSpaceReadById(data.spaceId);
				if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				if (scene.spaceId !== space.id) throw new ServerError("Invalid Space Id. This space doesn't belong to the Scene provided");
				if (data.cycle) {
					const cycleData = {
						data: {
							Occurance: data.cycle.Occurance,
						},
					};
					let cycle = await srvcCycleCreate(cycleData, transaction);
					modData.cycleId = cycle.id;
				}
				if (data.condition) {
					const conditionData = {
						data: {
							ParameterId: data.condition.ParameterId,
							rangeMin: data.condition.rangeMin,
							rangeMax: data.condition.rangeMax,
							isMet: data.condition.isMet,
						},
					};
					let parameter = await srvcParameterReadById(conditionData.data.ParameterId);
					if (!parameter) throw new ServerError("Invalid Parameter Id, review if Parameter Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					let condition = await srvcConditionCreate(conditionData);
					modData.conditionId = condition.id;
				}
				if (data.automationLogId) {
					let automationLog = await srvcAutomationLogReadById(data.automationLogId);
					if (!automationLog)
						throw new ServerError("Invalid Automation Log, review if Automation Log Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}

				const actionSequence = await srvcActionSequenceCreate({ data: modData }, transaction);
				return actionSequence;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);
		serverLogger.info("ActionSequence Successfully Generated: " + actionSequence.id, {
			documentId: actionSequence.id,
			documentName: actionSequence.name,
			operation: "CREATE",
			ref: {
				name: actionSequence.name,
				order: actionSequence.order,
				sceneId: actionSequence.sceneId,
				spaceId: actionSequence.spaceId,
				cycleId: actionSequence.cycleId,
				conditionId: actionSequence.conditionId,
				automationLogId: actionSequence.automationLogId,
			},
		});
		srvcActionSequenceCache(
			{
				actionSequence: actionSequence,
				Scene: actionSequence.Scene,
				Cycle: actionSequence.Cycle,
				Condition: actionSequence.Condition,
				Triggers: actionSequence.Triggers,
			},
			"CREATE"
		);
		return { actionSequence };
	} catch (err) {
		//
		throw err;
	}
}

export async function handleActionSequenceCreateMany(data: handleCreateActionSequenceData[]) {
	try {
		let actionSequences = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleCreateActionSequenceData) => {
						e = {
							name: e.name,
							order: e.order,
							sceneId: e.sceneId,
							spaceId: e.spaceId,
							automationLogId: e.automationLogId,
							cycle: e.cycle,
							condition: e.condition,
						};
						let modData: {
							name: string;
							order: number;
							sceneId: string;
							spaceId: string;
							automationLogId?: string;
							cycleId?: string;
							conditionId?: string;
						} = {
							name: e.name,
							order: e.order,
							sceneId: e.sceneId,
							spaceId: e.spaceId,
							automationLogId: e.automationLogId,
						};
						let scene = await srvcSceneReadById(e.sceneId);
						if (!scene) throw new ServerError("Invalid Scene Id, review if Scene Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						let space = await srvcSpaceReadById(e.spaceId);
						if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						if (scene.spaceId !== space.id) throw new ServerError("Invalid Space Id. This space doesn't belong to the Scene provided");
						if (e.cycle) {
							const cycleData = {
								data: {
									Occurance: e.cycle.Occurance,
								},
							};
							let cycle = await srvcCycleCreate(cycleData, transaction);
							modData.cycleId = cycle.id;
						}
						if (e.condition) {
							const conditionData = {
								data: {
									ParameterId: e.condition.ParameterId,
									rangeMin: e.condition.rangeMin,
									rangeMax: e.condition.rangeMax,
									isMet: e.condition.isMet,
								},
							};
							let parameter = await srvcParameterReadById(conditionData.data.ParameterId);
							if (!parameter)
								throw new ServerError("Invalid Parameter Id, review if Parameter Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							let condition = await srvcConditionCreate(conditionData);
							modData.conditionId = condition.id;
						}
						if (e.automationLogId) {
							let automationLog = await srvcAutomationLogReadById(e.automationLogId);
							if (!automationLog)
								throw new ServerError(
									"Invalid Automation Log, review if Automation Log Exists",
									ErrorCodes.FAILED_TO_CREATE_DOCUMENT
								);
						}

						const actionSequence = await srvcActionSequenceCreate({ data: modData }, transaction);
						serverLogger.info("ActionSequence Successfully Generated: " + actionSequence.id, {
							documentId: actionSequence.id,
							documentName: actionSequence.name,
							documentType: "ACTIONSEQUENCE",
							operation: "CREATE",
							ref: {
								name: actionSequence.name,
								order: actionSequence.order,
								sceneId: actionSequence.sceneId,
								spaceId: actionSequence.spaceId,
								cycleId: actionSequence.cycleId,
								conditionId: actionSequence.conditionId,
								automationLogId: actionSequence.automationLogId,
							},
						});
						return {
							actionSequence: actionSequence,
							Scene: scene,
							Cycle: actionSequence.Cycle,
							Condition: actionSequence.Condition,
							Triggers: actionSequence.Triggers,
						};
					})
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		actionSequences.map((actionSequence) => {
			if (actionSequence.status === "fulfilled") {
				srvcActionSequenceCache(
					{
						actionSequence: actionSequence.value.actionSequence,
						Scene: actionSequence.value.Scene,
						Cycle: actionSequence.value.Cycle,
						Condition: actionSequence.value.Condition,
						Triggers: actionSequence.value.Triggers,
					},
					"CREATE_MANY"
				);
			} else if (actionSequence.status === "rejected" && actionSequence.reason) {
				actionSequence.reason = { message: actionSequence.reason.message, stack: actionSequence.reason.stack };
			}
			return actionSequence;
		});
		return actionSequences;
	} catch (err) {
		throw err;
	}
}

/**
 * Function to handle the update of a actionSequence based on the provided data.
 *
 * @async
 * @function
 * @name handleActionSequenceUpdate
 * @param {ActionSequence} actionSequence - The actionSequence to be updated.
 * @param {handleActionSequenceData} data - Data containing information for actionSequence update.
 * @returns {Promise<ActionSequence>} - A promise that resolves to the updated actionSequence.
 *
 * @throws {Error} If an error occurs during the actionSequence update process.
 *
 */
export async function handleActionSequenceUpdate(params: { actionSequence: srvcActionSequenceReadByIdType; data: handleUpdateActionSequenceData }) {
	try {
		const updatedActionSequence = await postgres.$transaction(async (transaction) => {
			params.data = {
				name: params.data.name,
				order: params.data.order,
				sceneId: params.data.sceneId,
				spaceId: params.data.spaceId,
				automationLogId: params.data.automationLogId,
				cycle: params.data.cycle,
				condition: params.data.condition,
			};

			const modData = {
				name: params.data.name,
				order: params.data.order,
				sceneId: params.data.sceneId,
				spaceId: params.data.spaceId,
				automationLogId: params.data.automationLogId,
			};

			if (!params.actionSequence)
				throw new ServerError("Invalid Action Sequence Id, review if Action Sequence Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (params.actionSequence?.Triggers && params.data.sceneId)
				throw new ServerError("Delete already assinged Triggers to modify SceneId.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

			let scene = await srvcSceneReadById(params.data.sceneId ? params.data.sceneId : params.actionSequence?.sceneId);
			if (!scene) throw new ServerError("Invalid Scene Id, review if Scene Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			let space = await srvcSpaceReadById(params.data.spaceId ? params.data.spaceId : params.actionSequence?.spaceId);
			if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (scene.spaceId !== space.id) throw new ServerError("Invalid Space Id. This space doesn't belong to the Scene provided");
			let cycle: srvcCycleCreateType;
			if (params.data.cycle) {
				const cycleData = { Occurance: params.data.cycle.Occurance };
				if (params.actionSequence.cycleId) {
					cycle = await srvcCycleUpdate({ where: { id: params.actionSequence.cycleId }, data: cycleData }, transaction);
				} else {
					cycle = await srvcCycleCreate({ data: cycleData }, transaction);
				}
			}
			let condition: srvcConditionCreateType;
			if (params.data.condition) {
				const conditionData = {
					ParameterId: params.data.condition.ParameterId!,
					rangeMin: params.data.condition.rangeMin,
					rangeMax: params.data.condition.rangeMax,
					isMet: params.data.condition.isMet,
				};
				if (conditionData.ParameterId) {
					let parameter = await srvcParameterReadById(conditionData.ParameterId);
					if (!parameter) throw new ServerError("Invalid Parameter Id, review if Parameter Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
				}
				if (params.actionSequence.conditionId) {
					condition = await srvcConditionUpdate({ where: { id: params.actionSequence.conditionId }, data: conditionData }, transaction);
				} else {
					if (!conditionData.ParameterId)
						throw new ServerError("Invalid Parameter Id, Provide Parameter Id", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
					condition = await srvcConditionCreate({ data: conditionData }, transaction);
				}
			}
			if (params.data.automationLogId) {
				let automationLog = await srvcAutomationLogReadById(params.data.automationLogId);
				if (!automationLog)
					throw new ServerError("Invalid Automation Log, review if Automation Log Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			}

			const updatedActionSequence = await srvcActionSequenceUpdate({ where: { id: params.actionSequence?.id }, data: modData });

			serverLogger.info("ActionSequence Successfully Updated: " + updatedActionSequence.id, {
				documentId: updatedActionSequence.id,
				documentName: updatedActionSequence.name,
				operation: "UPDATE",
				ref: {
					name: updatedActionSequence.name,
					order: updatedActionSequence.order,
					sceneId: updatedActionSequence.sceneId,
					spaceId: updatedActionSequence.spaceId,
					cycleId: updatedActionSequence.cycleId,
					conditionId: updatedActionSequence.conditionId,
					automationLogId: updatedActionSequence.automationLogId,
				},
			});

			return updatedActionSequence;
		});
		srvcActionSequenceCache(
			{
				actionSequence: updatedActionSequence,
				Scene: updatedActionSequence.Scene,
				Cycle: updatedActionSequence.Cycle,
				Condition: updatedActionSequence.Condition,
				Triggers: updatedActionSequence.Triggers,
			},
			"UPDATE"
		);
		return updatedActionSequence;
	} catch (err) {
		//
		throw err;
	}
}

export async function handleActionSequenceUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		order?: number;
		sceneId?: string;
		spaceId?: string;
		automationLogId?: string;
		cycle?: {
			Occurance?: $Enums.CycleOccurance;
		};
		condition?: {
			ParameterId?: string;
			rangeMin?: number;
			rangeMax?: number;
			isMet?: boolean;
		};
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let actionSequences = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (_actionSequences: {
							id: string;
							name?: string;
							order?: number;
							sceneId?: string;
							spaceId?: string;
							automationLogId?: string;
							cycle?: {
								Occurance?: $Enums.CycleOccurance;
							};
							condition?: {
								ParameterId?: string;
								rangeMin?: number;
								rangeMax?: number;
								isMet?: boolean;
							};
						}) => {
							let actionSequence = await srvcActionSequenceReadById(_actionSequences.id);
							if (!actionSequence)
								throw new ServerError(
									"Could not find the specified ActionSequence. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							_actionSequences = {
								id: _actionSequences.id,
								name: _actionSequences.name,
								order: _actionSequences.order,
								sceneId: _actionSequences.sceneId,
								spaceId: _actionSequences.spaceId,
								automationLogId: _actionSequences.automationLogId,
								cycle: _actionSequences.cycle,
								condition: _actionSequences.condition,
							};

							const modData = {
								name: _actionSequences.name,
								order: _actionSequences.order,
								sceneId: _actionSequences.sceneId,
								spaceId: _actionSequences.spaceId,
								automationLogId: _actionSequences.automationLogId,
							};

							if (actionSequence.Triggers && _actionSequences.sceneId)
								throw new ServerError("Delete already assinged Triggers to modify SceneId.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

							let scene = await srvcSceneReadById(_actionSequences.sceneId ? _actionSequences.sceneId : actionSequence.sceneId);
							if (!scene) throw new ServerError("Invalid Scene Id, review if Scene Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							let space = await srvcSpaceReadById(_actionSequences.spaceId ? _actionSequences.spaceId : actionSequence.spaceId);
							if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
							if (scene.spaceId !== space.id)
								throw new ServerError("Invalid Space Id. This space doesn't belong to the Scene provided");
							let cycle: srvcCycleCreateType;
							if (_actionSequences.cycle) {
								const cycleData = { Occurance: _actionSequences.cycle.Occurance };
								if (actionSequence.cycleId) {
									cycle = await srvcCycleUpdate({ where: { id: actionSequence.cycleId }, data: cycleData }, transaction);
								} else {
									cycle = await srvcCycleCreate({ data: cycleData }, transaction);
								}
							}
							let condition: srvcConditionCreateType;
							if (_actionSequences.condition) {
								const conditionData = {
									ParameterId: _actionSequences.condition.ParameterId!,
									rangeMin: _actionSequences.condition.rangeMin,
									rangeMax: _actionSequences.condition.rangeMax,
									isMet: _actionSequences.condition.isMet,
								};
								if (conditionData.ParameterId) {
									let parameter = await srvcParameterReadById(conditionData.ParameterId);
									if (!parameter)
										throw new ServerError(
											"Invalid Parameter Id, review if Parameter Exists",
											ErrorCodes.FAILED_TO_CREATE_DOCUMENT
										);
								}
								if (actionSequence.conditionId) {
									condition = await srvcConditionUpdate(
										{ where: { id: actionSequence.conditionId }, data: conditionData },
										transaction
									);
								} else {
									if (!conditionData.ParameterId)
										throw new ServerError("Invalid Parameter Id, Provide Parameter Id", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
									condition = await srvcConditionCreate({ data: conditionData }, transaction);
								}
							}
							if (_actionSequences.automationLogId) {
								let automationLog = await srvcAutomationLogReadById(_actionSequences.automationLogId);
								if (!automationLog)
									throw new ServerError(
										"Invalid Automation Log, review if Automation Log Exists",
										ErrorCodes.FAILED_TO_CREATE_DOCUMENT
									);
							}

							const updatedActionSequence = await srvcActionSequenceUpdate(
								{
									where: { id: actionSequence.id },
									data: modData,
								},
								transaction
							);
							documentStore.push({
								documentId: updatedActionSequence.id,
								newDocument: updatedActionSequence,
								oldDocument: actionSequence,
								requestedUpdate: _actionSequences,
								documentName: "ACTIONSEQUENCE",
							});
							serverLogger.info("ActionSequence Successfully UPDATED: " + updatedActionSequence.id, {
								documentId: updatedActionSequence.id,
								documentName: updatedActionSequence.name,
								documentType: "ACTIONSEQUENCE",
								operation: "UPDATE",
								ref: {
									name: updatedActionSequence.name,
									order: updatedActionSequence.order,
									sceneId: updatedActionSequence.sceneId,
									spaceId: updatedActionSequence.spaceId,
									cycleId: updatedActionSequence.cycleId,
									conditionId: updatedActionSequence.conditionId,
									automationLogId: updatedActionSequence.automationLogId,
								},
							});
							return {
								updatedActionSequence: updatedActionSequence,
								Scene: scene,
								Cycle: updatedActionSequence.Cycle,
								Condition: updatedActionSequence.Condition,
								Triggers: actionSequence.Triggers,
							};
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		actionSequences.map((actionSequence) => {
			if (actionSequence.status === "fulfilled") {
				srvcActionSequenceCache(
					{
						actionSequence: actionSequence.value.updatedActionSequence,
						Scene: actionSequence.value.Scene,
						Cycle: actionSequence.value.Cycle,
						Condition: actionSequence.value.Condition,
						Triggers: actionSequence.value.Triggers,
					},
					"UPDATE_MANY"
				);
			} else if (actionSequence.status === "rejected" && actionSequence.reason) {
				actionSequence.reason = { message: actionSequence.reason.message, stack: actionSequence.reason.stack };
			}
			return actionSequence;
		});
		return { actionSequences, documentStore };
	} catch (err) {
		throw err;
	}
}
