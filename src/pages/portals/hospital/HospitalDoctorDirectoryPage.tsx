import React, { useEffect, useState } from 'react';
import { dbService, type Doctor } from '../../../services/db';
import { HeartPulse, Search, Mail, Phone, Building2, Eye } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const HospitalDoctorDirectoryPage: React.FC = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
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
    const fetchDoctors = async () => {
      if (user?.user_metadata?.hospital_id) {
        const data = await dbService.getHospitalDoctorsById(user.user_metadata.hospital_id);
        setDoctors(data);
      }
      setLoading(false);
    };
    fetchDoctors();
  }, [user]);

  const filteredDoctors = doctors.filter(d => d.name.toLowerCase().includes(query.toLowerCase()));

  if (loading) return <div className="p-8 text-slate-500">Loading directory...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Doctor Directory</h1>
          <p className="text-slate-500 mt-1">Full roster of medical professionals affiliated with your facility.</p>
        </div>
        <div className="bg-blue-50 text-blue-700 p-3 rounded-full">
          <HeartPulse className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-2xl mb-8 flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by name or specialization..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2 outline-none text-slate-700"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map(doc => (
          <div key={doc.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
              <HeartPulse className="w-24 h-24 text-blue-600" />
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${doc.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                  {doc.status}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">{doc.name}</h3>
              <p className="text-blue-600 font-medium text-sm mb-4">{doc.specialization}</p>
              
              <div className="mb-6">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Doctor ID</span>
                <code className="block text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded w-fit mt-1">{doc.id}</code>
              </div>
              
              <div className="mt-auto space-y-3">
                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="truncate">{doc.hospital}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="truncate">doctor@santex.med</span>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between">
                <button
                  onClick={() => handleViewProfile(doc)}
                  className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors w-full justify-center"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Profile</span>
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredDoctors.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500">
            No doctors found matching "{query}"
          </div>
        )}
      </div>
      <PublicProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profile={selectedProfile} 
      />
    </div>
  );
};
