import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserCircle, Building2, HeartPulse } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const PortalSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();

  useEffect(() => {
    if (user && role) {
      const roleToPath: Record<string, string> = {
        government_admin: '/government/dashboard',
        hospital_admin: '/hospital/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
      };
      navigate(roleToPath[role] || '/login');
    }
  }, [user, role, navigate]);

  const handlePortalSelection = (role: string) => {
    sessionStorage.setItem('selectedPortal', role);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-3xl">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Select Your Portal
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600 mb-8">
          Choose the access point corresponding to your SANTEX authorized role.
        </p>

        {/* Primary Portals */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => handlePortalSelection('patient')}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all text-left group"
          >
            <div className="bg-primary-50 p-3 rounded-xl w-fit mb-4 group-hover:bg-primary-100 transition-colors">
              <UserCircle className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Patient Portal</h3>
            <p className="text-sm text-slate-500">Access and manage your personal medical records safely.</p>
          </button>

          <button
            onClick={() => handlePortalSelection('doctor')}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all text-left group"
          >
            <div className="bg-teal-50 p-3 rounded-xl w-fit mb-4 group-hover:bg-teal-100 transition-colors">
              <HeartPulse className="w-8 h-8 text-teal-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Doctor Portal</h3>
            <p className="text-sm text-slate-500">Secure access to clinical data and diagnostic tools.</p>
          </button>

          <button
            onClick={() => handlePortalSelection('hospital_admin')}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-600 hover:shadow-md transition-all text-left group"
          >
            <div className="bg-slate-50 p-3 rounded-xl w-fit mb-4 group-hover:bg-slate-100 transition-colors">
              <Building2 className="w-8 h-8 text-primary-800" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Hospital Admin</h3>
            <p className="text-sm text-slate-500">Manage facility staff and operational requests.</p>
          </button>
        </div>

        {/* Super Admin Divider */}
        <div className="relative my-10">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-slate-300"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-3 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              System Administration
            </span>
          </div>
        </div>

        {/* Super Admin Portal */}
        <div className="max-w-md mx-auto">
          <button
            onClick={() => handlePortalSelection('government_admin')}
            className="w-full bg-primary-900 p-6 rounded-2xl shadow-md border border-primary-800 hover:bg-primary-800 transition-all text-left flex items-start gap-4 group"
          >
            <div className="bg-primary-800 p-3 rounded-xl border border-primary-700">
              <ShieldCheck className="w-8 h-8 text-primary-200 group-hover:text-white transition-colors" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Government Portal</h3>
              <p className="text-sm text-slate-400">Master Super Admin controller for the SANTEX network.</p>
            </div>
          </button>
        </div>

      </div>
    </div>
  );
};
