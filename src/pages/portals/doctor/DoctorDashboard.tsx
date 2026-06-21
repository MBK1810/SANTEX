import React from 'react';
import { Users, FileClock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { dbService } from '../../../services/db';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkProfile = async () => {
      if (user) {
        const profile = await dbService.getDoctorProfile(user.id);
        if (!profile || !profile.specialization) {
          window.location.href = '/doctor/registration';
        } else {
          setLoading(false);
        }
      }
    };
    checkProfile();
  }, [user]);

  if (loading) return <div className="p-8 text-slate-500">Loading dashboard...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Welcome, {user?.user_metadata?.full_name || 'Doctor'}
        </h1>
        <p className="text-slate-500 mt-1">Manage your patients and review clinical histories.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Patient Directory */}
        <Link to="/doctor/patients" className="block outline-none focus:ring-4 focus:ring-primary-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Patient Directory</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Search for patients and request access to sensitive files.
              </p>
            </div>
          </div>
        </Link>

        {/* History Log */}
        <Link to="/doctor/history" className="block outline-none focus:ring-4 focus:ring-teal-500/20 rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all h-full flex flex-col justify-between">
            <div>
              <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <FileClock className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Access History</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Review your historical access requests and patient authorizations.
              </p>
            </div>
          </div>
        </Link>

      </div>
    </div>
  );
};
