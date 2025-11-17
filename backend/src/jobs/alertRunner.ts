import cron from 'node-cron';
import { prisma } from '../prisma.js';
import { getQuote } from '../services/stocks.js';
import { sendAlertEmail } from '../services/email.js';

async function evaluateAlertsOnce() {
    // Load active alerts
    const alerts = await prisma.alert.findMany({
        where: { active: true },
        orderBy: { createdAt: 'asc' }
    });
    if (alerts.length === 0) return;

    // Group by symbol
    const bySymbol = new Map<string, typeof alerts>();
    for (const a of alerts) {
        const key = a.symbol.toUpperCase();
        if (!bySymbol.has(key)) bySymbol.set(key, [] as any);
        (bySymbol.get(key) as any).push(a);
    }

    for (const [symbol, group] of bySymbol.entries()) {
        try {
            const quote = await getQuote(symbol);
            if (!quote || !quote.price) continue;
            const price = quote.price;

            for (const a of group) {
                const condition = (a.operator === 'gte') ? price >= Number(a.threshold) : price <= Number(a.threshold);
                // Avoid duplicate triggers within 60s
                const recentlyTriggered = a.lastTriggeredAt && (Date.now() - new Date(a.lastTriggeredAt).getTime() < 60_000);
                if (condition && !recentlyTriggered) {
                    // Send email
                    const user = await prisma.user.findUnique({ where: { id: a.userId } });
                    if (user) {
                        const subject = `Alert: ${symbol} ${a.operator.toUpperCase()} ${a.threshold}`;
                        const html = `<p>Your alert for <b>${symbol}</b> triggered.</p>
<p>Price: <b>${price}</b> (condition: ${a.operator} ${a.threshold})</p>`;
                        await sendAlertEmail(user.email, subject, html);
                    }

                    // Log notification
                    await prisma.notificationLog.create({
                        data: {
                            userId: a.userId,
                            alertId: a.id,
                            symbol,
                            priceAtTrigger: price
                        }
                    });

                    // Update alert state
                    await prisma.alert.update({
                        where: { id: a.id },
                        data: {
                            lastTriggeredAt: new Date(),
                            active: a.repeat ? true : false
                        }
                    });
                }
            }
        } catch (e) {
            console.error('Alert evaluation error for', symbol, e);
        }
    }
}

export function scheduleAlertRunner() {
    // Run every minute
    cron.schedule('* * * * *', () => {
        evaluateAlertsOnce().catch(err => console.error('Alert runner error', err));
    });
    // Run once on boot after small delay
    setTimeout(() => evaluateAlertsOnce().catch(() => { }), 5000);
}
