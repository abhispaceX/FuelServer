import { postgres } from "../../core/prisma";
import {
	srvcActionSequenceCache,
	srvcActionSequenceCreate,
	srvcActionSequenceReadById,
	srvcActionSequenceReadByIdType,
	srvcActionSequenceReadManyByIdType,
	srvcActionSequenceUpdate,
	srvcActionTemplateReadById,
	srvcAutomationLogReadById,
	srvcConditionCreate,
	srvcConditionCreateType,
	srvcConditionUpdate,
	srvcCycleCreate,
	srvcCycleCreateType,
	srvcCycleUpdate,
	srvcDeviceReadById,
	srvcParameterReadById,
	srvcSceneReadById,
	srvcSpaceReadById,
} from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { $Enums } from "../../core/prisma/generated/postgresClient";
import cronParser from "cron-parser";
import { addJob, updateJob } from "./ctrl-bullmq";
import { handleActionTemplateTrigger } from "./ctrl-actionTemplate";

type week = "SUNDAY" | "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY";
type month = "JANUARY" | "FEBRUARY" | "MARCH" | "APRIL" | "MAY" | "JUNE" | "JULY" | "AUGUST" | "SEPTEMBER" | "OCTOBER" | "NOVEMBER" | "DECEMBER";
type meridian = "AM" | "PM";

