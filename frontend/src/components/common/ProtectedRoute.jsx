import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

// UX guard only: every API call is authorised again by the backend.
export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader fullPage label="Checking your session…" />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return children;
}
