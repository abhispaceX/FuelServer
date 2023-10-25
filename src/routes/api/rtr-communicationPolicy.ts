import express, { NextFunction, Request, Response } from 'express';

import { createCommunicationPolicy } from '../../data/services/srvc-communicationPolicy';
import { logger } from 'wavefuel-utils';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let communicationPolicy = await createCommunicationPolicy(req.body);
        serverLogger.info('Communication Policy Successfully Generated:' + communicationPolicy.id);
        res.status(200).json({message:'Communication Policy Successfully Generated', data: communicationPolicy})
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