import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { SolvexLoader } from '../brand/SolvexBrandExtras';

/**
 * Blocks all unauthenticated visitors from accessing the Dashboard or any internal route.
 */
export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <SolvexLoader fullScreen label="Verifying session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

/**
 * Redirects already-authenticated users away from Login / Register back to Dashboard.
 */
export const PublicOnlyRoute: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <SolvexLoader fullScreen label="Loading SOLVEX..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
