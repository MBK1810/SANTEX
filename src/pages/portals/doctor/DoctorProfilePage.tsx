import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { authService } from '../../../services/auth';
import { dbService } from '../../../services/db';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Building2, Phone, HeartPulse, Shield, Trash2 } from 'lucide-react';
import { DeleteAccountModal } from '../../../components/common/DeleteAccountModal';

export const DoctorProfilePage: React.FC = () => {
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    full_name: '',
    hospital_name: '',
    specialization: '',
    contact_number: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const navigate = useNavigate();

  // No longer fetching hospitals array

  useEffect(() => {
    if (user && user.user_metadata) {
      setFormData({
        full_name: user.user_metadata.full_name || '',
        hospital_name: user.user_metadata.hospital_name || '',
        specialization: user.user_metadata.specialization || '',
        contact_number: user.user_metadata.contact_number || ''
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // Hospital affiliation is currently read-only on this page
      const hospitalId = null; // No updates to hospital ID through this form

      const { error: updateError } = await authService.updateUserProfile(formData);
      if (updateError) throw updateError;
      await dbService.upsertDoctor(user, formData, hospitalId);
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await dbService.deleteDoctorData();
      await authService.resetUserMetadata();
      sessionStorage.removeItem('selectedPortal');
      await authService.signOut();
      navigate('/');
    } catch (err) {
      console.error(err);
      setError('Failed to delete account.');
      setIsDeleteModalOpen(false);
    }
  };

  if (!user) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Doctor Profile</h1>
        <p className="text-slate-500 mt-1">Manage your personal information and hospital affiliation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ID Card */}
        <div className="col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
            <div className="bg-primary-600 h-24"></div>
            <div className="px-6 pb-6 relative">
              <div className="absolute -top-12 left-6 bg-white p-2 rounded-2xl border border-slate-200">
                <UserCircle className="w-16 h-16 text-primary-600" />
              </div>
              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900">{formData.full_name || 'Dr. Unknown'}</h2>
                <p className="text-primary-600 font-medium">{formData.specialization || 'General Practice'}</p>
              </div>
              
              <div className="mt-6 space-y-4">
                <div className="flex items-center space-x-3 text-sm text-slate-600">
                  <Building2 className="w-4 h-4" />
                  <span>{formData.hospital_name || 'Not affiliated'}</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-slate-600">
                  <Shield className="w-4 h-4" />
                  <span className="font-mono text-xs break-all">{user.id}</span>
                </div>
                {/* Removed SANTEX ID Display */}
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Account Status</span>
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="col-span-1 lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Edit Information</h3>
            
            {message && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200">{message}</div>}
            {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">{error}</div>}

            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserCircle className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-slate-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                      placeholder="Dr. John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Specialization</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <HeartPulse className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-slate-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                      placeholder="Cardiology"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Hospital Affiliation</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="text"
                      name="hospital_name"
                      value={formData.hospital_name || 'Not affiliated'}
                      readOnly
                      className="pl-10 block w-full rounded-lg border-slate-200 bg-slate-50 shadow-sm text-slate-500 sm:text-sm cursor-not-allowed" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Contact Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="tel" 
                      name="contact_number"
                      value={formData.contact_number}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-slate-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email Address (Read-only)</label>
                <input 
                  type="email" 
                  readOnly 
                  value={user.email || ''} 
                  className="block w-full rounded-lg border-slate-200 bg-slate-50 shadow-sm text-slate-500 sm:text-sm cursor-not-allowed" 
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Saving Changes...' : 'Save Profile'}
                </button>
              </div>

            </form>
          </div>

          <div className="mt-8 bg-white rounded-2xl shadow-sm border border-red-200 p-8">
            <h3 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h3>
            <p className="text-slate-600 text-sm mb-6">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button 
              onClick={() => setIsDeleteModalOpen(true)}
              className="px-6 py-2.5 bg-red-50 text-red-600 font-medium rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2 border border-red-100"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>

      <DeleteAccountModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Doctor Account"
        warningText="This action is irreversible. Your profile will be deleted, but audit trails for patient access will be preserved."
      />
    </div>
  );
};
