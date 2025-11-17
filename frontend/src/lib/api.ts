const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    });

    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const body = isJson ? await res.json() : (await res.text());

    if (!res.ok) {
        const message = isJson ? (body?.error || body?.message || 'Request failed') : String(body);
        throw new Error(message);
    }

    return body as T;
}

export const api = {
    get: <T>(path: string) => request<T>(path, { method: 'GET' }),
    post: <T>(path: string, data?: any) => request<T>(path, { method: 'POST', body: JSON.stringify(data ?? {}) }),
    patch: <T>(path: string, data?: any) => request<T>(path, { method: 'PATCH', body: JSON.stringify(data ?? {}) }),
    delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

// Domain helpers
export type Me = { id: number; email: string } | null;
export type StockResult = { symbol: string; name?: string }[];
export type Quote = { symbol: string; name?: string; price?: number; changePct?: number; open?: number; high?: number; low?: number; prevClose?: number };
export type WatchlistItem = { id: number; userId: number; symbol: string; createdAt: string };
export type Alert = { id: number; userId: number; symbol: string; operator: 'gte' | 'lte'; threshold: number; repeat: boolean; active: boolean; lastTriggeredAt?: string | null; createdAt: string };
export type DashboardSummary = { totalStocks: number; activeAlerts: number; alertsSent: number };
export type NotificationLog = { id: number; userId: number; alertId: number; symbol: string; priceAtTrigger: number; sentAt: string };

export const endpoints = {
    me: () => api.get<Me>('/api/auth/me'),
    login: (data: { email: string; password: string }) => api.post<Me>('/api/auth/login', data),
    signup: (data: { email: string; password: string }) => api.post<Me>('/api/auth/signup', data),
    logout: () => api.post<void>('/api/auth/logout'),

    searchStocks: (query: string) => api.get<StockResult>(`/api/stocks/search?query=${encodeURIComponent(query)}`),
    getQuote: (symbol: string) => api.get<Quote>(`/api/stocks/${encodeURIComponent(symbol)}`),

    listWatchlist: () => api.get<WatchlistItem[]>('/api/watchlist'),
    addWatchlist: (symbol: string) => api.post<WatchlistItem>('/api/watchlist', { symbol }),
    removeWatchlist: (id: number) => api.delete<void>(`/api/watchlist/${id}`),

    listAlerts: () => api.get<Alert[]>('/api/alerts'),
    createAlert: (payload: { symbol: string; operator: 'gte' | 'lte'; threshold: number; repeat?: boolean; active?: boolean }) => api.post<Alert>('/api/alerts', payload),
    updateAlert: (id: number, data: Partial<{ threshold: number; operator: 'gte' | 'lte'; repeat: boolean; active: boolean }>) => api.patch<Alert>(`/api/alerts/${id}`, data),
    deleteAlert: (id: number) => api.delete<void>(`/api/alerts/${id}`),

    dashboardSummary: () => api.get<DashboardSummary>('/api/dashboard/summary'),
    recentAlerts: () => api.get<NotificationLog[]>('/api/dashboard/recent-alerts'),
};
