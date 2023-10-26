import {
	ctrlCreateAction,
	ctrlCreateManyAction,
	ctrlDeleteAction,
	ctrlDeleteManyAction,
	ctrlReadAction,
	ctrlReadManyAction,
	ctrlUpdateAction,
	ctrlUpdateManyAction,
} from "../../controllers/api/ctrl-monog";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post(
	"/create",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlCreateAction(req, res, next);
	}
);

router.post(
	"/create/many",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlCreateManyAction(req, res, next);
	}
);

router.post(
	"/read/many",
	cacheMiddleware(),
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlReadManyAction(req, res, next);
	}
);

router.get(
	"/read/one/:actionId",
	cacheMiddleware(),
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlReadAction(req, res, next);
	}
);

router.post(
	"/update/one/:actionId",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlUpdateAction(req, res, next);
	}
);

router.post(
	"/delete/one/:actionId",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlDeleteAction(req, res, next);
	}
);

router.post(
	"/update/many",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlUpdateManyAction(req, res, next);
	}
);

router.post(
	"/delete/many",
	async (req: Request, res: Response, next: NextFunction) => {
		ctrlDeleteManyAction(req, res, next);
	}
);

export default router;
