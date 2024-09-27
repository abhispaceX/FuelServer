// import express, { NextFunction, Request, Response } from "express";
// import {
// 	srvcClusterCreateType,
// 	srvcClusterDelete,
// 	srvcClusterDeleteMany,
// 	srvcClusterReadById,
// 	srvcClusterReadByIdType,
// 	srvcClusterReadMany,
// 	srvcClusterReadManyById,
// 	srvcRevisionCreate,
// 	srvcRevisionCreateMany,
// } from "../../core/services";
// import {
// 	validateClusterCreate,
// 	validateClusterDelete,
// 	validateClusterRead,
// 	validateClusterUpdate,
// 	validateClustersCreateMany,
// 	validateClustersDeleteMany,
// 	validateClustersReadMany,
// 	validateClustersUpdateMany,
// } from "../../middleware/route-validations/rvs-cluster";

// import {handleAuthRouting} from "../../middleware/authentication/mw-auth";
// import { cacheRoute } from "../../core/caching/mw-cache";
// import { sanitizeAndValidate } from "../../middleware/route-validations";
// import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
// import { serverLogger } from "../../core/utils/logger/serverLogger";
// import { CreateThingGroupResponse } from "@aws-sdk/client-iot";
// import { handleClusterCreate, handleClusterCreateMany, handleClusterUpdate, handleClusterUpdateMany } from "../../core/controllers/api/ctrl-cluster";
// // import {
// // 	handleClusterCreate,
// // 	handleClusterCreateDuplicates,
// // 	handleClusterCreateMany,
// // 	handleClusterUpdate,
// // 	handleClusterUpdateMany,
// // } from "../../controllers/api/ctrl-cluster";

// /**
//  * This file contains routes related to Cluster API router
//  */

// const router = express.Router({ mergeParams: true });

// /**
//  * @typedef {Object} ClusterAndClusterThingGroupResult
//  * @property {Cluster} ClusterThingGroup - The Parameter object.
//  * @property {ClusterThingGroup} ClusterThingGroup - The Vendor object.
//  */

// /**
//  * This is a router which is used to perform a create operation on Cluster and return Cluster and Cluster Thing Group in response.
//  *
//  * @function
//  * @name POST /api/cluster/create/one
//  *
//  * @property {string} name - The name of the cluster. Must be a non-empty string.
//  * @property {string} communicationPolicyId - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [description] - (Optional) The description of the cluster. Must be a string.
//  * @property {string | undefined} [clusterCode] - (Optional) The cluster code name. Must be a non-empty string.
//  * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {ClusterAndClusterThingGroupResult} - Express Response object includes Cluster and Cluster Thing Group for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/create/one",
// 	[handleAuthRouting, sanitizeAndValidate(validateClusterCreate())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const { cluster } = await handleClusterCreate(req.body);
// 			res.status(200).json({ data: { cluster }, message: "Cluster Created Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a read operation on Cluster and return it in response.
//  *
//  * :clusterId should be replaced with the Id of the Cluster.
//  *
//  * @function
//  * @name GET /api/cluster/read/one/:clusterId
//  *
//  * @return {Cluster} - Express Response object includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.get(
// 	"/read/one/:clusterId",
// 	[handleAuthRouting, sanitizeAndValidate(validateClusterRead())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			serverLogger.info("Cluster Successfully Retrieved: " + req?.cluster?.id, {
// 				documentId: req?.cluster?.id,
// 				documentName: req?.cluster?.name,
// 				documentType: "CLUSTER",
// 				operation: "READ",
// 				ref: {
// 					name: req?.cluster?.name,
// 					domain: req?.cluster?.domain,
// 					icon: req?.cluster?.icon,
// 					isClusterSetup: req?.cluster?.isClusterSetup,
// 					clusterType: req?.cluster?.clusterType,
// 					setupState: req?.cluster?.setupState,
// 					paymentPlan: req?.cluster?.subscriptionPlan,
// 				},
// 			});
// 			res.status(200).json({ data: req.cluster, message: "Cluster Type Policy Retrieved Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a update operation on Cluster and return it in response.
//  *
//  * :clusterId should be replaced with the Id of the Cluster.
//  *
//  * @function
//  * @name PATCH /api/cluster/update/one/:clusterId
//  *
//  * @property {string | undefined} [name] - (Optional) The name of the cluster. Must be a non-empty string.
//  * @property {string | undefined} [communicationPolicyId] - (Optional) The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [description] - (Optional) The description of the cluster. Must be a string.
//  * @property {string | undefined} [clusterCode] - (Optional) The cluster code name. Must be a non-empty string.
//  * @property {string | undefined} [image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string | undefined} [parameterConfiguration.parameterId] - (Optional) The parameter ID. Must be a string.
//  * @property {number[] | undefined} [parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {Cluster} - Express Response object includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.patch(
// 	"/update/one/:clusterId",
// 	[handleAuthRouting, sanitizeAndValidate(validateClusterUpdate())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (!req.cluster) throw new ServerError("Cluster not found", ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
// 			const updatedCluster = await handleClusterUpdate({ cluster: req.cluster, data: req.body });
// 			await srvcRevisionCreate({
// 				data: {
// 					documentId: updatedCluster.id,
// 					newDocument: updatedCluster,
// 					oldDocument: req.cluster,
// 					requestedUpdate: req.body,
// 					// documentName: "CLUSTER",
// 					accountId: req.account?.id,
// 				},
// 			});
// 			res.status(200).json({ data: updatedCluster, message: "Cluster Type Updated Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /*
//  * Protected Delete Route
//  */

