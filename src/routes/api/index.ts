/**
 * This file contains routes related to API router
 */

import express from "express";
import { srvcAccountReadMany, srvcClusterReadById, srvcClusterReadByIdType, srvcProjectReadMany } from "../../core/services";

import actionRouter from "./rtr-action";
import communicationPolicyRouter from "./rtr-communicationPolicy";
import deviceRouter from "./rtr-device";
import firmwareRouter from "./rtr-firmware";
import gatewayRouter from "./rtr-gateway";
import itemRouter from "./rtr-item";
import itemTypeRouter from "./rtr-itemType";
import parameterRouter from "./rtr-parameter";
import actionTemplateRouter from "./rtr-actionTemplate";
import actionSequenceRouter from "./rtr-actionSequence";
import projectRouter from "./rtr-project";
import projectTypeRouter from "./rtr-projectType";
import spaceRouter from "./rtr-space";
import spaceTypeRouter from "./rtr-spaceType";
import segmentRouter from "./rtr-segment";
import sceneRouter from "./rtr-scene";
import triggerRouter from "./rtr-trigger";
import protectedRouter from "./protected";
import { ServerError, handleError } from "../../core/utils/errors/errorHandler";

const router = express.Router();

router.use("/:clusterId/protected", protectedRouter);
router.use("/:clusterId/firmware", firmwareRouter);
router.use("/:clusterId/action", actionRouter);
router.use("/:clusterId/parameter", parameterRouter);
router.use("/:clusterId/itemType", itemTypeRouter);
router.use("/:clusterId/item", itemRouter);
router.use("/:clusterId/communicationPolicy", communicationPolicyRouter);
router.use("/:clusterId/device", deviceRouter);
router.use("/:clusterId/gateway", gatewayRouter);
router.use("/:clusterId/actionTemplate", actionTemplateRouter);
router.use("/:clusterId/actionSequence", actionSequenceRouter);
router.use("/:clusterId/project", projectRouter);
router.use("/:clusterId/projectType", projectTypeRouter);
router.use("/:clusterId/space", spaceRouter);
router.use("/:clusterId/spaceType", spaceTypeRouter);
router.use("/:clusterId/segment", segmentRouter);
router.use("/:clusterId/scene", sceneRouter);
router.use("/:clusterId/trigger", triggerRouter);

router.param("clusterId", async (req, res, next) => {
	try {
		let cluster: srvcClusterReadByIdType = await srvcClusterReadById(req.params.clusterId);
		let accounts = await srvcAccountReadMany({
			where: {
				Clusters: {
					some: {
						id: cluster?.id,
					},
				},
			},
			select: {
				id: true,
			},
		});
		let projects = await srvcProjectReadMany({
			where: {
				clusterId: cluster?.id,
			},
			select: { id: true },
		});
		if (!cluster) throw new ServerError("Could not find Cluster. Check your url parameters.");
		else {
			let vendors: string[] = cluster.Vendors.map((e) => e.id);
			let accountIds: string[] = accounts.map((e) => e.id);
			let projectIds: string[] = projects.map((e) => e.id);
			req.cluster = { ...cluster, VendorIds: vendors, AccountIds: accountIds, ProjectIds: projectIds };
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
