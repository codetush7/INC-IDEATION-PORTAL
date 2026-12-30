import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/** Redirects to sign-in. The server enforces permissions; this only guides the user. */
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p className="muted">Loading…</p>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (role && !user.roles.includes(role) && !user.roles.includes('ADMIN')) return <div className="card">You need the {role.toLowerCase()} role to open this page.</div>
  return <Outlet />
}
