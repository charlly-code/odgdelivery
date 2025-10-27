import React from 'react';
import { Card, Button } from '../ui';
import { Link } from 'react-router-dom';

export function VendorDashboard(): React.ReactElement {
  return (
    <div>
      <h2 style={{ marginBottom: 8 }}>Vendor Dashboard</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <Card>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Quick Actions</div>
          <div className="row">
            <Link to="/vendor/orders" className="btn">Orders</Link>
            <Link to="/vendor/menu" className="btn">Create Menu</Link>
            <Link to="/vendor/reports" className="btn">Reports</Link>
          </div>
        </Card>
        <Card>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Next Steps</div>
          <div style={{ opacity: .8, marginBottom: 8 }}>Complete your profile and branding to go live.</div>
          <div className="row">
            <Link to="/vendor/profile" className="btn">Profile</Link>
            <Link to="/vendor/branding" className="btn">Branding</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}


