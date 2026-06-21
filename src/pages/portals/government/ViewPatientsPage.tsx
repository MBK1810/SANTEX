import React, { useEffect, useState } from 'react';
import { dbService, type Patient } from '../../../services/db';
import { Users, Eye } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const ViewPatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewProfile = (pat: Patient) => {
    setSelectedProfile({
      id: pat.id,
      name: pat.name,
      role: 'patient',
      details: {
        age: pat.age,
        gender: pat.gender
      }
    });
    setIsModalOpen(true);
  };

  useEffect(() => {
    dbService.getPatients().then(data => {
      setPatients(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-slate-500">Loading patients...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Patients</h1>
          <p className="text-slate-500 mt-1">High-level overview of patient demographics.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <Users className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Patient Name</th>
                <th className="p-4">Age</th>
                <th className="p-4">Gender</th>
                <th className="p-4">Registration Date</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {patients.map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-slate-900">{patient.name}</td>
                  <td className="p-4 text-slate-600">{patient.age}</td>
                  <td className="p-4 text-slate-600">{patient.gender}</td>
                  <td className="p-4 text-slate-600">{patient.registeredAt}</td>
                  <td className="p-4 pr-6 text-right">
                    <button
                      onClick={() => handleViewProfile(patient)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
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
