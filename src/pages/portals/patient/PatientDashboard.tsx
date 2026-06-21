import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ClipboardList } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Welcome, {user?.user_metadata?.full_name || 'Patient'}
        </h1>
        <p className="text-slate-500 mt-1">Here is a summary of your health records.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Doctor Directory */}
        <Link to="/patient/doctors" className="block outline-none focus:ring-4 focus:ring-primary-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Doctor Directory</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Find and view profiles of doctors registered across hospitals.
              </p>
            </div>
          </div>
        </Link>

        {/* Issued Documents */}
        <Link to="/patient/reports" className="block outline-none focus:ring-4 focus:ring-teal-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Issued Documents</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Access your digital medical records and verified lab results.
              </p>
            </div>
          </div>
        </Link>

        {/* Requests & Approvals */}
        <Link to="/patient/requests" className="block outline-none focus:ring-4 focus:ring-rose-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-rose-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-rose-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Access Requests</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Review and approve doctor access to your sensitive records.
              </p>
            </div>
          </div>
        </Link>

      </div>
    </div>
  );
};
