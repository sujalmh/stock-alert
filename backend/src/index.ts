import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { cookies, authOptional } from './middleware/auth.js';
import authRouter from './routes/auth.js';
import stocksRouter from './routes/stocks.js';
import watchlistRouter from './routes/watchlist.js';
import alertsRouter from './routes/alerts.js';
import dashboardRouter from './routes/dashboard.js';
import { scheduleAlertRunner } from './jobs/alertRunner.js';

const app = express();

app.use(helmet());
app.use(cors({
    origin: (origin, cb) => {
        if (!origin) return cb(null, true); // allow non-browser tools
        if (config.corsOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('CORS not allowed'), false);
    },
    credentials: true
}));
app.use(express.json());
app.use(cookies);
app.use(authOptional);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/stocks', stocksRouter);
app.use('/api/watchlist', watchlistRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/dashboard', dashboardRouter);

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
});

scheduleAlertRunner();
