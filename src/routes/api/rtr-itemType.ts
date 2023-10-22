import express, { NextFunction, Request, Response } from 'express';

import { createItemType } from '../../data/services/srvc-itemType';
import { logger } from 'wavefuel-utils';
import path from 'path';

const PROJECT_ROOT = path.dirname(__dirname);
const serverLogger = logger.initiateLogger(
    path.join(PROJECT_ROOT, "logs/server")
);

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let item = await createItemType(req.body.itemType);
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.get('/read', (req: Request, res: Response, next: NextFunction) => {
});

router.post('/update', (req: Request, res: Response, next: NextFunction) => {
});

router.post('/delete', (req: Request, res: Response, next: NextFunction) => {
});

export default router