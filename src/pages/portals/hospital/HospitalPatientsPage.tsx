import React, { useEffect, useState } from 'react';
import { dbService, type Patient } from '../../../services/db';
import { useAuth } from '../../../contexts/AuthContext';
import { Users, Search, Eye } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const HospitalPatientsPage: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewProfile = (patient: Patient) => {
    setSelectedProfile({
      id: patient.id,
      name: patient.name,
      role: 'patient',
      details: {
        age: patient.age,
        gender: patient.gender,
      }
    });
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchPatients = async () => {
      const hospitalId = user?.user_metadata?.hospital_id;
      if (hospitalId) {
        const data = await dbService.getHospitalPatients(hospitalId);
        setPatients(data);
      }
      setLoading(false);
    };
    fetchPatients();
  }, [user]);

  const filteredPatients = patients.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));

  if (loading) return <div className="p-8 text-slate-500">Loading directory...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Facility Patients</h1>
          <p className="text-slate-500 mt-1">Directory of patients treated at your facility.</p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-full">
          <Users className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-8 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search patients by name..."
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
              <th className="p-4 pl-6">Patient Name</th>
              <th className="p-4">Age</th>
              <th className="p-4">Gender</th>
              <th className="p-4 text-right pr-6">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPatients.map((patient) => (
              <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 pl-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="font-medium text-slate-900">
                      {patient.name}
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-700 font-medium">{patient.age}</td>
                <td className="p-4 text-slate-600">{patient.gender}</td>
                <td className="p-4 text-right pr-6">
                  <button 
                    onClick={() => handleViewProfile(patient)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Eye className="w-4 h-4" /> View Profile
                  </button>
                </td>
              </tr>
            ))}
            {filteredPatients.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500">
                  No patients found matching "{query}"
                </td>
              </tr>
            )}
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
