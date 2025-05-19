import express, { NextFunction, Request, Response } from "express";
import {
	srvcSceneCreateType,
	srvcSceneDelete,
	srvcSceneDeleteMany,
	srvcSceneReadById,
	srvcSceneReadByIdType,
	srvcSceneReadMany,
	srvcSceneReadManyById,
	srvcRevisionCreate,
	srvcRevisionCreateMany,
	srvcProjectReadById,
} from "../../core/services";
import {
	validateSceneCreate,
	validateSceneDelete,
	validateSceneRead,
	validateSceneTrigger,
	validateSceneUpdate,
	validateScenesCreateMany,
	validateScenesDeleteMany,
	validateScenesReadMany,
	validateScenesUpdateMany,
} from "../../middleware/route-validations/rvs-scene";

import { handleAuthRouting } from "@/core/middleware/authentication/mw-auth";
import { cacheRoute } from "../../core/caching/mw-cache";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
import {
	handleSceneCreate,
	handleSceneCreateMany,
	handleSceneTrigger,
	handleSceneUpdate,
	handleSceneUpdateMany,
} from "../../core/controllers/api/ctrl-scene";

/**
 * This file contains routes related to Scene API router
 */

const router = express.Router({ mergeParams: true });

/**
 * @typedef {Object} SceneAndSceneThingGroupResult
 * @property {Scene} SceneThingGroup - The Parameter object.
 * @property {SceneThingGroup} SceneThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Scene and return Scene and Scene Thing Group in response.
 *
 * @function
 * @name POST /api/scene/create/one
 *
 * @property {string} name - The name of the scene. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SceneAndSceneThingGroupResult} - Express Response object includes Scene and Scene Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateSceneCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const { scene, actionSequences } = await handleSceneCreate(req.body, req.cluster.id, req.accessContext);
			res.status(200).json({ data: { scene, actionSequences }, message: "Scene Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Scene and return it in response.
 *
 * :sceneId should be replaced with the Id of the Scene.
 *
 * @function
 * @name GET /api/scene/read/one/:sceneId
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/read/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Scene Successfully Retrieved: " + req?.scene?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: req?.scene?.id,
				documentName: req?.scene?.name,
				documentType: "SCENE",
				operation: "READ",
				ref: {
					name: req?.scene?.name,
					status: req?.scene?.status,
					spaceId: req?.scene?.spaceId,
					metadata: req?.scene?.metadata,
				},
			});
			res.status(200).json({ data: req.scene, message: "Scene Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Scene and return it in response.
 *
 * :sceneId should be replaced with the Id of the Scene.
 *
 * @function
 * @name PATCH /api/scene/update/one/:sceneId
 *
 * @property {string | undefined} [name] - (Optional) The name of the scene. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.scene) throw new ServerError("Invalid Scene Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedScene = await handleSceneUpdate({ scene: req.scene, data: req.body }, req.accessContext, req?.cluster?.id);
			await srvcRevisionCreate({
				data: {
					documentId: updatedScene.id,
					newDocument: updatedScene,
					oldDocument: req.scene,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedScene, message: "Scene Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/*
 * Protected Delete Route
 */

/*
 * Protected Delete Route
 */

/**
 * This is a router which is used to perform a delete operation on Scene and return it in response.
 *
 * ":sceneId" should be replaced with the Id of the Scene.
 *
 * @function
 * @name DELETE /api/scene/delete/one/:sceneId
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.scene) throw new ServerError("Could not find Scene. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const scene = await srvcSceneDelete({ where: { id: req.scene?.id } });
			serverLogger.info("Scene Successfully Deleted: " + scene?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: scene?.id,
				documentName: scene?.name,
				documentType: "SCENE",
				operation: "DELETE",
				ref: {
					name: scene?.name,
					status: scene?.status,
					spaceId: scene?.spaceId,
					metadata: scene?.metadata,
				},
			});
			res.status(200).json({ data: scene, message: "Scene Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Scenes and return array of Scene and Scene Thing Group in response.
 *
 * @function
 * @name POST /api/scene/create/many
 *
 * @property {object[]} data - The array of scene input object.
 * @property {string} data[].name - The name of the scene. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [data[].sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SceneAndSceneThingGroupResult[]} - Express Response array of objects includes Scene and Scene Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleSceneCreateMany(req.body.data, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						scene: srvcSceneCreateType;
						sceneThingGroup: CreateThingGroupResponse;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No SceneTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Scenes Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Scene and return it in response.
 *
 * @function
 * @name POST /api/scene/read/many
 *
 * @property {object} where - The condition object for querying records with scene fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const scenes = await srvcSceneReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(scenes), 90);
			serverLogger.info("Scenes Successfully Retrieved.", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentType: "SCENE",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: scenes, message: "Scenes Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Scenes and return array of Scenes in response.
 *
 * @function
 * @name PATCH /api/scene/update/many
 *
 * @property {object[]} data - The array of scene input object.
 * @property {string} data[].id - The Id of the scene. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the scene. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [data[].sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedScenes = await handleSceneUpdateMany({ data: req.body.data }, req.accessContext);
			if (updatedScenes.documentStore && updatedScenes.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedScenes.documentStore });
			res.status(200).json({ data: updatedScenes.scenes, message: "Scenes Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Scenes and return array of Scenes in response.
 *
 * @function
 * @name DELETE /api/scene/delete/many
 *
 * @property {string[]} ids - Array of Scene Ids to be deleted.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const scenes = await srvcSceneReadManyById(req.body.data.ids);
			if (scenes && scenes.length > 0) {
				await srvcSceneDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Scenes Successfully Deleted", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentIds: req.body.data.ids,
				documentType: "SCENE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: scenes, message: "Scenes Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * @typedef {Object} SceneAndSceneThingGroupResult
 * @property {Scene} SceneThingGroup - The Parameter object.
 * @property {SceneThingGroup} SceneThingGroup - The Vendor object.
 */

