import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.use(authRequired);

router.get('/', async (req, res) => {
    const userId = (req as any).userId as number;
    const items = await prisma.watchlistItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
    res.json(items);
});

router.post('/', async (req, res) => {
    const userId = (req as any).userId as number;
    const schema = z.object({ symbol: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { symbol } = parsed.data;
    try {
        const created = await prisma.watchlistItem.create({ data: { userId, symbol: symbol.toUpperCase() } });
        res.status(201).json(created);
    } catch (e: any) {
        if (e.code === 'P2002') return res.status(409).json({ error: 'Already in watchlist' });
        throw e;
    }
});

router.delete('/:id', async (req, res) => {
    const userId = (req as any).userId as number;
    const id = Number(req.params.id);
    const item = await prisma.watchlistItem.findUnique({ where: { id } });
    if (!item || item.userId !== userId) return res.status(404).json({ error: 'Not found' });
    await prisma.watchlistItem.delete({ where: { id } });
    res.status(204).send();
});

export default router;
