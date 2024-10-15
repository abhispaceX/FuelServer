/**
 * This file contains routes related to API router
 */

import express from "express";
import { srvcAccountReadMany, srvcClusterReadById, srvcClusterReadByIdType, srvcProjectReadMany } from "../../core/services";

import actionRouter from "./rtr-action";
import actionSequenceRouter from "./rtr-actionSequence";
import projectActionRouter from "./rtr-projectAction";
import sceneRouter from "./rtr-scene";
import triggerRouter from "./rtr-trigger";
import protectedRouter from "./protected";
import { ServerError, handleError } from "../../core/utils/errors/errorHandler";

const router = express.Router();

router.use("/cluster/protected/:clusterId", protectedRouter);
router.use("/cluster/action/:clusterId", actionRouter);
router.use("/cluster/actionSequence/:clusterId", actionSequenceRouter);
router.use("/cluster/project/:clusterId", projectActionRouter);
router.use("/cluster/scene/:clusterId", sceneRouter);
router.use("/cluster/trigger/:clusterId", triggerRouter);

router.param("clusterId", async (req, res, next) => {
	try {
		let cluster: srvcClusterReadByIdType = await srvcClusterReadById(req.params.clusterId);
		if (!cluster) throw new ServerError("Could not find Cluster. Check your url parameters.");
		else {
			let vendors: string[] = cluster.Vendors && cluster.Vendors.length > 0 ? cluster.Vendors.map((e) => e.id) : [];
			let accountIds: string[] = cluster.Accounts.map((e) => e.id);
			let projectIds: string[] = cluster.Projects.map((e) => e.id);
			let applicationIds: string[] = cluster.Applications && cluster.Applications.length > 0 ? cluster.Applications.map((e) => e.id) : [];
			req.cluster = { ...cluster, VendorIds: vendors, AccountIds: accountIds, ProjectIds: projectIds, ApplicationIds: applicationIds };
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
