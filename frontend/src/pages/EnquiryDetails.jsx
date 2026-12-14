import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2, Save, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/admin/ConfirmModal';
import Loader from '../components/common/Loader';
import { deleteEnquiry, getEnquiry, updateEnquiry } from '../services/enquiryService';
import { getErrorMessage } from '../services/api';
import { STATUSES, formatDateTime } from '../utils/format';

export default function EnquiryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enquiry, setEnquiry] = useState(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setEnquiry(null);
    setError('');
    getEnquiry(id)
      .then((e) => { if (active) { setEnquiry(e); setNotes(e.adminNotes || ''); } })
      .catch((err) => { if (active) setError(err.response?.status === 404 || err.response?.status === 400 ? 'This enquiry could not be found. It may have been deleted.' : getErrorMessage(err, 'Could not load the enquiry.')); });
    return () => { active = false; };
  }, [id]);

  async function patch(change, okMessage) {
    setSaving(true);
    try {
      const updated = await updateEnquiry(id, change);
      setEnquiry(updated);
      setNotes(updated.adminNotes || '');
      toast.success(okMessage);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save your changes.'));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await deleteEnquiry(id);
      toast.success('Enquiry deleted');
      navigate('/admin/enquiries', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the enquiry.'));
      setDeleting(false);
    }
  }

  const back = <Link className="adm-back" to="/admin/enquiries"><ArrowLeft size={15} aria-hidden="true" /> Back to enquiries</Link>;
  if (error) return <>{back}<div className="adm-alert adm-alert--error" role="alert">{error}</div></>;
  if (!enquiry) return <Loader label="Loading enquiry…" />;

  return (
    <>
      {back}
      <section className="adm-card">
        <div className="adm-card__head">
          <h2>{enquiry.name}</h2>
          <button className="adm-btn adm-btn--danger-ghost" onClick={() => setConfirmDelete(true)}><Trash2 size={16} aria-hidden="true" /> Delete</button>
        </div>
        <dl className="adm-details">
          <div><dt>Business</dt><dd>{enquiry.business}</dd></div>
          <div><dt>Priority</dt><dd>{enquiry.priority}</dd></div>
          <div><dt>Submitted</dt><dd>{formatDateTime(enquiry.createdAt)}</dd></div>
          <div><dt>Last updated</dt><dd>{formatDateTime(enquiry.updatedAt)}</dd></div>
          <div><dt>Source</dt><dd>{enquiry.source}</dd></div>
          <div>
            <dt><label htmlFor="adm-status">Status</label></dt>
            <dd>
              <select id="adm-status" value={enquiry.status} disabled={saving} onChange={(e) => patch({ status: e.target.value }, `Status changed to ${e.target.value}`)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </dd>
          </div>
        </dl>
        <h3 className="adm-h3">Challenge</h3>
        <p className="adm-prewrap">{enquiry.challenge || <span className="adm-muted">No challenge description was provided.</span>}</p>
        <h3 className="adm-h3"><label htmlFor="adm-notes-page">Admin notes</label></h3>
        <textarea id="adm-notes-page" className="adm-textarea" rows={6} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call outcomes, follow-ups, next steps…" />
        <div className="adm-form-actions">
          <button className="adm-btn adm-btn--primary" disabled={saving || notes === (enquiry.adminNotes || '')} onClick={() => patch({ adminNotes: notes }, 'Notes saved')}>
            {saving ? <Loader2 className="adm-spin" size={16} aria-hidden="true" /> : <Save size={16} aria-hidden="true" />} Save notes
          </button>
        </div>
      </section>
      <ConfirmModal open={confirmDelete} danger title="Delete this enquiry?" message={`The enquiry from ${enquiry.name} will be permanently deleted. This cannot be undone.`} confirmLabel="Delete enquiry" loading={deleting} onConfirm={remove} onCancel={() => setConfirmDelete(false)} />
    </>
  );
}
