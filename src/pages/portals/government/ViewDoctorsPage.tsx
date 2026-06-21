import React, { useEffect, useState } from 'react';
import { dbService, type Doctor } from '../../../services/db';
import { HeartPulse, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { PublicProfileModal } from '../../../components/common/PublicProfileModal';

export const ViewDoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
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
    dbService.getDoctors().then(data => {
      setDoctors(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-slate-500">Loading doctors...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Doctors</h1>
          <p className="text-slate-500 mt-1">Overview of all registered medical professionals.</p>
        </div>
        <div className="bg-primary-50 text-primary-700 p-3 rounded-full">
          <HeartPulse className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Doctor Name</th>
                <th className="p-4">Specialization</th>
                <th className="p-4">Affiliated Hospital</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {doctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-slate-900">{doc.name}</td>
                  <td className="p-4 text-slate-600">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {doc.specialization}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{doc.hospital}</td>
                  <td className="p-4">
                    {doc.status === 'active' ? (
                      <span className="inline-flex items-center space-x-1 text-sm text-green-600 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-sm text-slate-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Inactive</span>
                      </span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <button
                      onClick={() => handleViewProfile(doc)}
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
