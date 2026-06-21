import React, { useEffect, useState } from 'react';
import { accessService, type AccessRequestData } from '../../../services/accessService';
import { dbService } from '../../../services/db';
import { Bell, CheckCircle2, XCircle, ShieldCheck, ShieldAlert, UserCircle, Building2, Phone, Mail, Stethoscope, ArrowLeft } from 'lucide-react';

export const PatientRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<AccessRequestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequestData | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<any>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await accessService.getRequestsForPatient();
      setRequests(data);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await accessService.updateRequestStatus(id, status);
      await loadRequests();
      setSelectedRequest(null);
    } catch (e) {
      console.error(e);
      alert('Failed to update request.');
    }
  };

  const handleViewProfile = async (req: AccessRequestData) => {
    setSelectedRequest(req);
    const profile = await dbService.getDoctorProfile(req.doctor_id || '');
    setDoctorProfile(profile);
  };

  if (loading) return <div className="p-8 text-slate-500">Loading notifications...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Access Requests</h1>
          <p className="text-slate-500 mt-1">Review pending authorizations for your sensitive documents.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <Bell className="w-6 h-6" />
        </div>
      </div>

      {selectedRequest ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 animate-in slide-in-from-right-4">
          <button 
            onClick={() => setSelectedRequest(null)}
            className="flex items-center space-x-2 text-slate-500 hover:text-slate-700 font-medium mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Requests</span>
          </button>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 bg-slate-50 p-6 rounded-xl border border-slate-100">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200">
                <div className="bg-blue-100 p-4 rounded-full text-blue-600">
                  <UserCircle className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{doctorProfile?.name || 'Loading...'}</h3>
                  <div className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Doctor ID: {doctorProfile?.id}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-700">
                  <Stethoscope className="w-5 h-5 text-slate-400" />
                  <span className="font-medium">{doctorProfile?.specialization}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Building2 className="w-5 h-5 text-slate-400" />
                  <span>{doctorProfile?.hospital}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <span>{doctorProfile?.contact}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <span>{doctorProfile?.email}</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/3 flex flex-col justify-center">
              <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl mb-6">
                <h4 className="font-bold text-orange-900 mb-2 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-orange-600" />
                  Access Request
                </h4>
                <p className="text-sm text-orange-800">
                  This doctor is requesting access to your confidential report: <br/>
                  <span className="font-semibold">{selectedRequest.reports?.title}</span>
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => handleUpdateStatus(selectedRequest.id, 'approved')}
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-green-600 text-white hover:bg-green-700 rounded-xl font-semibold transition-colors shadow-sm"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Approve Request
                </button>
                <button 
                  onClick={() => handleUpdateStatus(selectedRequest.id, 'rejected')}
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-white border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-xl font-semibold transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                  Deny Request
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                  <th className="p-4 pl-6">Report Requested</th>
                  <th className="p-4">Requested By</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Action Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 pl-6 font-medium text-slate-900">
                      <div className="font-semibold text-slate-800">{req.reports?.title || 'Unknown Report'}</div>
                      <div className="text-xs text-slate-500">{req.reports?.type}</div>
                    </td>
                    <td className="p-4 text-slate-600">
                      Doctor ID: {req.doctor_id?.substring(0,8)}...
                    </td>
                    <td className="p-4 text-slate-600">{new Date(req.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      {req.status === 'pending' && (
                        <button 
                          onClick={() => handleViewProfile(req)}
                          className="flex items-center space-x-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors border border-blue-200"
                        >
                          <UserCircle className="w-4 h-4" />
                          <span>View Doctor Profile</span>
                        </button>
                      )}
                      {req.status === 'approved' && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Access Granted</span>
                        </span>
                      )}
                      {req.status === 'rejected' && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <XCircle className="w-3 h-3" />
                          <span>Access Denied</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      You have no pending access requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
