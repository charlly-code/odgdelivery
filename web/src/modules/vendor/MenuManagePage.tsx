import React from 'react';
import { apiDelete, apiGet } from '../../api/client';
import { Card, Input, Button, Spinner, useToast } from '../ui';

export function MenuManagePage(): React.ReactElement {
  const [vendorId, setVendorId] = React.useState<number | null>(null);
  const [vendors, setVendors] = React.useState<Array<{ id: number; name?: string }>>([]);
  const [items, setItems] = React.useState<Array<{ id: number; name: string; description: string; price_cents: number; is_available: number; image_url?: string | null }>>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [q, setQ] = React.useState('');
  const { push } = useToast();

  React.useEffect(() => {
    const fromEnv = (import.meta as any).env.VITE_VENDOR_ID;
    const stored = localStorage.getItem('vendorId');
    if (fromEnv) { setVendorId(Number(fromEnv)); }
    else if (stored) { setVendorId(Number(stored)); }
    (async () => {
      try {
        const list = await apiGet<Array<{ id: number; name?: string }>>('/vendors');
        setVendors(list);
        if (!fromEnv && !stored) {
          const first = list?.[0]?.id;
          if (first) { localStorage.setItem('vendorId', String(first)); setVendorId(first); }
        }
      } catch {}
    })();
  }, []);

  const load = React.useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<typeof items>(`/vendors/${vendorId}/menu`);
      setItems(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  React.useEffect(() => { load(); }, [load]);

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr', gap: 12 }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Manage Menus</h2>
        <div className="row" style={{ gap: 8 }}>
          <select className="btn" value={vendorId ?? ''} onChange={(e) => {
            const v = e.target.value ? Number(e.target.value) : null;
            setVendorId(v);
            if (v) localStorage.setItem('vendorId', String(v));
          }}>
            <option value="">Select vendor…</option>
            {vendors.map(v => (
              <option key={v.id} value={v.id}>{v.name ?? `Vendor #${v.id}`}</option>
            ))}
          </select>
          <Input placeholder="Search menu" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      {!loading && !error && (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {items.filter(it => `${it.name} ${it.description ?? ''}`.toLowerCase().includes(q.toLowerCase())).map((it) => (
            <Card key={it.id}>
              {it.image_url && <img src={it.image_url} alt={it.name} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }} />}
              <div style={{ fontWeight: 600 }}>{it.name}</div>
              <div style={{ opacity: 0.8 }}>{it.description}</div>
              <div style={{ marginTop: 8 }}>₦{(it.price_cents / 100).toFixed(2)}</div>
              <div style={{ marginTop: 4, fontSize: 12 }}>{it.is_available ? 'Available' : 'Unavailable'}</div>
              <div className="row" style={{ marginTop: 8, gap: 8 }}>
                <Button type="button" onClick={() => { window.location.href = `/vendor/menu?edit=${it.id}`; }}>Edit</Button>
                <Button type="button" className="danger" onClick={async () => {
                  if (!vendorId) { push('No vendor selected', 'error'); return; }
                  if (!confirm('Delete this menu item?')) return;
                  try { await apiDelete(`/vendors/${vendorId}/menu/${it.id}`); push('Deleted', 'success'); load(); } catch (err: any) { push(err?.message ?? 'Failed to delete', 'error'); }
                }}>Delete</Button>
              </div>
            </Card>
          ))}
          {!items.length && <Card>No menu items yet.</Card>}
        </div>
      )}
    </div>
  );
}



