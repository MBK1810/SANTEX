import React, { useEffect, useState } from 'react';
import { dbService, type Doctor } from '../../../services/db';
import { HeartPulse, Building2, Phone, Mail, Search, Eye } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const PatientDoctorDirectoryPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewProfile = (doc: Doctor) => {
    setSelectedProfile({
      id: doc.id,
      name: doc.name,
      role: 'doctor',
      details: {
        specialization: doc.specialization,
        hospital_name: doc.hospital,
        contact_number: doc.contact
      }
    });
    setIsModalOpen(true);
  };

  useEffect(() => {
    dbService.getEcosystemDoctors().then(data => {
      setDoctors(data);
      setLoading(false);
    });
  }, []);

  const filteredDoctors = doctors.filter(doc => 
    doc.name.toLowerCase().includes(query.toLowerCase()) || 
    doc.specialization.toLowerCase().includes(query.toLowerCase()) ||
    doc.hospital.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return <div className="p-8 text-slate-500">Loading directory...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Doctors Directory</h1>
          <p className="text-slate-500 mt-1">Browse verified medical professionals in the SANTEX network.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <HeartPulse className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-8 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by name, specialty, or hospital..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2 outline-none text-slate-700"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map(doc => (
          <div key={doc.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow flex flex-col">
            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-slate-100">
              <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                <HeartPulse className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{doc.name}</h3>
                <p className="text-blue-600 font-medium text-sm">{doc.specialization}</p>
              </div>
            </div>
            
            <div className="space-y-3 flex-1">
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <span>{doc.hospital}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{doc.contact || 'Not Provided'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{doc.email || 'Not Provided'}</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 uppercase font-semibold block mb-1">Doctor ID</span>
                <code className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded block w-fit">
                  {doc.id}
                </code>
              </div>
              <button
                onClick={() => handleViewProfile(doc)}
                className="flex items-center gap-2 text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-full transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View Profile</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <HeartPulse className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No doctors found</h3>
          <p className="text-slate-500">Try adjusting your search criteria.</p>
        </div>
      )}

      <PublicProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profile={selectedProfile} 
      />
    </div>
  );
};
