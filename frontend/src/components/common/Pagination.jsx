import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPage, onLimit, itemLabel = 'records' }) {
  const { page, limit, total, totalPages } = pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <div className="adm-pagination">
      <span>
        {total === 0 ? `No ${itemLabel}` : `Showing ${from}-${to} of ${total} ${itemLabel}`}
      </span>
      <div className="adm-pagination__controls">
        <label>
          Per page{' '}
          <select value={limit} onChange={(e) => onLimit(Number(e.target.value))}>
            {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button className="adm-btn adm-btn--ghost" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <span>Page {page} of {totalPages}</span>
        <button className="adm-btn adm-btn--ghost" onClick={() => onPage(page + 1)} disabled={page >= totalPages} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
