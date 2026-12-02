import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { IS_LOCAL_NO_AUTH } from '../../lib/localAuth';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (IS_LOCAL_NO_AUTH) {
    return <>{children}</>;
  }

  if (isLoading) {
    return <div className="min-h-screen bg-bg" />; // Loader simple
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (IS_LOCAL_NO_AUTH) {
    return <>{children}</>;
  }

  if (isLoading) {
    return <div className="min-h-screen bg-bg" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
};
