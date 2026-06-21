import React, { useEffect, useState } from 'react';
import { dbService } from '../../../services/db';
import { ClipboardList, Search, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';

export const GovernmentRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      const data = await dbService.getAllRequests();
      setRequests(data);
      setLoading(false);
    };
    fetchRequests();
  }, []);

  const filteredRequests = requests.filter(r => 
    (r.type || r.description || r.status).toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div className="p-8 text-slate-500">Loading global requests...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Global Requests Queue</h1>
          <p className="text-slate-500 mt-1">Super Admin view of all requests (Hospital, Patient, Doctor) across the network.</p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 p-3 rounded-full">
          <ClipboardList className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-8 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by type, description, or status..."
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
              <th className="p-4 pl-6">Request Trace</th>
              <th className="p-4">Context</th>
              <th className="p-4">Timestamp</th>
              <th className="p-4 text-right pr-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRequests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 pl-6">
                  <div className="font-semibold text-slate-900">{req.type || 'Data Access'}</div>
                  <div className="text-xs text-slate-500 font-mono mt-1">REF: {req.id}</div>
                </td>
                <td className="p-4 text-slate-600 max-w-md truncate">
                  {req.description || `Doctor ${req.doctorId} requesting report ${req.reportId}`}
                </td>
                <td className="p-4 text-slate-600">{req.date}</td>
                <td className="p-4 text-right pr-6">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border uppercase tracking-wider
                    ${req.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                      req.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 
                      'bg-amber-50 text-amber-700 border-amber-200'}`}
                  >
                    {req.status === 'approved' && <ShieldCheck className="w-3 h-3" />}
                    {req.status === 'pending' && <Activity className="w-3 h-3" />}
                    {req.status === 'rejected' && <AlertTriangle className="w-3 h-3" />}
                    {req.status}
                  </span>
                </td>
              </tr>
            ))}
            {filteredRequests.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500">
                  No requests found matching query.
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
