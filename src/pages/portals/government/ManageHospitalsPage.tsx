import React, { useEffect, useState } from 'react';
import { dbService, type Hospital } from '../../../services/db';
import { Building2, CheckCircle2, Clock, Eye } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const ManageHospitalsPage: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewProfile = (hosp: Hospital) => {
    setSelectedProfile({
      id: hosp.id,
      name: hosp.name,
      role: 'hospital',
      details: {
        location: hosp.location,
        contact_number: hosp.contact
      }
    });
    setIsModalOpen(true);
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    const data = await dbService.getHospitals();
    setHospitals(data);
    setLoading(false);
  };

  const handleApprove = async (id: string) => {
    await dbService.approveHospital(id);
    await loadHospitals();
  };

  if (loading) return <div className="p-8 text-slate-500">Loading hospitals...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Manage Hospitals</h1>
          <p className="text-slate-500 mt-1">Review and approve hospital registrations across the network.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <Building2 className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Hospital Name</th>
                <th className="p-4">Admin Code</th>
                <th className="p-4">Location</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Registered</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {hospitals.map((hospital) => (
                <tr key={hospital.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-slate-900">{hospital.name}</td>
                  <td className="p-4 font-mono text-sm font-semibold text-primary-600">{hospital.hospital_code || '---'}</td>
                  <td className="p-4 text-slate-600">{hospital.location}</td>
                  <td className="p-4 text-slate-600">{hospital.contact}</td>
                  <td className="p-4 text-slate-600">{hospital.registeredAt}</td>
                  <td className="p-4">
                    {hospital.status === 'approved' ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approved</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3" />
                        <span>Pending</span>
                      </span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleViewProfile(hospital)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      {hospital.status === 'pending' && (
                        <button 
                          onClick={() => handleApprove(hospital.id)}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all hover:scale-105"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PublicProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profile={selectedProfile} 
      />
    </div>
  );
};
