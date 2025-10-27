import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Spinner, Table, Input, useToast } from '../ui';

export function UsersPage(): React.ReactElement {
  const { push } = useToast();
  const [users, setUsers] = React.useState<Array<{ id: number; name: string; email: string; phone: string; role: string; is_verified: number }>>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [q, setQ] = React.useState('');

  React.useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        const data = await apiGet<typeof users>('/admin/users');
        setUsers(data);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  async function activate(id: number, active: boolean) {
    try { await apiPost(`/admin/users/${id}/${active ? 'activate' : 'deactivate'}`, {}); push('Updated', 'success'); load(); } catch (err: any) { push(err?.message ?? 'Failed', 'error'); }
  }

  async function resetPassword(id: number) {
    try { await apiPost(`/admin/users/${id}/reset-password`, {}); push('Reset email sent', 'success'); } catch (err: any) { push(err?.message ?? 'Failed', 'error'); }
  }

  async function remove(id: number) {
    if (!confirm('Delete this user?')) return;
    try { await fetch(`/admin/users/${id}`, { method: 'DELETE', headers: { 'x-api-key': (import.meta as any).env.VITE_ADMIN_API_KEY } as any }); push('Deleted', 'success'); load(); } catch (err: any) { push(err?.message ?? 'Failed', 'error'); }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 8 }}>Users</h2>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      {!loading && !error && (
        <>
        <div className="row" style={{ marginBottom: 8 }}>
          <Input placeholder="Search name/email/phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter(u => `${u.name} ${u.email ?? ''} ${u.phone ?? ''}`.toLowerCase().includes(q.toLowerCase())).map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>{u.role}</td>
                  <td className="row" style={{ gap: 6 }}>
                    <Button type="button" variant="primary" onClick={() => activate(u.id, true)}>Activate</Button>
                    <Button type="button" variant="danger" onClick={() => activate(u.id, false)}>Deactivate</Button>
                    <Button type="button" onClick={() => resetPassword(u.id)}>Reset Password</Button>
                    <Button type="button" variant="danger" onClick={() => remove(u.id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}


