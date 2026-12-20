import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Blocks the dashboard unless a JWT is present in memory; otherwise redirects to /login.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
