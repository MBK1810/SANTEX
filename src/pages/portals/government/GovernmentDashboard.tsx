import React, { useEffect, useState } from 'react';
import { dbService } from '../../../services/db';
import { Building2, HeartPulse, Users, FileText, Clock, CheckCircle2, Activity, ShieldCheck } from 'lucide-react';

export const GovernmentDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    dbService.getSystemAnalytics().then(data => setStats(data));
  }, []);

  if (!stats) return <div className="p-8 text-slate-500 flex items-center justify-center min-h-[60vh]">Loading analytics...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">National Healthcare Analytics</h1>
          <p className="text-slate-500 mt-1">Real-time overview of the system-wide network and operations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Hospitals Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Total Hospitals</h3>
            </div>
            <p className="text-5xl font-bold text-slate-900">{stats.totalHospitals.toLocaleString()}</p>
          </div>
          <p className="mt-4 text-sm text-green-600 font-medium flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
            Active across all regions
          </p>
        </div>

        {/* Doctors Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center">
                <HeartPulse className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Registered Doctors</h3>
            </div>
            <p className="text-5xl font-bold text-slate-900">{stats.totalDoctors.toLocaleString()}</p>
          </div>
          <p className="mt-4 text-sm text-green-600 font-medium flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
            Verified medical professionals
          </p>
        </div>

        {/* Patients Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Total Patients</h3>
            </div>
            <p className="text-5xl font-bold text-slate-900">{stats.totalPatients.toLocaleString()}</p>
          </div>
          <p className="mt-4 text-sm text-slate-500 font-medium flex items-center">
            <span className="w-2 h-2 rounded-full bg-slate-300 mr-2"></span>
            Registered in the system
          </p>
        </div>

        {/* Reports Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Medical Reports</h3>
            </div>
            <p className="text-5xl font-bold text-slate-900">{stats.totalReports.toLocaleString()}</p>
          </div>
          <p className="mt-4 text-sm text-slate-500 font-medium flex items-center">
            <span className="w-2 h-2 rounded-full bg-teal-300 mr-2"></span>
            Safely stored in Supabase
          </p>
        </div>

        {/* Pending Requests Card */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl shadow-sm border border-yellow-200 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Clock className="w-24 h-24 text-yellow-600" />
          </div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-white p-3 rounded-xl shadow-sm">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-yellow-900 relative z-10">Pending Requests</h3>
          </div>
          <p className="text-5xl font-bold text-yellow-900 relative z-10">{stats.pendingRequests.toLocaleString()}</p>
          <p className="mt-2 text-sm text-yellow-700 font-medium relative z-10 flex items-center">
            Awaiting action
          </p>
        </div>

        {/* Approved Requests Card */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl shadow-sm border border-green-200 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <CheckCircle2 className="w-24 h-24 text-green-600" />
          </div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-white p-3 rounded-xl shadow-sm">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-green-900 relative z-10">Approved Requests</h3>
          </div>
          <p className="text-5xl font-bold text-green-900 relative z-10">{stats.approvedRequests.toLocaleString()}</p>
          <p className="mt-2 text-sm text-green-700 font-medium relative z-10 flex items-center">
            Successfully processed
          </p>
        </div>

      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Live System Feed
          </h2>
          <span className="flex items-center gap-2 text-sm font-medium text-green-600">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            Monitoring Active
          </span>
        </div>
        <div className="divide-y divide-slate-100 p-2">
          {[
            { id: 1, action: "New hospital node registered", target: "Metro Health Care", time: "Just now", type: "system" },
            { id: 2, action: "Confidential report requested", target: "Dr. Sarah Jenkins", time: "2 minutes ago", type: "security" },
            { id: 3, action: "Bulk patient records synced", target: "Westside Clinic", time: "15 minutes ago", type: "data" },
            { id: 4, action: "Authentication anomaly detected and blocked", target: "IP: 192.168.1.45", time: "1 hour ago", type: "security" },
            { id: 5, action: "Daily system backup completed successfully", target: "SANTEX Core Server", time: "3 hours ago", type: "system" },
          ].map((feed) => (
            <div key={feed.id} className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors rounded-xl">
              <div className={`p-2 rounded-full mt-1 ${
                feed.type === 'security' ? 'bg-red-100 text-red-600' :
                feed.type === 'data' ? 'bg-blue-100 text-blue-600' :
                'bg-slate-100 text-slate-600'
              }`}>
                {feed.type === 'security' ? <ShieldCheck className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">{feed.action}</p>
                <p className="text-xs text-slate-500 font-mono mt-1">{feed.target}</p>
              </div>
              <div className="text-xs text-slate-400 whitespace-nowrap">{feed.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
