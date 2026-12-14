import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="adm adm-notfound">
      <div>
        <div className="adm-logo adm-logo--dark">Next<span>Gen</span></div>
        <h1>Page not found</h1>
        <p className="adm-muted">The page you are looking for does not exist or has moved.</p>
        <Link className="adm-btn adm-btn--primary" to="/">Back to website</Link>
      </div>
    </div>
  );
}
