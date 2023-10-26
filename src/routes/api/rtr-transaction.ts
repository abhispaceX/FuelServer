import {
	createManyTransaction,
	createOneTransaction,
	deleteOneTransaction,
	readManyTransaction,
	updateOneTransaction,
} from "../../data/services/srvc-transaction";
import { ctrlCreateManyTransaction, ctrlCreateTransaction, ctrlDeleteManyTransaction, ctrlDeleteTransaction, ctrlReadManyTransaction, ctrlReadTransaction, ctrlUpdateManyTransaction, ctrlUpdateTransaction } from "../../controllers/api/ctrl-monog";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateTransaction(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyTransaction(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyTransaction(req, res, next);
});

router.get("/read/one/:transactionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadTransaction(req, res, next);
});

router.post("/update/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateTransaction(req, res, next);
});

router.post("/delete/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteTransaction(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyTransaction(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyTransaction(req, res, next);
});

export default router;
