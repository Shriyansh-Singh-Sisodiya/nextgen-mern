import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { changePassword, updateProfile } from '../services/authService';
import { getErrorMessage, setCsrfToken } from '../services/api';

const POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,72}$/;

export default function AccountSettings() {
  const { admin, setAdmin } = useAuth();
  const [name, setName] = useState(admin?.name || '');
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  async function saveName(e) {
    e.preventDefault();
    if (!name.trim()) return toast.error('Enter a display name');
    setSavingName(true);
    try {
      const data = await updateProfile(name.trim());
      setAdmin(data.admin);
      toast.success('Display name updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update your name.'));
    } finally {
      setSavingName(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPwError('');
    if (!pw.currentPassword) return setPwError('Enter your current password.');
    if (!POLICY.test(pw.newPassword)) return setPwError('New password must be 10-72 characters with an uppercase letter, a lowercase letter and a number.');
    if (pw.newPassword !== pw.confirmPassword) return setPwError('New password and confirmation do not match.');
    setSavingPw(true);
    try {
      const data = await changePassword(pw);
      setCsrfToken(data.csrfToken); // this browser stays signed in; all other sessions are ended
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed. Other devices have been signed out.');
    } catch (err) {
      setPwError(getErrorMessage(err, 'Could not change your password.'));
    } finally {
      setSavingPw(false);
    }
  }

  const setField = (f) => (e) => setPw({ ...pw, [f]: e.target.value });

  return (
    <div className="adm-two-col">
      <section className="adm-card">
        <h2>Profile</h2>
        <form onSubmit={saveName} className="adm-form">
          <label htmlFor="set-name">Display name</label>
          <input id="set-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="set-email">Email address</label>
          <input id="set-email" value={admin?.email || ''} readOnly disabled />
          <p className="adm-muted">The sign-in email can only be changed by a developer.</p>
          <button className="adm-btn adm-btn--primary" disabled={savingName || name.trim() === admin?.name}>
            {savingName && <Loader2 className="adm-spin" size={16} aria-hidden="true" />} Save name
          </button>
        </form>
      </section>
      <section className="adm-card">
        <h2>Change password</h2>
        <form onSubmit={savePassword} className="adm-form" noValidate>
          <label htmlFor="pw-current">Current password</label>
          <input id="pw-current" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={setField('currentPassword')} />
          <label htmlFor="pw-new">New password</label>
          <input id="pw-new" type="password" autoComplete="new-password" value={pw.newPassword} onChange={setField('newPassword')} />
          <label htmlFor="pw-confirm">Confirm new password</label>
          <input id="pw-confirm" type="password" autoComplete="new-password" value={pw.confirmPassword} onChange={setField('confirmPassword')} />
          <p className="adm-muted">At least 10 characters, with uppercase, lowercase and a number.</p>
          {pwError && <div className="adm-alert adm-alert--error" role="alert">{pwError}</div>}
          <button className="adm-btn adm-btn--primary" disabled={savingPw}>
            {savingPw && <Loader2 className="adm-spin" size={16} aria-hidden="true" />} Change password
          </button>
        </form>
      </section>
    </div>
  );
}
