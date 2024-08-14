import { postgres } from "../../core/prisma";
import { AccessContext, Account, ApplicationAccessContext, Cluster, Project, Role } from "../../core/prisma/generated/postgresClient";
import {
	srvcSceneCreate,
	srvcSceneReadById,
	srvcSceneUpdate,
	srvcSpaceReadById,
	srvcSceneReadByIdType,
	srvcActionSequenceReadById,
	srvcActionTemplateReadById,
	srvcDeviceReadById,
	srvcSceneCache,
} from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { handleActionTemplateTrigger } from "./ctrl-actionTemplate";
import { addJob, deleteJob } from "./ctrl-bullmq";

type handleCreateSceneData = {
	name: string;
	status: boolean;
	spaceId: string;
};

type handleUpdateSceneData = {
	name?: string;
	status?: boolean;
	spaceId?: string;
};

/**
 * Function to handle the creation of a scene based on the provided data.
 *
 * @async
 * @function
 * @name handleSceneCreate
 * @param {handleSceneData} data - Data containing information for scene creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created scene and its associated vendor.
 *
 * @throws {Error} If an error occurs during the scene creation process.
 *
 */
export async function handleSceneCreate(data: handleCreateSceneData) {
	try {
		data = {
			name: data.name,
			status: data.status,
			spaceId: data.spaceId,
		};
		const space = await srvcSpaceReadById(data.spaceId);
		if (!space) throw new ServerError("Invalid Space, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		const scene = await srvcSceneCreate({
			data: data,
		});

		serverLogger.info("Scene Successfully Generated: " + scene.id, {
			documentId: scene.id,
			operation: "CREATE",
			ref: {
				name: scene.name,
				status: scene.status,
				spaceId: scene.spaceId,
			},
		});

		return { scene };
	} catch (err) {
		//
		throw err;
	}
}

export async function handleSceneCreateMany(data: handleCreateSceneData[]) {
	try {
		let scenes = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleCreateSceneData) => {
						e = {
							name: e.name,
							status: e.status,
							spaceId: e.spaceId,
						};

						let space = await srvcSpaceReadById(e.spaceId);
						if (!space) throw new ServerError("Invalid Space, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						const scene = await srvcSceneCreate(
							{
								data: e,
							},
							transaction
						);

						serverLogger.info("Scene Successfully Generated: " + scene.id, {
							documentId: scene.id,
							operation: "CREATE",
							ref: {
								name: scene.name,
								status: scene.status,
								spaceId: scene.spaceId,
							},
						});
						return { scene };
					})
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		scenes.map((scene) => {
			if (scene.status === "fulfilled") {
				srvcSceneCache(
					{
						Scene: scene.value.scene,
						Space: scene.value.scene.Space,
						ActionSequence: scene.value.scene.ActionSequences,
					},
					"CREATE_MANY"
				);
			} else if (scene.status === "rejected" && scene.reason) {
				scene.reason = { message: scene.reason.message, stack: scene.reason.stack };
			}
			return scene;
		});
		return scenes;
	} catch (err) {
		throw err;
	}
}

/**
 * Function to handle the update of a scene based on the provided data.
 *
 * @async
 * @function
 * @name handleSceneUpdate
 * @param {Scene} scene - The scene to be updated.
 * @param {handleSceneData} data - Data containing information for scene update.
 * @returns {Promise<Scene>} - A promise that resolves to the updated scene.
 *
 * @throws {Error} If an error occurs during the scene update process.
 *
 */