// /*
//  * Protected Delete Route
//  */

// /**
//  * This is a router which is used to perform a delete operation on Cluster and return it in response.
//  *
//  * ":clusterId" should be replaced with the Id of the Cluster.
//  *
//  * @function
//  * @name DELETE /api/cluster/delete/one/:clusterId
//  *
//  * @return {Cluster} - Express Response object includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.delete(
// 	"/delete/one/:clusterId",
// 	[handleAuthRouting, sanitizeAndValidate(validateClusterDelete())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const cluster = await srvcClusterDelete({ where: { id: req.cluster?.id } });
// 			serverLogger.info("Cluster Successfully Deleted: " + cluster?.id, {
// 				documentId: cluster?.id,
// 				documentName: cluster?.name,
// 				documentType: "CLUSTER",
// 				operation: "DELETE",
// 				ref: {
// 					name: req?.cluster?.name,
// 					domain: req?.cluster?.domain,
// 					icon: req?.cluster?.icon,
// 					isClusterSetup: req?.cluster?.isClusterSetup,
// 					clusterType: req?.cluster?.clusterType,
// 					setupState: req?.cluster?.setupState,
// 					paymentPlan: req?.cluster?.subscriptionPlan,
// 				},
// 			});
// 			res.status(200).json({ data: cluster, message: "Cluster Type Deleted Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a create operation on multiple Clusters and return array of Cluster and Cluster Thing Group in response.
//  *
//  * @function
//  * @name POST /api/cluster/create/many
//  *
//  * @property {object[]} data - The array of cluster input object.
//  * @property {string} data[].name - The name of the cluster. Must be a non-empty string.
//  * @property {string} data[].communicationPolicyId - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [data[].description] - (Optional) The description of the cluster. Must be a string.
//  * @property {string | undefined} [data[].clusterCode] - (Optional) The cluster code name. Must be a non-empty string.
//  * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {ClusterAndClusterThingGroupResult[]} - Express Response array of objects includes Cluster and Cluster Thing Group for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/create/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateClustersCreateMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (req.body.data.length > 20) {
// 				throw new ServerError(
// 					"Max Limit Breach: No More than 20 Documents can be created at one time.",
// 					ErrorCodes.FAILED_TO_CREATE_DOCUMENT
// 				);
// 			}
// 			const resp = await handleClusterCreateMany(req.body.data);
// 			const response = resp.filter((res) => res.status === "fulfilled") as
// 				| PromiseFulfilledResult<{
// 					cluster: srvcClusterCreateType;
// 					clusterThingGroup: CreateThingGroupResponse;
// 				}>[]
// 				| undefined;
// 			if (!response) throw new ServerError("No ClusterTypes were created, something went wrong.", ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
// 			res.status(200).json({ data: resp, message: "Clusters Created Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a read operation on multiple Cluster and return it in response.
//  *
//  * @function
//  * @name POST /api/cluster/read/many
//  *
//  * @property {object} where - The condition object for querying records with cluster fields.
//  * @property {object} [orderBy] - Use orderBy to sort a list of records or a nested list of records by a particular field or set of fields.
//  * @property {object} [select] - Use select to return specific fields by assigning true to it.
//  * @property {number} [skip] - uses skip to skip a certain number of results.
//  * @property {number} [take] - uses take to  select a limited range.
//  *
//  * @return {Cluster[]} - Express Response array of objects includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.post(
// 	"/read/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateClustersReadMany()), cacheRoute()],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const clusters = await srvcClusterReadMany({
// 				where: { ...req.body.where, clusterId: req.cluster?.id },
// 				select: req.body.select,
// 				orderBy: req.body.orderBy,
// 				skip: req.body.skip,
// 				take: req.body.take,
// 			});
// 			res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(clusters), 90);
// 			serverLogger.info("Clusters Successfully Retrieved.", {
// 				documentType: "CLUSTER",
// 				operation: "READMANY",
// 				context: {
// 					query: JSON.stringify({
// 						where: { ...req.body.where, clusterId: req.cluster?.id },
// 						select: req.body.select,
// 						orderBy: req.body.orderBy,
// 						skip: req.body.skip,
// 						take: req.body.take,
// 					}),
// 				},
// 			});
// 			res.status(200).json({ data: clusters, message: "Clusters Read Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a update operation on multiple Clusters and return array of Clusters in response.
//  *
//  * @function
//  * @name PATCH /api/cluster/update/many
//  *
//  * @property {object[]} data - The array of cluster input object.
//  * @property {string} data[].id - The Id of the cluster. Must be a non-empty string.
//  * @property {string} [data[].name] - The name of the cluster. Must be a non-empty string.
//  * @property {string} [data[].communicationPolicyId] - The communication policy ID. Must be a non-empty string.
//  * @property {string | undefined} [data[].description] - (Optional) The description of the cluster. Must be a string.
//  * @property {string | undefined} [data[].clusterCode] - (Optional) The cluster code name. Must be a non-empty string.
//  * @property {string | undefined} [data[].image] - (Optional) The image URL. Must be a non-empty S3 URL provided by Lighthouse.
//  * @property {boolean | undefined} [data[].isSecure] - (Optional) The isSecure flag. Must be a boolean.
//  * @property {object | undefined} [data[].metadata] - (Optional) The metadata. Must be an object.
//  * @property {object[] | undefined} [data[].tags] - (Optional) The tags. Must be an array of objects with { key: string, value: string } format.
//  * @property {string | undefined} [data[].tags.key] - (Optional) Tag key. Must be a non-empty string.
//  * @property {string | undefined} [data[].tags.value] - (Optional) Tag value. Must be a non-empty string.
//  * @property {number | undefined} [data[].componentCount] - (Optional) The component count. Must be a number between 1 and 20.
//  * @property {object[] | undefined} [data[].parameterConfiguration] - (Optional) The parameter configuration. Must be an array of objects.
//  * @property {string} [data[].parameterConfiguration.parameterId] - The parameter ID. Must be a string.
//  * @property {number[] | undefined} [data[].parameterConfiguration.pins] - (Optional) The pins. Must be an array of numbers.
//  * @property {"DEVICE" | "COMPONENT"} [data[].parameterConfiguration.type] - (Optional) The type. Must be a non-empty string and one of the valid parameter types.
//  * @property {number | undefined} [data[].parameterConfiguration.componentNumber] - (Optional) The component number. Must be a number between 1 and 20.
//  *
//  * @return {Cluster[]} - Express Response array of objects includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.patch(
// 	"/update/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateClustersUpdateMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			if (req.body.data.length > 20) {
// 				throw new ServerError(
// 					"Max Limit Breach: No More than 20 Documents can be created at one time.",
// 					ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
// 				);
// 			}
// 			const updatedClusters = await handleClusterUpdateMany({ data: req.body.data });
// 			if (updatedClusters.documentStore && updatedClusters.documentStore.length > 0)
// 				await srvcRevisionCreateMany({ data: updatedClusters.documentStore });
// 			res.status(200).json({ data: updatedClusters.clusters, message: "Clusters Updated Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a router which is used to perform a delete operation on multiple Clusters and return array of Clusters in response.
//  *
//  * @function
//  * @name DELETE /api/cluster/delete/many
//  *
//  * @property {string[]} ids - Array of Cluster Ids to be deleted.
//  *
//  * @return {Cluster[]} - Express Response array of objects includes Cluster for sending the server response.
//  *
//  * @throws {Error} If there is an error while handling the action routing.
//  */

