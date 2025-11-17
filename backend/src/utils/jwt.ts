import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { config } from '../config.js';

export type JwtPayload = { uid: number };

export function signToken(payload: JwtPayload, expiresIn: string = '7d') {
    const secret: Secret = config.jwtSecret as Secret;
    const options: SignOptions = { expiresIn: expiresIn as any };
    return jwt.sign(payload as any, secret, options);
}

export function verifyToken(token: string): JwtPayload | null {
    try {
        const secret: Secret = config.jwtSecret as Secret;
        return jwt.verify(token, secret) as JwtPayload;
    } catch {
        return null;
    }
}

export function getCookieOptions() {
    const isProd = config.nodeEnv === 'production';
    return {
        httpOnly: true as const,
        secure: isProd,
        sameSite: ('lax' as const),
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };
}
