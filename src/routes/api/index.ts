/**
 * This file contains routes related to API router
 */

import express, { NextFunction, Request, Response } from "express";
import { srvcOrganizationReadById, srvcOrganizationReadByIdType } from "../../data/services";

import actionRouter from "./rtr-action";
import communicationPolicyRouter from "./rtr-communicationPolicy";
import cookieParser from "cookie-parser";
import deviceRouter from "./rtr-device";
import { extendResponseJSON } from "../../middleware/communication/mw-response";
import firmwareRouter from "./rtr-firmware";
import gatewayRouter from "./rtr-gateway";
import itemRouter from "./rtr-item";
import itemTypeRouter from "./rtr-itemType";
import parameterRouter from "./rtr-parameter";
import protectedRouter from "./protected";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.use(cookieParser());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(extendResponseJSON);

router.use("/:organizationId/protected", protectedRouter);
router.use("/:organizationId/firmware", firmwareRouter);
router.use("/:organizationId/action", actionRouter);
router.use("/:organizationId/parameter", parameterRouter);
router.use("/:organizationId/itemType", itemTypeRouter);
router.use("/:organizationId/item", itemRouter);
router.use("/:organizationId/communicationPolicy", communicationPolicyRouter);
router.use("/:organizationId/device", deviceRouter);
router.use("/:organizationId/gateway", gatewayRouter);

router.param("organizationId", async (req, res, next) => {
	try {
		let org: srvcOrganizationReadByIdType = await srvcOrganizationReadById(req.params.organizationId);
		if (!org) throw new Error("Could not find Organization. Check your url parameters.");
		else {
			let vendors: string[] = org.Vendors.map((e) => e.id);
			let accounts: string[] = org.Accounts.map((e) => e.id);
			let projects: string[] = org.Projects.map((e) => e.id);
			req.organization = { ...org, VendorIds: vendors, AccountIds: accounts, ProjectIds: projects };
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Organization. Check your url parameters." });
	}
});

export default router;
