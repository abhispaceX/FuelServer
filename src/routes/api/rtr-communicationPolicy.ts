import {
	createManyCommunicationPolicy,
	createOneCommunicationPolicy,
	deleteOneCommunicationPolicy,
	readManyCommunicationPolicy,
	updateOneCommunicationPolicy,
} from "../../data/services/srvc-communicationPolicy";
import {
	ctrlCreateCommunicationPolicy,
	ctrlCreateManyCommunicationPolicy,
	ctrlDeleteCommunicationPolicy,
	ctrlDeleteManyCommunicationPolicy,
	ctrlReadCommunicationPolicy,
	ctrlReadManyCommunicationPolicy,
	ctrlUpdateCommunicationPolicy,
	ctrlUpdateManyCommunicationPolicy,
} from "../../controllers/api/ctrl-monog";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateCommunicationPolicy(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyCommunicationPolicy(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyCommunicationPolicy(req, res, next);
});

router.get("/read/one/:communicationPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadCommunicationPolicy(req, res, next);
});

router.post("/update/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateCommunicationPolicy(req, res, next);
});

router.post("/delete/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteCommunicationPolicy(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyCommunicationPolicy(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyCommunicationPolicy(req, res, next);
});

export default router;
