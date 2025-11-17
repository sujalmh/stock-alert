export const qk = {
    me: ['me'] as const,
    search: (query: string) => ['search', query] as const,
    quote: (symbol: string) => ['quote', symbol] as const,
    watchlist: ['watchlist'] as const,
    alerts: ['alerts'] as const,
    dashboard: ['dashboard'] as const,
    recentAlerts: ['recentAlerts'] as const,
};