export async function handleSceneUpdate(params: { scene: srvcSceneReadByIdType; data: handleUpdateSceneData }) {
	try {
		params.data = {
			name: params.data.name,
			status: params.data.status,
			spaceId: params.data.spaceId,
		};
		if (params.data.spaceId && params.scene?.ActionSequences)
			throw new ServerError("Delete ActionSequence to update SpaceId", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		if (params.data.spaceId) {
			let space = await srvcSpaceReadById(params.data.spaceId);
			if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		}

		const updatedScene = await srvcSceneUpdate({
			where: { id: params.scene?.id },
			data: params.data,
		});
		if (
			params.scene?.status &&
			params.data.status &&
			params.scene?.status !== params.data.status &&
			updatedScene.ActionSequences &&
			updatedScene.ActionSequences.length > 0
		) {
			if (updatedScene.status) {
				await Promise.allSettled(
					updatedScene.ActionSequences.map(async (ActionSequence) => {
						const actionSequence = await srvcActionSequenceReadById(ActionSequence.id);
						if (actionSequence?.cycleId && actionSequence.status) {
							await addJob(actionSequence);
						}
					})
				);
			} else {
				await Promise.allSettled(
					updatedScene.ActionSequences.map(async (ActionSequence) => {
						const actionSequence = await srvcActionSequenceReadById(ActionSequence.id);
						if (actionSequence?.cycleId) {
							await deleteJob(actionSequence);
						}
					})
				);
			}
		}

		serverLogger.info("Scene Successfully Updated: " + updatedScene.id, {
			documentId: updatedScene.id,
			operation: "UPDATE",
			ref: {
				name: updatedScene.name,
				status: updatedScene.status,
				spaceId: updatedScene.spaceId,
			},
		});

		return updatedScene;
	} catch (err) {
		//
		throw err;
	}
}

export async function handleSceneUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		status?: boolean;
		spaceId?: string;
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let scenes = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(async (_scenes: { id: string; name?: string; status?: boolean; spaceId?: string }) => {
						let scene = await srvcSceneReadById(_scenes.id);
						if (!scene)
							throw new ServerError(
								"Could not find the specified Scene. Check your url parameters.",
								ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
							);
						_scenes = {
							id: _scenes.id,
							name: _scenes.name,
							status: _scenes.status,
							spaceId: _scenes.spaceId,
						};

						if (_scenes.spaceId && scene?.ActionSequences)
							throw new ServerError("Delete ActionSequence to update SpaceId", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);

						if (_scenes.spaceId) {
							let space = await srvcSpaceReadById(_scenes.spaceId);
							if (!space) throw new ServerError("Invalid Space Id, review if Space Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
						}

						const updatedScene = await srvcSceneUpdate(
							{
								where: { id: scene.id },
								data: _scenes,
							},
							transaction
						);

						if (
							scene?.status &&
							_scenes.status &&
							scene?.status !== _scenes.status &&
							updatedScene.ActionSequences &&
							updatedScene.ActionSequences.length > 0
						) {
							if (updatedScene.status) {
								await Promise.allSettled(
									updatedScene.ActionSequences.map(async (ActionSequence) => {
										const actionSequence = await srvcActionSequenceReadById(ActionSequence.id);
										if (actionSequence?.cycleId && actionSequence.status) {
											await addJob(actionSequence);
										}
									})
								);
							} else {
								await Promise.allSettled(
									updatedScene.ActionSequences.map(async (ActionSequence) => {
										const actionSequence = await srvcActionSequenceReadById(ActionSequence.id);
										if (actionSequence?.cycleId) {
											await deleteJob(actionSequence);
										}
									})
								);
							}
						}

						documentStore.push({
							documentId: updatedScene.id,
							newDocument: updatedScene,
							oldDocument: scene,
							requestedUpdate: _scenes,
							documentName: "SCENE",
						});
						serverLogger.info("Scene Successfully UPDATED: " + updatedScene.id, {
							documentId: updatedScene.id,
							documentType: "SCENE",
							operation: "UPDATE",
							ref: {
								name: updatedScene.name,
								status: updatedScene.status,
								spaceId: updatedScene.spaceId,
							},
						});
						return { updatedScene };
					})
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		scenes.map((scene) => {
			if (scene.status === "rejected" && scene.reason) {
				scene.reason = { message: scene.reason.message, stack: scene.reason.stack };
			}
			return scene;
		});
		scenes.map((scene) => {
			if (scene.status === "fulfilled") {
				srvcSceneCache(
					{
						Scene: scene.value.updatedScene,
						Space: scene.value.updatedScene.Space,
						ActionSequence: scene.value.updatedScene.ActionSequences,
					},
					"UPDATE_MANY"
				);
			} else if (scene.status === "rejected" && scene.reason) {
				scene.reason = { message: scene.reason.message, stack: scene.reason.stack };
			}
			return scene;
		});
		return { scenes, documentStore };
	} catch (err) {
		throw err;
	}
}

export async function handleSceneTrigger(
	scene: srvcSceneReadByIdType,
	auth?: ApplicationAccessContext & {
		FUS: AccessContext;
		Account: Account & { Clusters: Cluster[]; Role: Role; Projects: Project[] };
	}
) {
	try {
		if (!scene) throw new ServerError("Invalid Scene Id, review if Scene Exists", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
		let actions: any = [];
		await Promise.allSettled(
			scene?.ActionSequences.map(async (actionSequence) => {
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
							device,
							auth
						);
						actions.push(action);
					})
				);
			})
		);
		return actions;
	} catch (err) {
		throw err;
	}
}