// router.delete(
// 	"/delete/many",
// 	[handleAuthRouting, sanitizeAndValidate(validateClustersDeleteMany())],
// 	async (req: Request, res: Response, next: NextFunction) => {
// 		try {
// 			const clusters = await srvcClusterReadManyById(req.body.data.ids);
// 			if (clusters && clusters.length > 0) {
// 				await srvcClusterDeleteMany({ where: { id: { in: req.body.data.ids } } });
// 			}
// 			serverLogger.info("Clusters Successfully Deleted", {
// 				documentIds: req.body.data.ids,
// 				documentType: "CLUSTER",
// 				operation: "DELETEMANY",
// 			});
// 			res.status(200).json({ data: clusters, message: "Clusters Deleted Successfully" });
// 		} catch (err) {
// 			next(err);
// 		}
// 	}
// );

// /**
//  * This is a middleware to retrieve a Cluster by ID and attach it to the request object.
//  *
//  * @function
//  * @name clusterIdMiddleware
//  * @memberof router
//  * @property {Request} req - Express Request object containing client request information.
//  * @property {Response} res - Express Response object for sending the server response.
//  * @property {NextFunction} next - Express NextFunction to pass control to the next middleware.
//  *
//  * @throws {Error} If the specified Cluster is not found.
//  *
//  */

// router.param("clusterId", async (req, res, next) => {
// 	try {
// 		let cluster: srvcClusterReadByIdType = await srvcClusterReadById(req.params.clusterId);
// 		if (!cluster) throw new ServerError("Could not find Cluster. Check your url parameters.");
// 		else {
// 			let vendors: string[] = cluster.Vendors.map((e) => e.id);
// 			let accountIds: string[] = cluster.Accounts.map((e) => e.id);
// 			let projectIds: string[] = cluster.Projects.map((e) => e.id);
// 			req.cluster = { ...cluster, VendorIds: vendors, AccountIds: accountIds, ProjectIds: projectIds };
// 			next();
// 		}
// 	} catch (err) {
// 		next(err);
// 	}
// });

// export default router;
