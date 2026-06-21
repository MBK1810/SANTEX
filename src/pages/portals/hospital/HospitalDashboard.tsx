import React from 'react';
import { HeartPulse, Users, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { dbService } from '../../../services/db';

export const HospitalDashboard: React.FC = () => {
  const { user } = useAuth();
  const hospitalName = user?.user_metadata?.hospital_name;
  const hospitalId = user?.user_metadata?.hospital_id;
  const [metrics, setMetrics] = React.useState<any>(null);
  const [hospitalCode, setHospitalCode] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user && !hospitalId) {
      window.location.href = '/hospital/registration';
    } else if (hospitalId) {
      dbService.getHospitalAnalyticsById(hospitalId).then(setMetrics);
      dbService.getHospitalById(hospitalId).then(h => {
        if (h) setHospitalCode(h.hospital_code);
      });
    }
  }, [user, hospitalId]);

  if (!hospitalId) return <div className="p-8 text-slate-500">Redirecting to registration...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Welcome, {hospitalName}
          </h1>
          <p className="text-slate-500 mt-1">Manage your facility, staff roster, and patient records.</p>
        </div>
        {hospitalCode && (
          <div className="bg-primary-50 text-primary-700 px-4 py-2 rounded-lg border border-primary-100 flex items-center gap-2 font-mono shadow-sm">
            <span className="text-sm font-semibold uppercase tracking-wider text-primary-600">Hospital ID:</span>
            <span className="font-bold text-lg">{hospitalCode}</span>
          </div>
        )}
      </div>

      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <span className="text-sm font-medium text-slate-500">Active Doctors</span>
            <span className="text-3xl font-bold text-slate-900 mt-1">{metrics.doctorsOnDuty}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <span className="text-sm font-medium text-slate-500">Registered Doctors</span>
            <span className="text-3xl font-bold text-slate-900 mt-1">{metrics.totalDoctors}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <span className="text-sm font-medium text-slate-500">Facility Capacity</span>
            <span className="text-3xl font-bold text-slate-900 mt-1">100%</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <span className="text-sm font-medium text-slate-500">System Status</span>
            <span className="text-xl font-bold text-emerald-600 mt-2 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
              Online
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Doctors Directory */}
        <Link to="/hospital/doctors" className="block outline-none focus:ring-4 focus:ring-primary-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <HeartPulse className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Medical Staff</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Manage your registered doctors and their system access.
              </p>
            </div>
          </div>
        </Link>

        {/* Patients List */}
        <Link to="/hospital/patients" className="block outline-none focus:ring-4 focus:ring-teal-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Facility Patients</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Review patients registered at your facility and their records.
              </p>
            </div>
          </div>
        </Link>

        {/* Facility Profile */}
        <Link to="/hospital/profile" className="block outline-none focus:ring-4 focus:ring-slate-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-slate-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-slate-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <Settings className="w-6 h-6 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Facility Profile</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Update hospital credentials and administrative contact details.
              </p>
            </div>
          </div>
        </Link>

      </div>
    </div>
  );
};
