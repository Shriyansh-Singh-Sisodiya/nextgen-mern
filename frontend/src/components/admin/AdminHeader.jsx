import { LogOut, Menu, UserCircle } from 'lucide-react';

export default function AdminHeader({ title, adminName, onMenu, onLogout }) {
  return (
    <header className="adm-topbar">
      <button className="adm-icon-btn adm-show-mobile" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <h1 className="adm-topbar__title">{title}</h1>
      <div className="adm-topbar__user">
        <UserCircle size={26} aria-hidden="true" />
        <span className="adm-hide-mobile">{adminName}</span>
        <button className="adm-btn adm-btn--ghost" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" /> <span className="adm-hide-mobile">Logout</span>
        </button>
      </div>
    </header>
  );
}
