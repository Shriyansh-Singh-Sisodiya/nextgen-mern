import { useCallback, useEffect, useState } from 'react';
import Pagination from '../components/common/Pagination';
import Loader from '../components/common/Loader';
import { getLoginActivity } from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { formatDate, formatTime } from '../utils/format';

export default function LoginActivity() {
  const [params, setParams] = useState({ status: '', page: 1, limit: 10 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await getLoginActivity(params));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load login activity.'));
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { load(); }, [load]);

  return (
    <section className="adm-card">
      <div className="adm-toolbar">
        <select aria-label="Filter by login status" value={params.status} onChange={(e) => setParams({ ...params, status: e.target.value, page: 1 })}>
          <option value="">All attempts</option>
          <option value="Success">Successful</option>
          <option value="Failed">Failed</option>
        </select>
        <span className="adm-muted">Login records are kept for a limited time and then removed automatically.</span>
      </div>
      {error && <div className="adm-alert adm-alert--error" role="alert">{error} <button className="adm-link-btn" onClick={load}>Try again</button></div>}
      {loading && !result && <Loader label="Loading login activity…" />}
      {result && (
        <div className={loading ? 'adm-dim' : ''}>
          {result.items.length ? (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr><th>Admin email</th><th>Status</th><th>Date</th><th>Time</th></tr></thead>
                <tbody>
                  {result.items.map((l) => (
                    <tr key={l._id}>
                      <td>{l.email}</td>
                      <td><span className={`adm-badge adm-badge--${l.loginStatus.toLowerCase()}`}>{l.loginStatus}</span></td>
                      <td>{formatDate(l.createdAt)}</td>
                      <td>{formatTime(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="adm-empty">No login attempts match this filter.</div>
          )}
          <Pagination pagination={result.pagination} itemLabel="attempts" onPage={(page) => setParams({ ...params, page })} onLimit={(limit) => setParams({ ...params, limit, page: 1 })} />
        </div>
      )}
    </section>
  );
}
