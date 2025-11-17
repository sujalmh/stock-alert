import { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import { verifyToken } from '../utils/jwt.js';

export const cookies = cookieParser();

export function authOptional(req: Request, _res: Response, next: NextFunction) {
    const token = req.cookies?.token as string | undefined;
    if (token) {
        const payload = verifyToken(token);
        if (payload) {
            (req as any).userId = payload.uid;
        }
    }
    next();
}

export function authRequired(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.token as string | undefined;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const payload = verifyToken(token);
    if (!payload) return res.status(401).json({ error: 'Unauthorized' });
    (req as any).userId = payload.uid;
    next();
}
