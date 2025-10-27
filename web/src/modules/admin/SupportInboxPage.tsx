import React from 'react';
import { apiGet } from '../../api/client';
import { Card, Input, Spinner } from '../ui';

type SupportItem = { id: number; user_id: number; name: string; email: string; phone: string; message: string; created_at: string };

export function SupportInboxPage(): React.ReactElement {
  const [items, setItems] = React.useState<SupportItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [q, setQ] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true); setError(null);
    try { const data = await apiGet<SupportItem[]>('/admin/support/messages'); setItems(data); }
    catch (e: any) { setError(e?.message ?? 'Failed to load'); }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const filtered = items.filter(i => `${i.name} ${i.email ?? ''} ${i.phone ?? ''} ${i.message}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <h2>Support Inbox</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <div className="row" style={{ marginBottom: 8 }}>
        <Input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {filtered.map(m => (
          <Card key={m.id}>
            <div style={{ fontWeight: 600 }}>{m.name} (#{m.user_id})</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{m.email ?? '-'} • {m.phone ?? '-'}</div>
            <div style={{ marginTop: 8 }}>{m.message}</div>
            <div style={{ marginTop: 8, fontSize: 12, opacity: 0.8 }}>{new Date(m.created_at).toLocaleString()}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}


