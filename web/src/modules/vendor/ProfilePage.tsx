import React from 'react';
import { apiGet, apiPost } from '../../api/client';
import { Button, Card, Input, Spinner, useToast } from '../ui';

type VendorProfile = { id: number; name: string; description: string | null; image_url: string | null; is_open: number };

export function ProfilePage(): React.ReactElement {
  const vendorId = Number((import.meta as any).env.VITE_VENDOR_ID ?? 1);
  const { push } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(true);
  const [bankName, setBankName] = React.useState('');
  const [accountNumber, setAccountNumber] = React.useState('');
  const [hours, setHours] = React.useState<Array<{ day_of_week: number; open_time: string; close_time: string }>>(
    Array.from({ length: 7 }, (_, i) => ({ day_of_week: i, open_time: '08:00', close_time: '20:00' }))
  );

  React.useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiGet<VendorProfile | null>(`/vendors/${vendorId}/profile`);
        if (data) {
          setName(data.name ?? '');
          setDescription(data.description ?? '');
          setImageUrl(data.image_url ?? '');
          setIsOpen(!!data.is_open);
        }
        const bank = await apiGet<{ vendor_id: number; bank_name: string; account_number: string } | null>(`/vendors/${vendorId}/bank`).catch(() => null);
        if (bank) { setBankName(bank.bank_name); setAccountNumber(bank.account_number); }
        const hrs = await apiGet<Array<{ day_of_week: number; open_time: string; close_time: string }>>(`/vendors/${vendorId}/hours`).catch(() => []);
        if (hrs?.length) setHours(hrs);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [vendorId]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiPost('/vendors/profile', { vendorId, name, description: description || null, image_url: imageUrl || null, is_open: isOpen ? 1 : 0 });
      push('Profile saved', 'success');
    } catch (err: any) {
      push(err?.message ?? 'Failed to save profile', 'error');
    }
  };

  const saveBank = async () => {
    try { await apiPost('/vendors/bank', { vendorId, bank_name: bankName, account_number: accountNumber }); push('Bank details saved', 'success'); } catch (err: any) { push(err?.message ?? 'Failed to save bank', 'error'); }
  };

  const saveHours = async () => {
    try { await apiPost('/vendors/hours', { vendorId, hours }); push('Hours saved', 'success'); } catch (err: any) { push(err?.message ?? 'Failed to save hours', 'error'); }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      {loading && <Spinner />}
      {error && <Card><div style={{ color: 'var(--danger)' }}>{error}</div></Card>}
      <section>
        <h3>Restaurant Details</h3>
        <form onSubmit={onSave} className="grid" style={{ gridTemplateColumns: '1fr', gap: 8 }}>
          <Input className="btn" placeholder="Restaurant name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input className="btn" placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Input className="btn" placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          <label className="row" style={{ gap: 4 }}>
            <input type="checkbox" checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} /> Open for orders
          </label>
          <Button className="btn" type="submit">Save</Button>
        </form>
      </section>
      <section>
        <h3>Bank Details</h3>
        <div className="grid" style={{ gridTemplateColumns: '1fr', gap: 8 }}>
          <Input className="btn" placeholder="Bank name" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          <Input className="btn" placeholder="Account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
          <Button className="btn" type="button" onClick={saveBank}>Save</Button>
        </div>
      </section>
      <section>
        <h3>Operating Hours</h3>
        <div className="card">
          {hours.map((h, i) => (
            <div key={h.day_of_week} className="row" style={{ gap: 8, alignItems: 'center', marginBottom: 6 }}>
              <div style={{ width: 80 }}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][h.day_of_week]}</div>
              <input className="btn" style={{ width: 90 }} value={h.open_time} onChange={(e) => setHours(prev => prev.map((x, j) => j === i ? { ...x, open_time: e.target.value } : x))} />
              <span>to</span>
              <input className="btn" style={{ width: 90 }} value={h.close_time} onChange={(e) => setHours(prev => prev.map((x, j) => j === i ? { ...x, close_time: e.target.value } : x))} />
            </div>
          ))}
          <Button className="btn" type="button" onClick={saveHours}>Save Hours</Button>
        </div>
      </section>
    </div>
  );
}


