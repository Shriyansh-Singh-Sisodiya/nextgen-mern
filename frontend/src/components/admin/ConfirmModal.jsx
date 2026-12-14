import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

// Accessible dialog used for confirmations and small forms (pass children for custom content).
export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, loading = false, onConfirm, onCancel, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && !loading) onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;
  return (
    <div className="adm adm-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !loading) onCancel(); }}>
      <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="adm-modal-title">
        <h2 id="adm-modal-title">{title}</h2>
        {message && <p className="adm-muted">{message}</p>}
        {children}
        <div className="adm-modal__actions">
          <button className="adm-btn adm-btn--ghost" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`adm-btn ${danger ? 'adm-btn--danger' : 'adm-btn--primary'}`} onClick={onConfirm} disabled={loading} autoFocus>
            {loading && <Loader2 className="adm-spin" size={16} aria-hidden="true" />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
