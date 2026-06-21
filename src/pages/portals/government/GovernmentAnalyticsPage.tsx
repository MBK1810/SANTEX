import React, { useEffect, useState } from 'react';
import { dbService, type PatientReport } from '../../../services/db';
import { Activity, Building2, HeartPulse, Users, FileText, ClipboardList, Lock, Unlock, Search } from 'lucide-react';

export const GovernmentAnalyticsPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const [analyticsData, reportsData] = await Promise.all([
        dbService.getSystemAnalytics(),
        dbService.getAllReports()
      ]);
      setMetrics(analyticsData);
      setReports(reportsData);
      setLoading(false);
    };
    fetchAnalytics();
  }, []);

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(query.toLowerCase()) || 
    r.hospital.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div className="p-8 text-slate-500">Loading system metrics...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Analytics & Oversight</h1>
          <p className="text-slate-500 mt-1">Real-time macro view of the entire SANTEX healthcare network.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <Activity className="w-6 h-6" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hospitals</h3>
            <Building2 className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-4xl font-black text-slate-900">{metrics?.totalHospitals || 0}</p>
          <p className="text-xs text-indigo-600 mt-2 font-medium bg-indigo-50 inline-block px-2 py-1 rounded-md">Total facilities</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Doctors</h3>
            <HeartPulse className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-4xl font-black text-slate-900">{metrics?.totalDoctors || 0}</p>
          <p className="text-xs text-blue-600 mt-2 font-medium bg-blue-50 inline-block px-2 py-1 rounded-md">Registered staff</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Patients</h3>
            <Users className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-4xl font-black text-slate-900">{metrics?.totalPatients || 0}</p>
          <p className="text-xs text-emerald-600 mt-2 font-medium bg-emerald-50 inline-block px-2 py-1 rounded-md">Citizens onboarded</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Reports</h3>
            <FileText className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-4xl font-black text-slate-900">{metrics?.totalReports || 0}</p>
          <p className="text-xs text-amber-600 mt-2 font-medium bg-amber-50 inline-block px-2 py-1 rounded-md">Documents indexed</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[300px] text-center">
           <ClipboardList className="w-16 h-16 text-slate-200 mb-4" />
           <h3 className="text-lg font-bold text-slate-800">Regional Distribution</h3>
           <p className="text-slate-500 text-sm mt-2 max-w-sm">
             Location-based analytics are currently aggregating data and will appear here shortly.
           </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[300px] text-center">
           <Activity className="w-16 h-16 text-slate-200 mb-4" />
           <h3 className="text-lg font-bold text-slate-800">System Activity Heatmap</h3>
           <p className="text-slate-500 text-sm mt-2 max-w-sm">
             Traffic metrics and API utilization are running optimally.
           </p>
        </div>
      </div>

      <div className="mb-6 border-t border-slate-200 pt-8">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Global Reports Ledger</h2>
        <p className="text-slate-500 mt-1">Oversight view of all indexed documents in the SANTEX network.</p>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-6 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by report title or originating hospital..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2 outline-none text-slate-700"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-12">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full whitespace-nowrap text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
              <th className="p-4 pl-6">Report Context</th>
              <th className="p-4">Originating Node</th>
              <th className="p-4">Timestamp</th>
              <th className="p-4 text-right pr-6">Security Flag</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 pl-6">
                  <div className="font-medium text-slate-900">{report.title}</div>
                  <div className="text-xs text-slate-500">{report.type} &bull; ID: {report.id}</div>
                </td>
                <td className="p-4 text-slate-600 font-medium">{report.hospital}</td>
                <td className="p-4 text-slate-600">{report.date}</td>
                <td className="p-4 text-right pr-6">
                  {report.isSensitive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                      <Lock className="w-3 h-3" /> Confidential
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                      <Unlock className="w-3 h-3" /> Standard
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {filteredReports.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500">
                  No reports found matching query.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

    </div>
  );
};
