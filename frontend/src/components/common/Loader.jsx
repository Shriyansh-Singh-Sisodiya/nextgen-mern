import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…', fullPage = false }) {
  return (
    <div className={`adm adm-loader${fullPage ? ' adm-loader--full' : ''}`} role="status" aria-live="polite">
      <Loader2 className="adm-spin" size={22} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
