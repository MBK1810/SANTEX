import React, { useEffect, useState } from 'react';
import { accessService, type AccessRequestData } from '../../../services/accessService';
import { Clock, CheckCircle2, XCircle, ClipboardList } from 'lucide-react';

export const DoctorHistoryPage: React.FC = () => {
  const [requests, setRequests] = useState<AccessRequestData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    accessService.getRequestsForDoctor()
      .then(data => setRequests(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500">Loading requests...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Access History</h1>
          <p className="text-slate-500 mt-1">Review the status of your patient document access authorizations.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <ClipboardList className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Report Title</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date Requested</th>
                <th className="p-4 pr-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-slate-900">
                    {req.reports?.title || 'Unknown Report'}
                  </td>
                  <td className="p-4 text-slate-600">
                    {req.reports?.type || 'Unknown Type'}
                  </td>
                  <td className="p-4 text-slate-600">
                    {new Date(req.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 pr-6">
                    {req.status === 'pending' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3" />
                        <span>Pending Patient Approval</span>
                      </span>
                    )}
                    {req.status === 'approved' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approved</span>
                      </span>
                    )}
                    {req.status === 'rejected' && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <XCircle className="w-3 h-3" />
                        <span>Declined</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    You have no active access requests.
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
