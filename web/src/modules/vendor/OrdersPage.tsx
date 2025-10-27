import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Input, Spinner, Table, useToast } from '../ui';

type VendorOrder = { id: number; user_id: number; status: string; total_cents: number; created_at: string; student_name?: string; student_phone?: string };

export function OrdersPage(): React.ReactElement {
  const vendorId = Number((import.meta as any).env.VITE_VENDOR_ID ?? 1);
  const { push } = useToast();
  const [orders, setOrders] = React.useState<VendorOrder[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [q, setQ] = React.useState('');

  const fetchOrders = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<VendorOrder[]>(`/vendors/${vendorId}/orders`);
      setOrders(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  React.useEffect(() => {
    fetchOrders();
    const es = new EventSource(`/vendors/${vendorId}/events`);
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data?.type === 'order_status') {
          fetchOrders();
        }
      } catch {}
    };
    es.onerror = () => {
      es.close();
    };
    return () => es.close();
  }, [fetchOrders]);

  const updateStatus = async (orderId: number, status: string) => {
    try {
      let reason: string | undefined;
      if (status === 'cancelled') {
        reason = prompt('Reason for decline/cancellation?') || undefined;
      }
      await apiPost(`/vendors/${vendorId}/orders/${orderId}/status`, { status, reason });
      push('Order status updated', 'success');
      fetchOrders();
    } catch (err: any) {
      push(err?.message ?? 'Failed to update order', 'error');
    }
  };

  const filtered = orders.filter(o => `${o.id} ${o.status}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <h2 style={{ marginBottom: 8 }}>Incoming Orders</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <div className="row" style={{ marginBottom: 8 }}>
        <Input placeholder="Search by ID or status" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Phone</th>
              <th>Total</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.student_name ?? `#${o.user_id}`}</td>
                <td>{o.student_phone ?? '-'}</td>
                <td>₦{(o.total_cents / 100).toFixed(2)}</td>
                <td>{o.status}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
                <td className="row" style={{ gap: 6 }}>
                  <Button type="button" variant="primary" onClick={() => updateStatus(o.id, 'preparing')}>Preparing</Button>
                  <Button type="button" onClick={() => updateStatus(o.id, 'ready')}>Ready</Button>
                  <Button type="button" onClick={() => updateStatus(o.id, 'completed')}>Completed</Button>
                  <Button type="button" variant="danger" onClick={() => updateStatus(o.id, 'cancelled')}>Decline</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