/**
 * This is a router which is used to perform a create operation on Scene and return Scene and Scene Thing Group in response.
 *
 * @function
 * @name POST /api/scene/create/one
 *
 * @property {string} name - The name of the scene. Must be a non-empty string.
 * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SceneAndSceneThingGroupResult} - Express Response object includes Scene and Scene Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/project/:projectId/create/one",
	[handleAuthRouting, sanitizeAndValidate(validateSceneCreate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			if (!req.project) throw new ServerError("Could not find Project. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			req.body.projectId = req.project?.id;
			const { scene, actionSequences } = await handleSceneCreate(req.body, req.cluster.id, req.accessContext);
			res.status(200).json({ data: { scene, actionSequences }, message: "Scene Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on Scene and return it in response.
 *
 * :sceneId should be replaced with the Id of the Scene.
 *
 * @function
 * @name GET /api/scene/read/one/:sceneId
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/project/:projectId/read/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneRead())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			serverLogger.info("Scene Successfully Retrieved: " + req?.scene?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: req?.scene?.id,
				documentName: req?.scene?.name,
				documentType: "SCENE",
				operation: "READ",
				ref: {
					name: req?.scene?.name,
					status: req?.scene?.status,
					spaceId: req?.scene?.spaceId,
					metadata: req?.scene?.metadata,
				},
			});
			res.status(200).json({ data: req.scene, message: "Scene Type Policy Retrieved Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on Scene and return it in response.
 *
 * :sceneId should be replaced with the Id of the Scene.
 *
 * @function
 * @name PATCH /api/scene/update/one/:sceneId
 *
 * @property {string | undefined} [name] - (Optional) The name of the scene. Must be a non-empty string.
 * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
 * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/project/:projectId/update/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneUpdate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.scene) throw new ServerError("Invalid Scene Id", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
			const updatedScene = await handleSceneUpdate({ scene: req.scene, data: req.body }, req.accessContext, req?.cluster?.id);
			await srvcRevisionCreate({
				data: {
					documentId: updatedScene.id,
					newDocument: updatedScene,
					oldDocument: req.scene,
					requestedUpdate: req.body,
					accountId: req.account?.id,
				},
			});
			res.status(200).json({ data: updatedScene, message: "Scene Type Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/*
 * Protected Delete Route
 */

/*
 * Protected Delete Route
 */

