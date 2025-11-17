import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { endpoints, type Alert, type WatchlistItem } from '@/lib/api';
import { useLocation } from 'react-router-dom';

function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const AlertSettings = () => {
  const qc = useQueryClient();
  const qp = useQueryParams();
  const preselected = qp.get('symbols')?.split(',').filter(Boolean) || [];

  const watchlistQ = useQuery({ queryKey: ['watchlist'], queryFn: endpoints.listWatchlist });
  const alertsQ = useQuery({ queryKey: ['alerts'], queryFn: endpoints.listAlerts });

  const create = useMutation({
    mutationFn: endpoints.createAlert,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Alert> }) => endpoints.updateAlert(id, data as any),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
  const del = useMutation({
    mutationFn: (id: number) => endpoints.deleteAlert(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  const [form, setForm] = useState({ symbol: '', operator: 'gte' as 'gte'|'lte', threshold: '' });

  useEffect(() => {
    if (!form.symbol && preselected.length > 0) setForm(f => ({ ...f, symbol: preselected[0]! }));
  }, [preselected]);

  const symbols = (watchlistQ.data || []).map(w => w.symbol);
  const effectiveSymbols = symbols.length ? symbols : preselected;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const threshold = Number(form.threshold);
    if (!form.symbol || Number.isNaN(threshold)) return;
    create.mutate({ symbol: form.symbol, operator: form.operator, threshold, repeat: true, active: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create Alert</CardTitle>
            <CardDescription>Choose a symbol and set a price condition</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid md:grid-cols-4 gap-4">
              <div>
                <Label>Symbol</Label>
                <Select value={form.symbol} onValueChange={(v) => setForm(f => ({ ...f, symbol: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder={effectiveSymbols.length ? 'Select symbol' : 'No symbols yet'} />
                  </SelectTrigger>
                  <SelectContent>
                    {effectiveSymbols.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Operator</Label>
                <Select value={form.operator} onValueChange={(v) => setForm(f => ({ ...f, operator: v as any }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gte">≥ greater or equal</SelectItem>
                    <SelectItem value="lte">≤ less or equal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Threshold</Label>
                <Input value={form.threshold} onChange={(e) => setForm(f => ({ ...f, threshold: e.target.value }))} placeholder="e.g. 185" />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={create.isPending}>Create Alert</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Alerts</CardTitle>
            <CardDescription>Manage, enable/disable or delete</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(alertsQ.data || []).map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-2 text-sm">
                    <Badge>{a.symbol}</Badge>
                    <span>{a.operator} {a.threshold}</span>
                    {a.active ? <span className="text-green-600">active</span> : <span className="text-muted-foreground">inactive</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => update.mutate({ id: a.id, data: { active: !a.active } })}>
                      {a.active ? 'Disable' : 'Enable'}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => del.mutate(a.id)}>Delete</Button>
                  </div>
                </div>
              ))}
              {alertsQ.data && alertsQ.data.length === 0 && (
                <div className="text-sm text-muted-foreground">No alerts yet.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AlertSettings;
