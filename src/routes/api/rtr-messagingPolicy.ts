import { createManyMessagingPolicy, createOneMessagingPolicy, deleteOneMessagingPolicy, readManyMessagingPolicy, updateOneMessagingPolicy } from '../../data/services/srvc-messagingPolicy';
import { ctrlCreateManyMessagingPolicy, ctrlCreateMessagingPolicy, ctrlDeleteManyMessagingPolicy, ctrlDeleteMessagingPolicy, ctrlReadManyMessagingPolicy, ctrlReadMessagingPolicy, ctrlUpdateManyMessagingPolicy, ctrlUpdateMessagingPolicy } from '../../controllers/api/ctrl-monog';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateMessagingPolicy(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyMessagingPolicy(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyMessagingPolicy(req, res, next);
});

router.get("/read/one/:messagingPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadMessagingPolicy(req, res, next);
});

router.post("/update/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateMessagingPolicy(req, res, next);
});

router.post("/delete/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteMessagingPolicy(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyMessagingPolicy(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyMessagingPolicy(req, res, next);
});


export default router