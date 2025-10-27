import React from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../api/client';
import { Card, Spinner } from '../ui';

export function AdminDashboard(): React.ReactElement {
  const [stats, setStats] = React.useState<{
    totalUsers: number;
    totalOrders: number;
    pendingRiderVerifications: number;
    todayOrders: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real app, you'd have a dedicated stats endpoint
        // For now, we'll just show placeholders or fetch from multiple endpoints
        const users = await apiGet<any[]>('/admin/users');
        const orders = await apiGet<any[]>('/admin/orders');
        const riders = await apiGet<any[]>('/admin/riders/pending');
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        setStats({
          totalUsers: users.length,
          totalOrders: orders.length,
          pendingRiderVerifications: riders.length,
          todayOrders: orders.filter((o: any) => new Date(o.created_at) >= today).length,
        });
      } catch (error) {
        console.error('Failed to load stats:', error);
        setStats({
          totalUsers: 0,
          totalOrders: 0,
          pendingRiderVerifications: 0,
          todayOrders: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Admin Dashboard</h1>
      
      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
            <Card>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{stats?.totalUsers ?? 0}</div>
              <div style={{ color: 'var(--muted)' }}>Total Users</div>
            </Card>
            <Card>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{stats?.totalOrders ?? 0}</div>
              <div style={{ color: 'var(--muted)' }}>Total Orders</div>
            </Card>
            <Card>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{stats?.todayOrders ?? 0}</div>
              <div style={{ color: 'var(--muted)' }}>Today's Orders</div>
            </Card>
            <Card>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{stats?.pendingRiderVerifications ?? 0}</div>
              <div style={{ color: 'var(--muted)' }}>Pending Verifications</div>
            </Card>
          </div>

          <h2 style={{ marginBottom: 16 }}>Quick Actions</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            <Card>
              <h3 style={{ marginBottom: 12 }}>User Management</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Manage users, roles, and permissions</p>
              <Link to="/admin/users" className="btn" style={{ display: 'inline-block' }}>Manage Users</Link>
            </Card>
            
            <Card>
              <h3 style={{ marginBottom: 12 }}>Rider Verification</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Review and approve rider documents</p>
              <Link to="/admin/riders" className="btn" style={{ display: 'inline-block' }}>Verify Riders</Link>
            </Card>
            
            <Card>
              <h3 style={{ marginBottom: 12 }}>Order Management</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Monitor and manage orders</p>
              <Link to="/admin/orders" className="btn" style={{ display: 'inline-block' }}>View Orders</Link>
            </Card>
            
            <Card>
              <h3 style={{ marginBottom: 12 }}>Support Inbox</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>View and respond to support messages</p>
              <Link to="/admin/support" className="btn" style={{ display: 'inline-block' }}>View Support</Link>
            </Card>
            
            <Card>
              <h3 style={{ marginBottom: 12 }}>Reports</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>View analytics and reports</p>
              <Link to="/admin/reports" className="btn" style={{ display: 'inline-block' }}>View Reports</Link>
            </Card>
            
            <Card>
              <h3 style={{ marginBottom: 12 }}>Settings</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Configure system settings</p>
              <Link to="/admin/settings" className="btn" style={{ display: 'inline-block' }}>Edit Settings</Link>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}


