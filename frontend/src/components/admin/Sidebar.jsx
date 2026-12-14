import { NavLink } from 'react-router-dom';
import { ExternalLink, History, Inbox, LayoutDashboard, LogOut, PanelLeftClose, PanelLeftOpen, Settings, X } from 'lucide-react';

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/enquiries', label: 'All Enquiries', icon: Inbox },
  { to: '/admin/login-activity', label: 'Login Activity', icon: History },
  { to: '/admin/settings', label: 'Account Settings', icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile, onLogout }) {
  return (
    <aside className={`adm-sidebar${mobileOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
      <div className="adm-sidebar__top">
        <span className="adm-logo">
          Next<span>Gen</span>
          <small className="adm-label">ADMIN</small>
        </span>
        <button className="adm-icon-btn adm-hide-mobile" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <button className="adm-icon-btn adm-show-mobile" onClick={onCloseMobile} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <nav className="adm-sidebar__nav">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onCloseMobile} className={({ isActive }) => `adm-nav${isActive ? ' is-active' : ''}`} title={label}>
            <Icon size={18} aria-hidden="true" />
            <span className="adm-label">{label}</span>
          </NavLink>
        ))}
        <a className="adm-nav" href="/" target="_blank" rel="noopener noreferrer" title="View Website">
          <ExternalLink size={18} aria-hidden="true" />
          <span className="adm-label">View Website</span>
        </a>
      </nav>
      <button className="adm-nav adm-nav--logout" onClick={onLogout} title="Logout">
        <LogOut size={18} aria-hidden="true" />
        <span className="adm-label">Logout</span>
      </button>
    </aside>
  );
}
