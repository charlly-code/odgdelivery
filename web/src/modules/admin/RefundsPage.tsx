import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Input, Spinner, useToast } from '../ui';

type Refund = { id: number; order_id: number; user_id: number; user_name: string; amount_cents: number; reason: string | null; status: string; created_at: string; processed_at: string | null };

export function RefundsPage(): React.ReactElement {
  const { push } = useToast();
  const [rows, setRows] = React.useState<Refund[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [orderId, setOrderId] = React.useState('');
  const [userId, setUserId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [reason, setReason] = React.useState('');

  const fetchRefunds = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Refund[]>('/admin/refunds');
      setRows(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load refunds');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { fetchRefunds(); }, [fetchRefunds]);

  const createRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount_cents = Math.round(Number(amount) * 100);
    if (!orderId || !userId || Number.isNaN(amount_cents) || amount_cents <= 0) { push('Enter order, user and valid amount', 'error'); return; }
    try {
      await apiPost('/admin/refunds', { order_id: Number(orderId), user_id: Number(userId), amount_cents, reason: reason || undefined });
      push('Refund created', 'success');
      setOrderId(''); setUserId(''); setAmount(''); setReason('');
      fetchRefunds();
    } catch (err: any) { push(err?.message ?? 'Failed to create refund', 'error'); }
  };

  const markProcessed = async (id: number) => {
    try { await apiPost(`/admin/refunds/${id}/mark-processed`, {}); push('Marked processed', 'success'); fetchRefunds(); } catch (err: any) { push(err?.message ?? 'Failed to mark processed', 'error'); }
  };

  return (
    <div>
      <h2>Refunds</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <Card>
        <form className="row" onSubmit={createRefund} style={{ gap: 8, alignItems: 'center' }}>
          <Input placeholder="Order ID" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
          <Input placeholder="User ID" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <Input placeholder="Amount (e.g. 5000.00)" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Input placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button type="submit">Create Refund</Button>
        </form>
      </Card>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Order</th>
              <th>User</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Reason</th>
              <th>Created</th>
              <th>Processed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>#{r.order_id}</td>
                <td>{r.user_name} (#{r.user_id})</td>
                <td>₦{(r.amount_cents / 100).toFixed(2)}</td>
                <td>{r.status}</td>
                <td>{r.reason ?? '-'}</td>
                <td>{new Date(r.created_at).toLocaleString()}</td>
                <td>{r.processed_at ? new Date(r.processed_at).toLocaleString() : '-'}</td>
                <td>{r.status !== 'processed' && <Button type="button" onClick={() => markProcessed(r.id)}>Mark Processed</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


