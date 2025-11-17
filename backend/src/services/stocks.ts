import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

export type StockSummary = {
    symbol: string;
    name?: string;
    price?: number;
    changePct?: number;
    open?: number;
    high?: number;
    low?: number;
    prevClose?: number;
};

export async function searchStocks(query: string) {
    if (!query || query.length < 1) return [];

    const res = await yahooFinance.search(query, {
        quotesCount: 10,
        newsCount: 0
    });

    return (res.quotes || [])
        .filter((q: any) => q.symbol && (q.quoteType === "EQUITY" || q.quoteType === "ETF"))
        .map((q: any) => ({
            symbol: q.symbol,
            name: q.shortname || q.longname
        }));
}

export async function getQuote(symbol: string): Promise<StockSummary | null> {
    try {
        const q = await yahooFinance.quote(symbol);
        if (!q) return null;

        return {
            symbol: q.symbol!,
            name: q.shortName || q.longName,
            price: q.regularMarketPrice,
            changePct: q.regularMarketChangePercent,
            open: q.regularMarketOpen,
            high: q.regularMarketDayHigh,
            low: q.regularMarketDayLow,
            prevClose: q.regularMarketPreviousClose
        };
    } catch (e) {
        return null;
    }
}