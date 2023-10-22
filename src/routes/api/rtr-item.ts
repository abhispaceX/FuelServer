import { createItemType, readItemType } from '../../data/services/srvc-itemType';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { createItem } from '../../data/services/srvc-item';
import { logger } from 'wavefuel-utils';
import { mongo } from '../../data/prisma';
import path from 'path';

const PROJECT_ROOT = path.dirname(__dirname);
const serverLogger = logger.initiateLogger(
    path.join(PROJECT_ROOT, "logs/server")
);

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let itemType: any = await readItemType( {itemType: {where: {name: req.body?.itemType?.name}}})
        if(itemType.length === 0) {
            throw new Error('Invalid Item Type');
        }
        else {
            let modItemCreate = req.body;
            modItemCreate.itemType = {id: itemType[0].id};
            let item = await createItem(modItemCreate);
            serverLogger.info('Item Created: '+ JSON.stringify(item));
            res.json(item);
        }
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null, isCached: false})
    }
});

router.get('/read', cacheMiddleware(), (req: Request, res: Response, next: NextFunction) => {
});

router.post('/update', (req: Request, res: Response, next: NextFunction) => {
});

router.post('/delete', (req: Request, res: Response, next: NextFunction) => {
});

export default router