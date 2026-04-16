import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import keycloakConf from '@/api/keycloakConf';
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary';

const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { authenticated, getToken } = useContext(keycloakConf);
  const location = useLocation();

  if (!authenticated) {
    return <Navigate to="/home" replace />;
  }

  const token = getToken();
  const hasRequiredRoles = requiredRoles.every(role => token?.hasRealmRole(role));

  if (!hasRequiredRoles) {
    return <Navigate to="/home" replace />;
  }

  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
};

export default ProtectedRoute;

