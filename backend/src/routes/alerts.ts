import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res) => {
    const userId = (req as any).userId as number;
    const alerts = await prisma.alert.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    res.json(alerts);
});

const createSchema = z.object({
    symbol: z.string().min(1),
    operator: z.enum(['gte', 'lte']),
    threshold: z.coerce.number(),
    repeat: z.boolean().optional().default(true),
    active: z.boolean().optional().default(true)
});

router.post('/', async (req, res) => {
    const userId = (req as any).userId as number;
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { symbol, operator, threshold, repeat, active } = parsed.data;
    const created = await prisma.alert.create({
        data: {
            userId,
            symbol: symbol.toUpperCase(),
            operator,
            threshold,
            repeat: repeat ?? true,
            active: active ?? true
        }
    });
    res.status(201).json(created);
});

const patchSchema = z.object({
    threshold: z.coerce.number().optional(),
    operator: z.enum(['gte', 'lte']).optional(),
    repeat: z.boolean().optional(),
    active: z.boolean().optional()
});

router.patch('/:id', async (req, res) => {
    const userId = (req as any).userId as number;
    const id = Number(req.params.id);
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const alert = await prisma.alert.findUnique({ where: { id } });
    if (!alert || alert.userId !== userId) return res.status(404).json({ error: 'Not found' });
    const updated = await prisma.alert.update({ where: { id }, data: parsed.data });
    res.json(updated);
});

router.delete('/:id', async (req, res) => {
    const userId = (req as any).userId as number;
    const id = Number(req.params.id);
    const alert = await prisma.alert.findUnique({ where: { id } });
    if (!alert || alert.userId !== userId) return res.status(404).json({ error: 'Not found' });
    await prisma.alert.delete({ where: { id } });
    res.status(204).send();
});

export default router;
