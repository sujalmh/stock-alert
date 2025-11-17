import { Router } from 'express';
import { prisma } from '../prisma.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/summary', async (req, res) => {
    const userId = (req as any).userId as number;
    const [totalStocks, activeAlerts, alertsSent] = await Promise.all([
        prisma.watchlistItem.count({ where: { userId } }),
        prisma.alert.count({ where: { userId, active: true } }),
        prisma.notificationLog.count({ where: { userId } })
    ]);

    res.json({ totalStocks, activeAlerts, alertsSent });
});

router.get('/recent-alerts', async (req, res) => {
    const userId = (req as any).userId as number;
    const recent = await prisma.notificationLog.findMany({
        where: { userId },
        orderBy: { sentAt: 'desc' },
        take: 10
    });
    res.json(recent);
});

export default router;
