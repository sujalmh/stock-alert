import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { getCookieOptions, signToken } from '../utils/jwt.js';

const router = Router();

const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
});

router.post('/signup', async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash } });
    const token = signToken({ uid: user.id });
    res.cookie('token', token, getCookieOptions());
    res.json({ id: user.id, email: user.email });
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
});

router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken({ uid: user.id });
    res.cookie('token', token, getCookieOptions());
    res.json({ id: user.id, email: user.email });
});

router.post('/logout', (req, res) => {
    res.clearCookie('token', getCookieOptions());
    res.status(204).send();
});

router.get('/me', async (req, res) => {
    const userId = (req as any).userId as number | undefined;
    if (!userId) return res.status(200).json(null);
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true } });
    res.json(user ?? null);
});

export default router;
