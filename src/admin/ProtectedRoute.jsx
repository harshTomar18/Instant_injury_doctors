import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authHook';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center', fontFamily: 'var(--font-sans)' }}>
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <h2>Access Restricted</h2>
        <p>Your role ({user.role}) does not have permission to view this section.</p>
      </div>
    );
  }

  return children;
}
