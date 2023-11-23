import {
	createManyTransaction,
	createOneTransaction,
	deleteOneTransaction,
	readManyTransaction,
	updateOneTransaction,
} from "../../data/services/srvc-transaction";
import { ctrlCreateManyTransaction, ctrlCreateTransaction, ctrlDeleteManyTransaction, ctrlDeleteTransaction, ctrlReadManyTransaction, ctrlReadTransaction, ctrlUpdateManyTransaction, ctrlUpdateTransaction } from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlCreateTransaction(req.body);
		res.status(200).json({
			message: "Transaction Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlCreateManyTransaction(req.body, req.body.bulk);
		res.status(200).json({
			message: "Transactions Successfully Generated",
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await ctrlReadManyTransaction(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions));
		res.status(200).json({
			message: "Transactions Read Successfully",
			cache: false,
			data: actions,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:transactionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			transaction: {
				where: { id: req.params.transactionId },
				...req.body.transaction
			}
		};
		let transaction = await ctrlReadTransaction(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		res.status(200).json({
			message: "Transaction Read Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.transaction.where = {
			id: req.params.transactionId,
		};
		let transaction = await ctrlUpdateTransaction(req.body);
		res.status(200).json({
			message: "Transaction Updated Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			transaction: {
				where: { id: req.params.transactionId },
			}
		};
		let transaction = await ctrlDeleteTransaction(deleteInput);
		res.status(200).json({
			message: "Transaction Deleted Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlUpdateManyTransaction(req.body);
		res.status(200).json({
			message: "Transactions Updated Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await ctrlDeleteManyTransaction(req.body);
		res.status(200).json({
			message: "Transactions Deleted Successfully",
			cache: false,
			data: transaction,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
