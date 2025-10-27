import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Input, Spinner, Table, useToast } from '../ui';

type Payout = { id: number; vendor_id: number; vendor_name: string; amount_cents: number; status: string; reference: string | null; created_at: string; paid_at: string | null };

export function PayoutsPage(): React.ReactElement {
  const { push } = useToast();
  const [rows, setRows] = React.useState<Payout[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [vendorId, setVendorId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [reference, setReference] = React.useState('');

  const fetchPayouts = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Payout[]>('/admin/payouts');
      setRows(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load payouts');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { fetchPayouts(); }, [fetchPayouts]);

  const createPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount_cents = Math.round(Number(amount) * 100);
    if (!vendorId || !amount || Number.isNaN(amount_cents) || amount_cents <= 0) { push('Enter vendor and valid amount', 'error'); return; }
    try {
      await apiPost('/admin/payouts', { vendorId: Number(vendorId), amount_cents, reference: reference || undefined });
      push('Payout created', 'success');
      setVendorId(''); setAmount(''); setReference('');
      fetchPayouts();
    } catch (err: any) { push(err?.message ?? 'Failed to create payout', 'error'); }
  };

  const markPaid = async (id: number) => {
    try { await apiPost(`/admin/payouts/${id}/mark-paid`, {}); push('Marked as paid', 'success'); fetchPayouts(); } catch (err: any) { push(err?.message ?? 'Failed to mark paid', 'error'); }
  };

  return (
    <div>
      <h2>Payouts</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <Card>
        <form className="row" onSubmit={createPayout} style={{ gap: 8, alignItems: 'center' }}>
          <Input placeholder="Vendor ID" value={vendorId} onChange={(e) => setVendorId(e.target.value)} />
          <Input placeholder="Amount (e.g. 25000.00)" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Input placeholder="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} />
          <Button type="submit">Create Payout</Button>
        </form>
      </Card>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Vendor</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Reference</th>
              <th>Created</th>
              <th>Paid At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.vendor_name} (#{p.vendor_id})</td>
                <td>₦{(p.amount_cents / 100).toFixed(2)}</td>
                <td>{p.status}</td>
                <td>{p.reference ?? '-'}</td>
                <td>{new Date(p.created_at).toLocaleString()}</td>
                <td>{p.paid_at ? new Date(p.paid_at).toLocaleString() : '-'}</td>
                <td>{p.status !== 'paid' && <Button type="button" onClick={() => markPaid(p.id)}>Mark Paid</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


