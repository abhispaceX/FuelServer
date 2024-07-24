/**
 * This file contains routes related to API router
 */

import express from "express";
import { srvcClusterReadById, srvcClusterReadByIdType } from "../../core/services";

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
import spaceRouter from "./rtr-space";
import sceneRouter from "./rtr-scene";
import triggerRouter from "./rtr-trigger";
import databaseRouter from "./rtr-database";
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
router.use("/:clusterId/space", spaceRouter);
router.use("/:clusterId/scene", sceneRouter);
router.use("/:clusterId/trigger", triggerRouter);
router.use("/database", databaseRouter);

router.param("clusterId", async (req, res, next) => {
	try {
		let cluster: srvcClusterReadByIdType = await srvcClusterReadById(req.params.clusterId);
		if (!cluster) throw new ServerError("Could not find Cluster. Check your url parameters.");
		else {
			let vendors: string[] = cluster.Vendors.map((e) => e.id);
			let accounts: string[] = cluster.Accounts.map((e) => e.id);
			let projects: string[] = cluster.Projects.map((e) => e.id);
			req.cluster = { ...cluster, VendorIds: vendors, AccountIds: accounts, ProjectIds: projects };
			next();
		}
	} catch (err) {
		next(err);
	}
});

export default router;
