import express, { NextFunction, Request, Response } from 'express';

import { createItemType } from '../../data/services/srvc-itemType';
import { logger } from 'wavefuel-utils';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let itemType = await createItemType(req.body);
        serverLogger.info('Item Type Successfully Generated:' + itemType.id);
        res.status(200).json({message:'Item Type Successfully Generated', data: itemType})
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