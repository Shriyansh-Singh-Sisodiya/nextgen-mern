import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { useAuth } from '../context/AuthContext';

const TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/enquiries': 'All Enquiries',
  '/admin/login-activity': 'Login Activity',
  '/admin/settings': 'Account Settings',
};

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const title = TITLES[pathname] || (pathname.startsWith('/admin/enquiries/') ? 'Enquiry Details' : 'Admin');
  const handleLogout = async () => { await logout(); navigate('/admin/login', { replace: true }); };

  return (
    <div className={`adm adm-shell${collapsed ? ' is-collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
      {mobileOpen && <div className="adm-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <div className="adm-main">
        <AdminHeader title={title} adminName={admin?.name} onMenu={() => setMobileOpen(true)} onLogout={handleLogout} />
        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
