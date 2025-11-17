import { Router } from 'express';
import { z } from 'zod';
import { searchStocks, getQuote } from '../services/stocks.js';

const router = Router();

router.get('/search', async (req, res) => {
    const schema = z.object({ query: z.string().min(1) });
    const parse = schema.safeParse(req.query);
    if (!parse.success) return res.status(400).json({ error: 'query required' });
    const { query } = parse.data as any;
    const results = await searchStocks(String(query));
    res.json(results);
});

router.get('/:symbol', async (req, res) => {
    const symbol = String(req.params.symbol).toUpperCase();
    const quote = await getQuote(symbol);
    if (!quote) return res.status(404).json({ error: 'Symbol not found' });
    res.json(quote);
});

export default router;
