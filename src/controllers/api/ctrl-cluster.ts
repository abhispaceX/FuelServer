import { postgres } from "../../core/prisma";
import {
	srvcClusterCreate,
	srvcClusterReadById,
	srvcClusterUpdate,
} from "../../core/services";
import { ErrorCodes, ServerError } from "../../core/utils/errors/errorHandler";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { $Enums, Cluster } from "../../core/prisma/generated/postgresClient";

type handleClusterCreateData = {
	name: string;
	domain: string;
	icon: string;
	clusterType: $Enums.ClusterType;
	paymentPlan: $Enums.SubscriptionPlan;
	isClusterSetup?: boolean;
	organizationId?: string;
	setupState?: $Enums.SetupState;
};

type handleClusterUpdateData = {
	name?: string;
	domain?: string;
	icon?: string;
	clusterType?: $Enums.ClusterType;
	paymentPlan?: $Enums.SubscriptionPlan;
	isClusterSetup?: boolean;
	organizationId?: string;
	setupState?: $Enums.SetupState;
};

/**
 * Function to handle the creation of a      based on the provided data.
 *
 * @async
 * @function
 * @name handleClusterCreate
 * @param {handleClusterData} data - Data containing information for cluster creation.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created cluster and its associated vendor.
 *
 * @throws {Error} If an error occurs during the cluster creation process.
 *
 */
export async function handleClusterCreate(data: handleClusterCreateData) {
	try {
		data = {
			name: data.name,
			domain: data.domain,
			icon: data.icon,
			clusterType: data.clusterType,
			paymentPlan: data.paymentPlan,
			isClusterSetup: data.isClusterSetup,
			organizationId: data.organizationId,
			setupState: data.setupState,
		};
		const cluster = await postgres.$transaction(
			async (transaction) => {
				const cluster = await srvcClusterCreate({ data: data }, transaction);
				return cluster;
			},
			{
				maxWait: 3000,
				timeout: 10000,
			}
		);

		serverLogger.info("Cluster Successfully Generated: " + cluster.id, {
			documentId: cluster.id,
			documentName: cluster.name,
			operation: "CREATE",
			ref: {
				name: cluster.name,
				domain: cluster.domain,
				icon: cluster.icon,
				clusterType: cluster.clusterType,
				paymentPlan: cluster.paymentPlan,
				isClusterSetup: cluster.isClusterSetup,
				organizationId: cluster.organizationId,
				setupState: cluster.setupState,
			},
		});

		return { cluster };
	} catch (err) {
		//
		throw err;
	}
}

export async function handleClusterCreateMany(data: handleClusterCreateData[]) {
	try {
		let clusters = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					data.map(async (e: handleClusterCreateData) => {
						e = {
							name: e.name,
							domain: e.domain,
							icon: e.icon,
							clusterType: e.clusterType,
							paymentPlan: e.paymentPlan,
							isClusterSetup: e.isClusterSetup,
							organizationId: e.organizationId,
							setupState: e.setupState,
						};

						const cluster = await srvcClusterCreate(
							{
								data: e,
							},
							transaction
						);

						serverLogger.info("Cluster Successfully Generated: " + cluster.id, {
							documentId: cluster.id,
							documentName: cluster.name,
							documentType: "CLUSTER",
							operation: "CREATE",
							ref: {
								name: cluster.name,
								domain: cluster.domain,
								icon: cluster.icon,
								clusterType: cluster.clusterType,
								paymentPlan: cluster.paymentPlan,
								isClusterSetup: cluster.isClusterSetup,
								organizationId: cluster.organizationId,
								setupState: cluster.setupState,
							},
						});
						return { cluster };
					})
				);
				return resp.map((cluster) => {
					if (cluster.status === "rejected" && cluster.reason) {
						cluster.reason = { message: cluster.reason.message, stack: cluster.reason.stack };
					}
					return cluster;
				});
			},
			{ maxWait: 3000, timeout: 10000 }
		);

		return clusters;
	} catch (err) {
		throw err;
	}
}

/**
 * Function to handle the update of a cluster based on the provided data.
 *
 * @async
 * @function
 * @name handleClusterUpdate
 * @param {Cluster} cluster - The cluster to be updated.
 * @param {handleClusterData} data - Data containing information for cluster update.
 * @returns {Promise<Cluster>} - A promise that resolves to the updated cluster.
 *
 * @throws {Error} If an error occurs during the cluster update process.
 *
 */
