import { createManyTransaction, createOneTransaction, deleteOneTransaction, readManyTransaction, updateOneTransaction } from '../../data/services/srvc-transaction';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let transaction = await createOneTransaction(req.body);
        serverLogger.info('Transaction Successfully Generated:' + transaction.id);
        res.status(200).json({message:'Transaction Successfully Generated', data: transaction})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.post('/create/many', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let transaction = await createManyTransaction(req.body);
        serverLogger.info('Transaction Successfully Generated:' + transaction);
        res.status(200).json({message:'Transaction Successfully Generated', data: transaction})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});


router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await readManyTransaction(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction), 60);
		serverLogger.info("Transaction Read Successfully");
		res.status(200).json({ message: "Transaction Read Successfully", cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:transactionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction = await mongo.transaction.findFirst({
			where: {
				id: req.params.transactionId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(transaction));
		serverLogger.info("Transaction: " + JSON.stringify(transaction));
		res.status(200).json({ message: "Transaction Read Successfully", cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction: any = await updateOneTransaction(req.body)
		serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
		res.status(200).json({ message: "Transaction Updated Successfully: " + transaction.id, cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:transactionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction: any = await deleteOneTransaction(req.body)
		serverLogger.info("Transaction Deleted Successfully: " + transaction.id);
		res.status(200).json({ message: "Transaction Deleted Successfully: " + transaction.id, cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction: any = await mongo.transaction.updateMany(req.body)
		serverLogger.info(transaction.count + " Transaction Updated Successfully: ");
		res.status(200).json({ message: transaction.count + " Transaction Updated Successfully: ", cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let transaction: any = await mongo.transaction.deleteMany(req.body)
		serverLogger.info(transaction.count + " Transaction Deleted Successfully: ");
		res.status(200).json({ message: transaction.count + " Transaction Deleted Successfully: ", cache: false, data: transaction });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});
export default router