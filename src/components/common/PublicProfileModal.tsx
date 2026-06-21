import React from 'react';
import { X, Building2, UserCircle, Phone, Calendar, HeartPulse, MapPin } from 'lucide-react';

interface PublicProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({ isOpen, onClose, profile }) => {
  if (!isOpen || !profile) return null;

  const { role, details } = profile;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 capitalize">{role} Profile</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-white shadow-sm flex items-center justify-center mb-4 text-primary-600">
              {role === 'hospital' ? <Building2 className="w-10 h-10" /> : <UserCircle className="w-12 h-12" />}
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 text-center">{profile.name}</h3>
            
            {role === 'doctor' && (
              <p className="text-sm font-medium text-blue-600 mt-1">{details.specialization}</p>
            )}
            
            <span className="mt-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-slate-100 text-slate-600">
              {role}
            </span>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Public Details</h4>
            
            {role === 'hospital' && (
              <>
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{details.location || 'Location not specified'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{details.contact_number || 'Contact not specified'}</span>
                </div>
              </>
            )}

            {role === 'doctor' && (
              <>
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>{details.hospital_name || (details.hospitals as any)?.name || 'Not affiliated'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <HeartPulse className="w-4 h-4 text-slate-400" />
                  <span>{details.specialization || 'General Practice'}</span>
                </div>
              </>
            )}

            {role === 'patient' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{details.age ? `${details.age} yrs` : 'Age not specified'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <UserCircle className="w-4 h-4 text-slate-400" />
                  <span>{details.gender || 'Not specified'}</span>
                </div>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-semibold block mb-2">System ID</span>
              <code className="text-xs font-mono bg-slate-100 text-slate-600 px-3 py-1.5 rounded border border-slate-200 block break-all">
                {profile.id}
              </code>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-5 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
