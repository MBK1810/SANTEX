import React, { useEffect, useState } from 'react';
import { dbService, type PatientReport } from '../../../services/db';
import { FileText, Search, Lock, Unlock } from 'lucide-react';

export const GovernmentReportsPage: React.FC = () => {
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      const data = await dbService.getAllReports();
      setReports(data);
      setLoading(false);
    };
    fetchReports();
  }, []);

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(query.toLowerCase()) || 
    r.hospital.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div className="p-8 text-slate-500">Loading global reports...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Global Reports Master</h1>
          <p className="text-slate-500 mt-1">Super Admin view of all clinical reports generated across the SANTEX network.</p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 p-3 rounded-full">
          <FileText className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-8 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by report title or originating hospital..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2 outline-none text-slate-700"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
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