/**
 * This is a router which is used to perform a delete operation on Scene and return it in response.
 *
 * ":sceneId" should be replaced with the Id of the Scene.
 *
 * @function
 * @name DELETE /api/scene/delete/one/:sceneId
 *
 * @return {Scene} - Express Response object includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/project/:projectId/delete/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneDelete())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.scene) throw new ServerError("Could not find Scene. Invalid Read operation", ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
			const scene = await srvcSceneDelete({ where: { id: req.scene?.id } });
			serverLogger.info("Scene Successfully Deleted: " + scene?.id, {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentId: scene?.id,
				documentName: scene?.name,
				documentType: "SCENE",
				operation: "DELETE",
				ref: {
					name: scene?.name,
					status: scene?.status,
					spaceId: scene?.spaceId,
					metadata: scene?.metadata,
				},
			});
			res.status(200).json({ data: scene, message: "Scene Type Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a create operation on multiple Scenes and return array of Scene and Scene Thing Group in response.
 *
 * @function
 * @name POST /api/scene/create/many
 *
 * @property {object[]} data - The array of scene input object.
 * @property {string} data[].name - The name of the scene. Must be a non-empty string.
 * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [data[].sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {SceneAndSceneThingGroupResult[]} - Express Response array of objects includes Scene and Scene Thing Group for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/project/:projectId/create/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesCreateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
				);
			}
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			const resp = await handleSceneCreateMany(req.body.data, req.cluster.id);
			const response = resp.filter((res) => res.status === "fulfilled") as
				| PromiseFulfilledResult<{
						scene: srvcSceneCreateType;
						sceneThingGroup: CreateThingGroupResponse;
				  }>[]
				| undefined;
			if (!response) throw new ServerError("No SceneTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
			res.status(200).json({ data: resp, message: "Scenes Created Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a read operation on multiple Scene and return it in response.
 *
 * @function
 * @name POST /api/scene/read/many
 *
 * @property {object} where - The condition object for querying records with scene fields.
 * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
 * @property {object} [select] - Use select to return specific fields by assigning true to it.
 * @property {number} [skip] - uses skip to skip a certain number of results.
 * @property {number} [take] - uses take to  select a limited range.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.post(
	"/project/:projectId/read/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesReadMany()), cacheRoute()],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const scenes = await srvcSceneReadMany({
				where: { ...req.body.where, clusterId: req.cluster?.id },
				select: req.body.select,
				orderBy: req.body.orderBy,
				skip: req.body.skip,
				take: req.body.take,
			});
			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(scenes), 90);
			serverLogger.info("Scenes Successfully Retrieved.", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentType: "SCENE",
				operation: "READMANY",
				context: {
					query: JSON.stringify({
						where: { ...req.body.where, clusterId: req.cluster?.id },
						select: req.body.select,
						orderBy: req.body.orderBy,
						skip: req.body.skip,
						take: req.body.take,
					}),
				},
			});
			res.status(200).json({ data: scenes, message: "Scenes Read Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a update operation on multiple Scenes and return array of Scenes in response.
 *
 * @function
 * @name PATCH /api/scene/update/many
 *
 * @property {object[]} data - The array of scene input object.
 * @property {string} data[].id - The Id of the scene. Must be a non-empty string.
 * @property {string} [data[].name] - The name of the scene. Must be a non-empty string.
 * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
 * @property {string | undefined} [data[].description] - (Optional) The description of the scene. Must be a string.
 * @property {string | undefined} [data[].sceneCode] - (Optional) The scene code name. Must be a non-empty string.
 * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
 * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
 * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
 * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
 * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
 * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
 * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
 * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
 * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
 * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
 * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
 * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.patch(
	"/project/:projectId/update/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesUpdateMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (req.body.data.length > 20) {
				throw new ServerError(
					"Max Limit Breach: No More than 20 Documents can be created at one time.",
					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
				);
			}
			const updatedScenes = await handleSceneUpdateMany({ data: req.body.data }, req.accessContext);
			if (updatedScenes.documentStore && updatedScenes.documentStore.length > 0)
				await srvcRevisionCreateMany({ data: updatedScenes.documentStore });
			res.status(200).json({ data: updatedScenes.scenes, message: "Scenes Updated Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a router which is used to perform a delete operation on multiple Scenes and return array of Scenes in response.
 *
 * @function
 * @name DELETE /api/scene/delete/many
 *
 * @property {string[]} ids - Array of Scene Ids to be deleted.
 *
 * @return {Scene[]} - Express Response array of objects includes Scene for sending the server response.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.delete(
	"/project/:projectId/delete/many",
	[handleAuthRouting, sanitizeAndValidate(validateScenesDeleteMany())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const scenes = await srvcSceneReadManyById(req.body.data.ids);
			if (scenes && scenes.length > 0) {
				await srvcSceneDeleteMany({ where: { id: { in: req.body.data.ids } } });
			}
			serverLogger.info("Scenes Successfully Deleted", {
				indexPrefix: req?.cluster?.id || "SYSTEM",
				documentIds: req.body.data.ids,
				documentType: "SCENE",
				operation: "DELETEMANY",
			});
			res.status(200).json({ data: scenes, message: "Scenes Deleted Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

router.post(
	"/project/:projectId/trigger/one/:sceneId",
	[handleAuthRouting, sanitizeAndValidate(validateSceneTrigger())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.cluster) throw new ServerError("Could not find Cluster. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			if (!req.scene) throw new ServerError("Could not find Scene. Invalid Read operation", ErrorCodes.FAILED_TO_READ_DOCUMENT);
			let scene = await handleSceneTrigger(req.scene, req.cluster, req.accessContext);
			res.status(200).json({ data: scene, message: "ActionTemplate Triggered Successfully" });
		} catch (err) {
			next(err);
		}
	}
);

/**
 * This is a middleware to retrieve a Scene by ID and attach it to the request object.
 *
 * @function
 * @name sceneIdMiddleware
 * @memberof router
 * @property {Request} req - Express Request object containing client request information.
 * @property {Response} res - Express Response object for sending the server response.
 * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If the specified Scene is not found.
 *
 */

router.param("sceneId", async (req, res, next) => {
	try {
		const scene: srvcSceneReadByIdType = await srvcSceneReadById(req.params.sceneId);
		if (!scene) throw new ServerError("Could not find the specified Scene. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.scene = scene;
			next();
		}
	} catch (err) {
		next(err);
	}
});

router.param("projectId", async (req, res, next) => {
	try {
		let project = await srvcProjectReadById(req.params.projectId);
		if (!project) throw new ServerError("Could not find the specified Project. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.project = project;
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
