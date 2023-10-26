import { createManyItem, createOneItem, deleteOneItem, readManyItem, updateOneItem } from "../../data/services/srvc-item";
import { createOneItemType, readManyItemType } from "../../data/services/srvc-itemType";
import { ctrlCreateItem, ctrlCreateManyItem, ctrlDeleteItem, ctrlDeleteManyItem, ctrlReadItem, ctrlReadManyItem, ctrlUpdateItem, ctrlUpdateManyItem } from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import { readManyCommunicationPolicy } from "../../data/services/srvc-communicationPolicy";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateItem(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyItem(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyItem(req, res, next);
});

router.get("/read/one/:itemId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadItem(req, res, next);
});

router.post("/update/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateItem(req, res, next);
});

router.post("/delete/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteItem(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyItem(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyItem(req, res, next);
});


export default router;
