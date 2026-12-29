import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './AuthContext';

// Used in App.tsx around groups of pages. <Outlet /> is where the page itself appears.
// They only decide what to show: the data is protected by requireAuth in the backend.

// Pages that need a user. Logged-out visitors go to /login, then come back here.
export function LoggedInOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null; // wait, or a refresh would flash the login page
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// Login and register. As soon as `user` is set, this sends them on, so the forms do not
// need to redirect after a successful login.
export function LoggedOutOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
}
