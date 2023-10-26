import { createManyItemType, createOneItemType, deleteOneItemType, readManyItemType, updateOneItemType } from '../../data/services/srvc-itemType';
import { ctrlCreateItemType, ctrlCreateManyItemType, ctrlDeleteItemType, ctrlDeleteManyItemType, ctrlReadItemType, ctrlReadManyItemType, ctrlUpdateItemType, ctrlUpdateManyItemType } from '../../controllers/api/ctrl-mongo';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { logger } from 'wavefuel-utils';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateItemType(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyItemType(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyItemType(req, res, next);
});

router.get("/read/one/:itemTypeId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadItemType(req, res, next);
});

router.post("/update/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateItemType(req, res, next);
});

router.post("/delete/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteItemType(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyItemType(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyItemType(req, res, next);
});

export default router