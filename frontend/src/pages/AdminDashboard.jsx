import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Inbox, PhoneCall, Sparkles, XCircle } from 'lucide-react';
import StatsCard from '../components/admin/StatsCard';
import EnquiryTable from '../components/admin/EnquiryTable';
import Loader from '../components/common/Loader';
import { getRecent, getStats, getTrends } from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { formatDate } from '../utils/format';

function TrendChart({ trends, total }) {
  if (!total) {
    return <div className="adm-empty">No enquiries were received in the last 7 days. New enquiries will appear here.</div>;
  }
  const max = Math.max(...trends.map((d) => d.count), 1);
  return (
    <div className="adm-chart" role="img" aria-label={`Enquiries per day for the last 7 days: ${trends.map((d) => `${formatDate(d.date)} ${d.count}`).join(', ')}`}>
      {trends.map((d) => (
        <div className="adm-chart__col" key={d.date}>
          <span className="adm-chart__count">{d.count}</span>
          <div className="adm-chart__bar" style={{ height: `${Math.max((d.count / max) * 100, d.count ? 6 : 2)}%` }} />
          <span className="adm-chart__label">{new Date(`${d.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    Promise.all([getStats(), getTrends(), getRecent()])
      .then(([stats, trends, recent]) => { if (active) setData({ stats, trends, recent }); })
      .catch((err) => { if (active) setError(getErrorMessage(err, 'Could not load the dashboard.')); });
    return () => { active = false; };
  }, [attempt]);

  if (error) {
    return (
      <div className="adm-alert adm-alert--error" role="alert">
        {error} <button className="adm-link-btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </div>
    );
  }
  if (!data) return <Loader label="Loading dashboard…" />;

  const { stats, trends, recent } = data;
  return (
    <>
      <div className="adm-stats">
        <StatsCard label="Total enquiries" value={stats.total} icon={Inbox} />
        <StatsCard label="New" value={stats.new} icon={Sparkles} tone="new" />
        <StatsCard label="Contacted" value={stats.contacted} icon={PhoneCall} tone="contacted" />
        <StatsCard label="In progress" value={stats.inProgress} icon={Clock} tone="in-progress" />
        <StatsCard label="Converted" value={stats.converted} icon={CheckCircle2} tone="converted" />
        <StatsCard label="Closed" value={stats.closed} icon={XCircle} tone="closed" />
      </div>

      <section className="adm-card">
        <div className="adm-card__head">
          <h2>Enquiries in the last 7 days</h2>
          <span className="adm-muted">{trends.total} received</span>
        </div>
        <TrendChart trends={trends.trends} total={trends.total} />
      </section>

      <section className="adm-card">
        <div className="adm-card__head">
          <h2>Recent enquiries</h2>
          <Link className="adm-link" to="/admin/enquiries">View all</Link>
        </div>
        {recent.length ? <EnquiryTable items={recent} compact /> : <div className="adm-empty">No enquiries yet. Submissions from the website will show up here.</div>}
      </section>
    </>
  );
}
