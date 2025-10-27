import React from 'react';
import { apiGet, apiPost } from '../../api/client';

export function RiderVerificationPage(): React.ReactElement {
  const [docs, setDocs] = React.useState<Array<{ id: number; user_id: number; document_type: string; document_url: string; status: string; name: string }>>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<typeof docs>('/admin/riders/pending');
      setDocs(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  async function act(docId: number, action: 'approve' | 'reject') {
    await apiPost(`/admin/riders/${action}`, { docId });
    await load();
  }

  return (
    <div>
      <h2>Rider Verification</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: '#f87171' }}>{error}</p>}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {docs.map(d => (
          <div className="btn" key={d.id}>
            <div style={{ fontWeight: 600 }}>{d.name}</div>
            <div>{d.document_type}</div>
            <a href={d.document_url} target="_blank" rel="noreferrer">View Document</a>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button className="btn" onClick={() => act(d.id, 'approve')}>Approve</button>
              <button className="btn" onClick={() => act(d.id, 'reject')}>Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


