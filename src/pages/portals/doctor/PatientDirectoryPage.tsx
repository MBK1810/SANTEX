import React, { useEffect, useState } from 'react';
import { dbService, type Patient, type PatientReport } from '../../../services/db';
import { accessService } from '../../../services/accessService';
import { UserCircle, Search, FileText, Lock, Clock, Eye, Download } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const PatientDirectoryPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [accessRequests, setAccessRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadPatients();
    loadRequests();
  }, [query]);

  const loadRequests = async () => {
    try {
      const requests = await accessService.getRequestsForDoctor();
      setAccessRequests(requests);
    } catch (error) {
      console.error("Mocking requests due to no DB", error);
    }
  };

  const loadPatients = async () => {
    const data = await dbService.searchPatients(query);
    setPatients(data);
    setLoading(false);
  };

  const handleSelectPatient = async (patient: Patient) => {
    setSelectedPatient(patient);
    // Fetch reports specific to this patient by passing their ID
    const data = await dbService.getPatientReports(patient.id);
    setReports(data);
  };

  const handleRequestAccess = async (reportId: string) => {
    if (!selectedPatient) return;
    try {
      await accessService.requestAccess(reportId, selectedPatient.id);
      alert('Access request submitted. Waiting for patient approval.');
      await loadRequests();
    } catch (error) {
      console.error(error);
      alert('Failed to request access. Make sure the database script is running.');
    }
  };

  const handleDownload = async (filePath: string | undefined) => {
    if (!filePath) {
      alert("This report has no attached file.");
      return;
    }
    try {
      const url = await dbService.getReportFileUrl(filePath);
      window.open(url, '_blank');
    } catch (error) {
      console.error(error);
      alert("Could not retrieve file.");
    }
  };


  if (loading) return <div className="p-8 text-slate-500">Loading directory...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex gap-6 h-[calc(100vh-8rem)]">
      
      {/* Sidebar List */}
      <div className="w-1/3 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search patients..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {patients.map(p => (
            <button
              key={p.id}
              onClick={() => handleSelectPatient(p)}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-3 hover:bg-slate-50 transition-colors mb-1 ${selectedPatient?.id === p.id ? 'bg-primary-50 border border-primary-200' : 'border border-transparent'}`}
            >
              <UserCircle className={`w-10 h-10 ${selectedPatient?.id === p.id ? 'text-primary-600' : 'text-slate-400'}`} />
              <div>
                <div className={`font-semibold ${selectedPatient?.id === p.id ? 'text-primary-900' : 'text-slate-900'}`}>{p.name}</div>
                <div className="text-xs text-slate-500">ID: {p.id} &bull; {p.age} yrs &bull; {p.gender}</div>
              </div>
            </button>
          ))}
          {patients.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">No patients found.</div>
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <div className="flex flex-col h-full animate-in slide-in-from-right-4">
            <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="bg-slate-100 p-3 rounded-full">
                    <UserCircle className="w-10 h-10 text-slate-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{selectedPatient.name}</h2>
                    <p className="text-slate-500">Patient File &bull; Record #{selectedPatient.id.substring(0,8)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 px-4 py-2 rounded-full transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Full Profile</span>
                </button>
              </div>
            </div>
            <div className="p-6 flex-1 overflow-y-auto bg-slate-50/50">
              
              <div className="mb-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Patient Demographics</h3>
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Full Name</p>
                    <p className="font-semibold text-slate-900">{selectedPatient.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Age</p>
                    <p className="font-semibold text-slate-900">{selectedPatient.age} years</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Gender</p>
                    <p className="font-semibold text-slate-900">{selectedPatient.gender}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Registered On</p>
                    <p className="font-semibold text-slate-900">{new Date(selectedPatient.registeredAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Patient ID</p>
                    <p className="font-mono text-sm">{selectedPatient.id}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">Medical Reports</h3>
              </div>

              <div className="space-y-3">
                {reports.map(report => {
                  const isApproved = accessRequests.some(r => r.report_id === report.id && r.status === 'approved');
                  const isPending = accessRequests.some(r => r.report_id === report.id && r.status === 'pending');
                  const showAsSensitive = report.isSensitive && !isApproved;

                  return (
                    <div key={report.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow transition-shadow">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${showAsSensitive ? 'bg-red-50 text-red-500' : 'bg-primary-50 text-primary-600'}`}>
                          {showAsSensitive ? <Lock className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className={`font-semibold ${showAsSensitive ? 'text-red-700' : 'text-slate-900'}`}>
                            {showAsSensitive ? 'Confidential Report' : report.title}
                          </div>
                          <div className="text-xs text-slate-500">{report.date} &bull; {report.type}</div>
                        </div>
                      </div>
                      {showAsSensitive ? (
                        isPending ? (
                          <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-yellow-50 text-yellow-700 border border-yellow-100">
                            <Clock className="w-4 h-4" />
                            <span>Request Pending</span>
                          </span>
                        ) : (
                          <button 
                            onClick={() => handleRequestAccess(report.id)}
                            className="text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors border border-red-100"
                          >
                            Request Access
                          </button>
                        )
                      ) : (
                        <button 
                          onClick={() => handleDownload(report.filePath)}
                          className="text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 px-4 py-2 rounded-lg transition-colors border border-primary-100 inline-flex items-center space-x-1"
                        >
                          <Download className="w-4 h-4" />
                          <span>View Details</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/50">
            <UserCircle className="w-16 h-16 mb-4 opacity-30" />
            <h3 className="text-lg font-medium text-slate-600">No Patient Selected</h3>
            <p>Select a patient from the directory to view their medical file.</p>
          </div>
        )}
      </div>
      <PublicProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profile={selectedPatient ? {
          id: selectedPatient.id,
          name: selectedPatient.name,
          role: 'patient',
          details: {
            age: selectedPatient.age,
            gender: selectedPatient.gender
          }
        } : null} 
      />
    </div>
  );
};
