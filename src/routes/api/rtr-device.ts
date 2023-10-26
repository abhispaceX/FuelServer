import { createManyDevice, createOneDevice, deleteOneDevice, readManyDevice, updateOneDevice } from "../../data/services/srvc-device";
import {
	ctrlCreateDevice,
	ctrlCreateManyDevice,
	ctrlDeleteDevice,
	ctrlDeleteManyDevice,
	ctrlReadDevice,
	ctrlReadManyDevice,
	ctrlUpdateDevice,
	ctrlUpdateManyDevice,
} from "../../controllers/api/ctrl-monog";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateDevice(req, res, next);
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlCreateManyDevice(req, res, next);
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadManyDevice(req, res, next);
});

router.get("/read/one/:deviceId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	ctrlReadDevice(req, res, next);
});

router.post("/update/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateDevice(req, res, next);
});

router.post("/delete/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteDevice(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyDevice(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyDevice(req, res, next);
});

export default router;
