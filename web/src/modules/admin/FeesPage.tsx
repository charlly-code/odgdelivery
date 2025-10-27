import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Input, Spinner, useToast } from '../ui';

type FeeVersion = { id: number; version: number; platform_fee_bps: number; delivery_fee_cents: number; surge_multiplier: number; notes: string | null; created_at: string };

export function FeesPage(): React.ReactElement {
  const { push } = useToast();
  const [versions, setVersions] = React.useState<FeeVersion[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [platformFeeBps, setPlatformFeeBps] = React.useState('');
  const [deliveryFee, setDeliveryFee] = React.useState('');
  const [surge, setSurge] = React.useState('1.00');
  const [notes, setNotes] = React.useState('');

  const fetchFees = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<FeeVersion[]>('/admin/fees');
      setVersions(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load fees');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { fetchFees(); }, [fetchFees]);

  const createVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    const pf = Number(platformFeeBps);
    const df = Math.round(Number(deliveryFee) * 100);
    const sm = Number(surge);
    if (Number.isNaN(pf) || Number.isNaN(df) || Number.isNaN(sm)) { push('Enter valid fee values', 'error'); return; }
    try {
      await apiPost('/admin/fees', { platform_fee_bps: pf, delivery_fee_cents: df, surge_multiplier: sm, notes: notes || undefined });
      push('Fee version created', 'success');
      setPlatformFeeBps(''); setDeliveryFee(''); setSurge('1.00'); setNotes('');
      fetchFees();
    } catch (err: any) { push(err?.message ?? 'Failed to create version', 'error'); }
  };

  const rollback = async (version: number) => {
    try { await apiPost('/admin/fees/rollback', { version }); push('Rolled back', 'success'); fetchFees(); } catch (err: any) { push(err?.message ?? 'Failed to rollback', 'error'); }
  };

  return (
    <div>
      <h2>Fees Configuration</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <Card>
        <form className="row" onSubmit={createVersion} style={{ gap: 8, alignItems: 'center' }}>
          <Input placeholder="Platform fee (bps) e.g. 100" value={platformFeeBps} onChange={(e) => setPlatformFeeBps(e.target.value)} />
          <Input placeholder="Delivery fee (e.g. 500.00)" value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} />
          <Input placeholder="Surge multiplier (e.g. 1.25)" value={surge} onChange={(e) => setSurge(e.target.value)} />
          <Input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Button type="submit">Create Version</Button>
        </form>
      </Card>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Version</th>
              <th>Platform Fee</th>
              <th>Delivery Fee</th>
              <th>Surge</th>
              <th>Notes</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {versions.map(v => (
              <tr key={v.id}>
                <td>{v.version}</td>
                <td>{(v.platform_fee_bps / 100).toFixed(2)}%</td>
                <td>₦{(v.delivery_fee_cents / 100).toFixed(2)}</td>
                <td>{v.surge_multiplier.toFixed(2)}x</td>
                <td>{v.notes ?? '-'}</td>
                <td>{new Date(v.created_at).toLocaleString()}</td>
                <td><Button type="button" onClick={() => rollback(v.version)}>Rollback to here</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


