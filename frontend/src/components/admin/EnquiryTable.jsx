import { Link } from 'react-router-dom';
import { Eye, NotebookPen, Trash2 } from 'lucide-react';
import { STATUSES, formatDate, statusClass } from '../../utils/format';

export function StatusBadge({ status }) {
  return <span className={`adm-badge adm-badge--${statusClass(status)}`}>{status}</span>;
}

// All user-submitted values are rendered as plain React text (auto-escaped).
export default function EnquiryTable({ items, startIndex = 0, compact = false, busyId, onStatusChange, onEditNotes, onDelete }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            {!compact && <th>#</th>}
            <th>Customer</th>
            <th>Business</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Submitted</th>
            <th>{compact ? '' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((e, i) => (
            <tr key={e._id}>
              {!compact && <td>{startIndex + i + 1}</td>}
              <td><strong>{e.name}</strong></td>
              <td>{e.business}</td>
              <td>{e.priority}</td>
              <td>
                {compact || !onStatusChange ? (
                  <StatusBadge status={e.status} />
                ) : (
                  <select
                    className={`adm-status-select adm-badge--${statusClass(e.status)}`}
                    value={e.status}
                    disabled={busyId === e._id}
                    onChange={(ev) => onStatusChange(e, ev.target.value)}
                    aria-label={`Status for ${e.name}`}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                )}
              </td>
              <td>{formatDate(e.createdAt)}</td>
              <td>
                <div className="adm-actions">
                  <Link className="adm-btn adm-btn--ghost" to={`/admin/enquiries/${e._id}`}>
                    <Eye size={15} aria-hidden="true" /> View
                  </Link>
                  {!compact && (
                    <>
                      <button className="adm-icon-btn" onClick={() => onEditNotes(e)} aria-label={`Edit notes for ${e.name}`} title="Admin notes">
                        <NotebookPen size={16} />
                      </button>
                      <button className="adm-icon-btn adm-icon-btn--danger" onClick={() => onDelete(e)} aria-label={`Delete enquiry from ${e.name}`} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
