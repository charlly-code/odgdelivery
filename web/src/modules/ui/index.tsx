import React from 'react';

export function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'default'; size?: 'sm' | 'md' | 'lg' }): React.ReactElement {
  const { className, variant = 'default', size = 'md', ...rest } = props as any;
  const sizeCls = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  const variantCls = variant === 'primary' ? 'primary' : variant === 'ghost' ? 'ghost' : variant === 'danger' ? 'danger' : '';
  return <button {...rest} className={`btn ${variantCls} ${sizeCls} ${className ?? ''}`} />;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>): React.ReactElement {
  return <input {...props} className={`input ${props.className ?? ''}`} />;
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }): React.ReactElement {
  return <div className={`card ${className ?? ''}`}>{children}</div>;
}

export function Table<T>({ columns, rows, rowKey }: { columns: Array<{ key: keyof T; label: string }>; rows: T[]; rowKey: (r: T) => React.Key; }): React.ReactElement {
  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>{columns.map(c => <th key={String(c.key)}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={rowKey(r)}>
              {columns.map(c => <td key={String(c.key)}>{String(r[c.key])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Spinner(): React.ReactElement {
  return <div className="row"><div className="spinner" /><div>Loading…</div></div>;
}

type ToastItem = { id: number; message: string; type?: 'success' | 'error' | 'info' };
const ToastCtx = React.createContext<{ push: (m: string, t?: ToastItem['type']) => void } | null>(null);
export function ToastProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const push = (message: string, type?: ToastItem['type']) => {
    const id = Date.now();
    setItems(prev => [...prev, { id, message, type }]);
    setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), 3000);
  };
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div style={{ position: 'fixed', right: 16, bottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map(i => (
          <div key={i.id} className="card" style={{ borderLeft: `4px solid ${i.type === 'error' ? 'var(--danger)' : i.type === 'success' ? 'var(--success)' : 'var(--accent)'}` }}>
            {i.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast() {
  const ctx = React.useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}