type handleCreateActionSequenceData = {
	name: string;
	order: number;
	sceneId: string;
	spaceId: string;
	automationLogId?: string;
	cycle?: {
		occurenceType: $Enums.OccurenceType;
		cronExpression: string;
		seconds?: number[];
		minutes?: number[];
		hours?: number[];
		dates?: number[];
		months?: number[];
		weeks?: number[];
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
		occurenceType: $Enums.OccurenceType;
		cronExpression: string;
		seconds?: number[];
		minutes?: number[];
		hours?: number[];
		dates?: number[];
		months?: number[];
		weeks?: number[];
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
					let cronExpr = data.cycle.cronExpression ? data.cycle.cronExpression : generateCronExpression(data.cycle);

					// Attempt to parse the cron expression
					cronParser.parseExpression(cronExpr);

					const cycleData = {
						data: {
							occurenceType: data.cycle.occurenceType,
							cronExpr: cronExpr,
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
				if (actionSequence.cycleId && actionSequence.Cycle) {
					await addJob(actionSequence);
				}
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
							let cronExpr = e.cycle.cronExpression ? e.cycle.cronExpression : generateCronExpression(e.cycle);

							// Attempt to parse the cron expression
							cronParser.parseExpression(cronExpr);

							const cycleData = {
								data: {
									occurenceType: e.cycle.occurenceType,
									cronExpr: cronExpr,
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
						if (actionSequence.cycleId && actionSequence.Cycle) {
							await addJob(actionSequence);
						}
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
				let cronExpr = params.data.cycle.cronExpression ? params.data.cycle.cronExpression : generateCronExpression(params.data.cycle);

				// Attempt to parse the cron expression
				cronParser.parseExpression(cronExpr);

				const cycleData = {
					occurenceType: params.data.cycle.occurenceType,
					cronExpr: cronExpr,
				};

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

			if (updatedActionSequence.cycleId && updatedActionSequence.Cycle) {
				await updateJob(updatedActionSequence);
			}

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
			occurenceType: $Enums.OccurenceType;
			cronExpression: string;
			seconds?: number[];
			minutes?: number[];
			hours?: number[];
			dates?: number[];
			months?: number[];
			weeks?: number[];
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
								occurenceType: $Enums.OccurenceType;
								cronExpression: string;
								seconds?: number[];
								minutes?: number[];
								hours?: number[];
								dates?: number[];
								months?: number[];
								weeks?: number[];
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
								let cronExpr = _actionSequences.cycle.cronExpression
									? _actionSequences.cycle.cronExpression
									: generateCronExpression(_actionSequences.cycle);

								// Attempt to parse the cron expression
								cronParser.parseExpression(cronExpr);

								const cycleData = {
									occurenceType: _actionSequences.cycle.occurenceType,
									cronExpr: cronExpr,
								};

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

							if (updatedActionSequence.cycleId && updatedActionSequence.Cycle) {
								await updateJob(updatedActionSequence);
							}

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

export async function handleActionSequenceTrigger(actionSequence: srvcActionSequenceReadByIdType) {
	try {
		let actions: any = [];
		if (!actionSequence) throw new ServerError("ActionSequence not provided.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		const actionSequenceRead = await srvcActionSequenceReadById(actionSequence.id);
		if (!actionSequenceRead)
			throw new ServerError(
				"Invalid Action Sequence, review if Actiontion Sequence contains in Scene is correct",
				ErrorCodes.FAILED_TO_CREATE_DOCUMENT
			);
		await Promise.allSettled(
			actionSequenceRead?.Triggers.map(async (trigger) => {
				const actionTemplate = await srvcActionTemplateReadById(trigger.ActionTemplateId);
				const device = await srvcDeviceReadById(trigger.DeviceId);
				const action = await handleActionTemplateTrigger(
					trigger.payload ? (trigger.payload as Record<string, any>) : {},
					actionTemplate,
					device
				);
				actions.push(action);
			})
		);
		return actions;
	} catch (err) {
		throw err;
	}
}

function generateCronExpression(data: {
	seconds?: number[];
	minutes?: number[];
	hours?: number[];
	dates?: number[];
	months?: number[];
	weeks?: number[];
}) {
	let cronExpr = "";
	if (data.seconds && data.seconds.length > 0) {
		for (let i = 0; i < data.seconds.length; i++) {
			if (data.seconds[i] >= 0 && data.seconds[i] <= 59) {
				cronExpr += data.seconds[i];
				if (i != data.seconds.length - 1) cronExpr += ",";
			} else throw new ServerError("Seconds must be in range between 0 - 59.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		cronExpr += " ";
	} else {
		cronExpr += "0 ";
	}
	if (data.minutes && data.minutes.length > 0) {
		for (let i = 0; i < data.minutes.length; i++) {
			if (data.minutes[i] >= 0 && data.minutes[i] <= 59) {
				cronExpr += data.minutes[i];
				if (i != data.minutes.length - 1) cronExpr += ",";
			} else throw new ServerError("Minutes must be in range between 0 - 59.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		cronExpr += " ";
	} else {
		cronExpr += "* ";
	}
	if (data.hours && data.hours.length > 0) {
		for (let i = 0; i < data.hours.length; i++) {
			if (data.hours[i] >= 0 && data.hours[i] <= 23) {
				cronExpr += data.hours[i];
				if (i != data.hours.length - 1) cronExpr += ",";
			} else throw new ServerError("Hours must be in range between 0 - 23.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		cronExpr += " ";
	} else {
		cronExpr += "* ";
	}
	if (data.dates && data.dates.length > 0) {
		for (let i = 0; i < data.dates.length; i++) {
			if (data.dates[i] >= 1 && data.dates[i] <= 31) {
				cronExpr += data.dates[i];
				if (i != data.dates.length - 1) cronExpr += ",";
			} else throw new ServerError("Dates must be in range between 1 - 31.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		cronExpr += " ";
	} else {
		cronExpr += "* ";
	}
	if (data.months && data.months.length > 0) {
		for (let i = 0; i < data.months.length; i++) {
			if (data.months[i] >= 1 && data.months[i] <= 12) {
				cronExpr += data.months[i];
				if (i != data.months.length - 1) cronExpr += ",";
			} else throw new ServerError("Months must be in range between 1 - 31.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
		cronExpr += " ";
	} else {
		cronExpr += "* ";
	}
	if (data.weeks && data.weeks.length > 0) {
		for (let i = 0; i < data.weeks.length; i++) {
			if (data.weeks[i] >= 0 && data.weeks[i] <= 6) {
				cronExpr += data.weeks[i];
				if (i != data.weeks.length - 1) cronExpr += ",";
			} else throw new ServerError("Weeks must be in range between 0 - 6.", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
		}
	} else {
		cronExpr += "*";
	}
	return cronExpr;
}
