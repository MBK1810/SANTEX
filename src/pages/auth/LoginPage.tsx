import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth';
import { useAuth } from '../../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const selectedPortal = sessionStorage.getItem('selectedPortal');

  useEffect(() => {
    if (!selectedPortal && !user) {
      navigate('/');
    }
  }, [selectedPortal, user, navigate]);

  useEffect(() => {
    const handleAuthRouting = async () => {
      if (user) {
        if (!role) {
          if (selectedPortal) {
            setLoading(true);
            try {
              await authService.updateUserRole(selectedPortal);
              // Wait for AuthContext to detect role change and re-render
            } catch (err: any) {
              setError('Failed to assign role.');
              setLoading(false);
            }
          }
        } else {
          // Role Validation
          if (selectedPortal && role !== selectedPortal) {
            setError(`Access Denied: You are registered as a ${role.replace('_', ' ')}.`);
            await authService.signOut();
            sessionStorage.removeItem('selectedPortal');
            setLoading(false);
            return;
          }
          
          const roleToPath: Record<string, string> = {
            government_admin: '/government/dashboard',
            hospital_admin: '/hospital/dashboard',
            doctor: '/doctor/dashboard',
            patient: '/patient/dashboard',
          };
          navigate(roleToPath[role] || '/');
        }
      }
    };

    handleAuthRouting();
  }, [user, role, selectedPortal, navigate]);

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const { error: signInError } = await authService.signInWithGoogle();
      if (signInError) throw signInError;
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Sign In
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Authenticate to access your selected portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
          
          <button 
            onClick={handleGoogleLogin}
            disabled={loading} 
            className="w-full flex items-center justify-center py-3 px-4 border border-slate-300 rounded-xl shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              <path fill="none" d="M1 1h22v22H1z" />
            </svg>
            {loading ? 'Connecting...' : 'Continue with Google'}
          </button>
        </div>
      </div>
    </div>
  );
};
