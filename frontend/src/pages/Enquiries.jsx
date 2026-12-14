import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Search } from 'lucide-react';
import EnquiryTable from '../components/admin/EnquiryTable';
import ConfirmModal from '../components/admin/ConfirmModal';
import Pagination from '../components/common/Pagination';
import Loader from '../components/common/Loader';
import { deleteEnquiry, exportEnquiries, listEnquiries, updateEnquiry } from '../services/enquiryService';
import { getErrorMessage } from '../services/api';
import { PRIORITIES, STATUSES } from '../utils/format';

const DEFAULTS = { search: '', status: '', priority: '', from: '', to: '', sort: 'newest', page: 1, limit: 10 };

function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export default function Enquiries() {
  const [filters, setFilters] = useState(DEFAULTS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [notesFor, setNotesFor] = useState(null);
  const [notesText, setNotesText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);
  const requestId = useRef(0);

  const debouncedSearch = useDebounced(filters.search);
  const query = { ...filters, search: debouncedSearch };
  const queryKey = JSON.stringify(query);

  const load = useCallback(async () => {
    const id = ++requestId.current; // ignore out-of-order responses
    setLoading(true);
    setError('');
    try {
      const data = await listEnquiries(JSON.parse(queryKey));
      if (id === requestId.current) setResult(data);
    } catch (err) {
      if (id === requestId.current) setError(getErrorMessage(err, 'Could not load enquiries.'));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [queryKey]);

  useEffect(() => { load(); }, [load]);

  const change = (patch) => setFilters((f) => ({ ...f, page: 1, ...patch }));
  const reset = () => setFilters(DEFAULTS);

  async function handleStatus(enquiry, status) {
    setBusyId(enquiry._id);
    try {
      const updated = await updateEnquiry(enquiry._id, { status });
      setResult((r) => ({ ...r, items: r.items.map((x) => (x._id === updated._id ? updated : x)) }));
      toast.success(`Status changed to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update the status.'));
    } finally {
      setBusyId(null);
    }
  }

  async function saveNotes() {
    setModalBusy(true);
    try {
      const updated = await updateEnquiry(notesFor._id, { adminNotes: notesText });
      setResult((r) => ({ ...r, items: r.items.map((x) => (x._id === updated._id ? updated : x)) }));
      toast.success('Notes saved');
      setNotesFor(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save the notes.'));
    } finally {
      setModalBusy(false);
    }
  }

  async function confirmDelete() {
    setModalBusy(true);
    try {
      await deleteEnquiry(deleteTarget._id);
      toast.success('Enquiry deleted');
      setDeleteTarget(null);
      if (result.items.length === 1 && filters.page > 1) setFilters((f) => ({ ...f, page: f.page - 1 }));
      else load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the enquiry.'));
    } finally {
      setModalBusy(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const { page, limit, ...rest } = query; // export every matching record, not just this page
      const blob = await exportEnquiries(rest);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nextgen-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not export enquiries.'));
    } finally {
      setExporting(false);
    }
  }

  const hasFilters = ['search', 'status', 'priority', 'from', 'to'].some((k) => filters[k]) || filters.sort !== 'newest';
  const items = result?.items || [];

  return (
    <section className="adm-card">
      <div className="adm-toolbar">
        <div className="adm-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder="Search name, business or priority" aria-label="Search enquiries" value={filters.search} maxLength={100} onChange={(e) => change({ search: e.target.value })} />
        </div>
        <select aria-label="Filter by status" value={filters.status} onChange={(e) => change({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by priority" value={filters.priority} onChange={(e) => change({ priority: e.target.value })}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <label className="adm-inline">From <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => change({ from: e.target.value })} /></label>
        <label className="adm-inline">To <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => change({ to: e.target.value })} /></label>
        <select aria-label="Sort enquiries" value={filters.sort} onChange={(e) => change({ sort: e.target.value })}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Customer name</option>
          <option value="business">Business name</option>
        </select>
        {hasFilters && <button className="adm-btn adm-btn--ghost" onClick={reset}>Clear filters</button>}
        <button className="adm-btn adm-btn--primary adm-push" onClick={handleExport} disabled={exporting || !items.length}>
          <Download size={16} aria-hidden="true" /> {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>

      {error && (
        <div className="adm-alert adm-alert--error" role="alert">
          {error} <button className="adm-link-btn" onClick={load}>Try again</button>
        </div>
      )}
      {loading && !result && <Loader label="Loading enquiries…" />}
      {result && (
        <div className={loading ? 'adm-dim' : ''}>
          {items.length ? (
            <EnquiryTable
              items={items}
              startIndex={(result.pagination.page - 1) * result.pagination.limit}
              busyId={busyId}
              onStatusChange={handleStatus}
              onEditNotes={(e) => { setNotesFor(e); setNotesText(e.adminNotes || ''); }}
              onDelete={setDeleteTarget}
            />
          ) : (
            <div className="adm-empty">{hasFilters ? 'No enquiries match these filters.' : 'No enquiries yet. Submissions from the website will show up here.'}</div>
          )}
          <Pagination pagination={result.pagination} itemLabel="enquiries" onPage={(page) => setFilters((f) => ({ ...f, page }))} onLimit={(limit) => change({ limit })} />
        </div>
      )}

      <ConfirmModal open={!!notesFor} title={`Admin notes${notesFor ? ` - ${notesFor.name}` : ''}`} confirmLabel="Save notes" loading={modalBusy} onConfirm={saveNotes} onCancel={() => setNotesFor(null)}>
        <label htmlFor="adm-notes" className="adm-sr">Admin notes</label>
        <textarea id="adm-notes" className="adm-textarea" rows={6} maxLength={5000} value={notesText} onChange={(e) => setNotesText(e.target.value)} placeholder="Call outcomes, follow-ups, next steps…" />
      </ConfirmModal>
      <ConfirmModal open={!!deleteTarget} danger title="Delete this enquiry?" message={deleteTarget ? `The enquiry from ${deleteTarget.name} (${deleteTarget.business}) will be permanently deleted. This cannot be undone.` : ''} confirmLabel="Delete enquiry" loading={modalBusy} onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </section>
  );
}
