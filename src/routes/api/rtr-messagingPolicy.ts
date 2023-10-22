import express, { NextFunction, Request, Response } from 'express';

const router = express.Router();

router.post('/create', (req: Request, res: Response, next: NextFunction) => {
});

router.get('/read', (req: Request, res: Response, next: NextFunction) => {
});

router.post('/update', (req: Request, res: Response, next: NextFunction) => {
});

router.post('/delete', (req: Request, res: Response, next: NextFunction) => {
});

export default router