export async function handleClusterUpdate(params: { cluster: Cluster; data: handleClusterUpdateData }) {
	try {
		params.data = {
			name: params.data.name,
			domain: params.data.domain,
			icon: params.data.icon,
			clusterType: params.data.clusterType,
			paymentPlan: params.data.paymentPlan,
			isClusterSetup: params.data.isClusterSetup,
			organizationId: params.data.organizationId,
			setupState: params.data.setupState,
		};

		const updatedCluster = await srvcClusterUpdate({ where: { id: params.cluster.id }, data: params.data });

		serverLogger.info("Cluster Successfully Updated: " + updatedCluster.id, {
			documentId: updatedCluster.id,
			documentName: updatedCluster.name,
			operation: "UPDATE",
			ref: {
				name: updatedCluster.name,
				domain: updatedCluster.domain,
				icon: updatedCluster.icon,
				clusterType: updatedCluster.clusterType,
				paymentPlan: updatedCluster.paymentPlan,
				isClusterSetup: updatedCluster.isClusterSetup,
				organizationId: updatedCluster.organizationId,
				setupState: updatedCluster.setupState,
			},
		});

		return updatedCluster;
	} catch (err) {
		//
		throw err;
	}
}

export async function handleClusterUpdateMany(params: {
	data: {
		id: string;
		name?: string;
		domain?: string;
		icon?: string;
		clusterType?: $Enums.ClusterType;
		paymentPlan?: $Enums.SubscriptionPlan;
		isClusterSetup?: boolean;
		organizationId?: string;
		setupState?: $Enums.SetupState;
	}[];
}) {
	try {
		let documentStore: any[] = [];
		let clusters = await postgres.$transaction(
			async (transaction) => {
				let resp = await Promise.allSettled(
					params.data.map(
						async (_clusters: {
							id: string;
							name?: string;
							domain?: string;
							icon?: string;
							clusterType?: $Enums.ClusterType;
							paymentPlan?: $Enums.SubscriptionPlan;
							isClusterSetup?: boolean;
							organizationId?: string;
							setupState?: $Enums.SetupState;
						}) => {
							let cluster = await srvcClusterReadById(_clusters.id);
							if (!cluster)
								throw new ServerError(
									"Could not find the specified Cluster. Check your url parameters.",
									ErrorCodes.FAILED_TO_UPDATE_DOCUMENT
								);
							_clusters = {
								id: _clusters.id,
								name: _clusters.name,
								domain: _clusters.domain,
								icon: _clusters.icon,
								clusterType: _clusters.clusterType,
								paymentPlan: _clusters.paymentPlan,
								isClusterSetup: _clusters.isClusterSetup,
								organizationId: _clusters.organizationId,
								setupState: _clusters.setupState,
							};

							const updatedCluster = await srvcClusterUpdate(
								{
									where: { id: cluster.id },
									data: _clusters,
								},
								transaction
							);
							documentStore.push({
								documentId: updatedCluster.id,
								newDocument: updatedCluster,
								oldDocument: cluster,
								requestedUpdate: params.data,
								documentName: "CLUSTER",
							});
							serverLogger.info("Cluster Successfully UPDATED: " + updatedCluster.id, {
								documentId: updatedCluster.id,
								documentName: updatedCluster.name,
								documentType: "CLUSTER",
								operation: "UPDATE",
								ref: {
									name: updatedCluster.name,
									domain: updatedCluster.domain,
									icon: updatedCluster.icon,
									clusterType: updatedCluster.clusterType,
									paymentPlan: updatedCluster.paymentPlan,
									isClusterSetup: updatedCluster.isClusterSetup,
									organizationId: updatedCluster.organizationId,
									setupState: updatedCluster.setupState,
								},
							});
							return { updatedCluster };
						}
					)
				);
				return resp;
			},
			{ maxWait: 3000, timeout: 10000 }
		);
		clusters.map((cluster) => {
			if (cluster.status === "rejected" && cluster.reason) {
				cluster.reason = { message: cluster.reason.message, stack: cluster.reason.stack };
			}
			return cluster;
		});
		return { clusters, documentStore };
	} catch (err) {
		throw err;
	}
}
