import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, role, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!role) {
    return <Navigate to="/onboarding" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Redirect to their respective dashboard if they try to access an unauthorized route
    const roleToPath: Record<string, string> = {
      government_admin: '/government/dashboard',
      hospital_admin: '/hospital/dashboard',
      doctor: '/doctor/dashboard',
      patient: '/patient/dashboard',
    };
    
    return <Navigate to={roleToPath[role] || '/login'} replace />;
  }

  return <Outlet />;
};
