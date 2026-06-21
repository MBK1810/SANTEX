import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { authService } from '../../../services/auth';
import { dbService } from '../../../services/db';
import type { Doctor } from '../../../services/db';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Phone, HeartPulse, Activity, Trash2 } from 'lucide-react';
import { DeleteAccountModal } from '../../../components/common/DeleteAccountModal';

export const HospitalProfilePage: React.FC = () => {
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    hospital_name: '',
    address: '',
    contact_number: ''
  });

  
  const [stats, setStats] = useState({
    totalDoctors: 0,
    specializations: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.user_metadata) {
      const hName = user.user_metadata.hospital_name || '';
      setFormData({
        hospital_name: hName,
        address: user.user_metadata.address || '',
        contact_number: user.user_metadata.contact_number || ''
      });

      // Fetch dynamic stats for this hospital
      if (user.id) {
        dbService.getHospitalDoctorsById(user.id).then((doctors: Doctor[]) => {
          const uniqueSpecs = Array.from(new Set(doctors.map(d => d.specialization)));
          setStats({
            totalDoctors: doctors.length,
            specializations: uniqueSpecs
          });
        });
      }
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const { error: updateError } = await authService.updateUserProfile(formData);
      if (updateError) throw updateError;
      await dbService.upsertHospital(user, formData);
      setMessage('Hospital profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async () => {
    setDeleteError('');
    if (!formData.hospital_name) {
      setIsDeleteModalOpen(true);
      return;
    }
    
    const hasDoctors = await dbService.checkHospitalHasDoctors(formData.hospital_name);
    if (hasDoctors) {
      setDeleteError('Cannot delete facility while active doctors are registered to it.');
    } else {
      setIsDeleteModalOpen(true);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await dbService.deleteHospitalData();
      await authService.resetUserMetadata();
      sessionStorage.removeItem('selectedPortal');
      await authService.signOut();
      navigate('/');
    } catch (err) {
      console.error(err);
      setDeleteError('Failed to delete account.');
      setIsDeleteModalOpen(false);
    }
  };

  if (!user) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Hospital Profile</h1>
        <p className="text-slate-500 mt-1">Manage your facility details and view administrative statistics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stats & Identity Column */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-slate-700 to-slate-900 h-24"></div>
            <div className="px-6 pb-6 relative">
              <div className="absolute -top-12 left-6 bg-white p-2 rounded-2xl border border-slate-200">
                <Building2 className="w-16 h-16 text-slate-700" />
              </div>
              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900">{formData.hospital_name || 'Unnamed Facility'}</h2>
                <p className="text-slate-500 text-sm mt-1">Verified Institution</p>
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Network Status</span>
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Facility Statistics</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <HeartPulse className="w-5 h-5 text-primary-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Total Doctors</span>
                </div>
                <span className="text-lg font-bold text-slate-900">{stats.totalDoctors}</span>
              </div>

              <div className="flex flex-col space-y-2 pt-4 border-t border-slate-100">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Available Specializations</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {stats.specializations.length > 0 ? (
                    stats.specializations.map((spec, i) => (
                      <span key={i} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {spec}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">No data available</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="col-span-1 lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Facility Information</h3>
            
            {message && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200">{message}</div>}
            {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">{error}</div>}

            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Hospital Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      name="hospital_name"
                      value={formData.hospital_name}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-slate-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                      placeholder="City General Hospital"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                      type="text" 
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-slate-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                      placeholder="123 Healthcare Blvd, Medical District"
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

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Official Email (Read-only)</label>
                  <input 
                    type="email" 
                    readOnly 
                    value={user.email || ''} 
                    className="block w-full rounded-lg border-slate-200 bg-slate-50 shadow-sm text-slate-500 sm:text-sm cursor-not-allowed" 
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-slate-800 text-white font-medium rounded-lg shadow-sm hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Saving Changes...' : 'Save Facility Details'}
                </button>
              </div>

            </form>
          </div>

          <div className="mt-8 bg-white rounded-2xl shadow-sm border border-red-200 p-8">
            <h3 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h3>
            <p className="text-slate-600 text-sm mb-6">
              Once you delete your facility account, there is no going back. All administrative access will be revoked.
            </p>
            {deleteError && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">{deleteError}</div>}
            <button 
              onClick={handleDeleteClick}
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
        title="Delete Facility Account"
        warningText="This action is irreversible. The facility will be removed from the SANTEX registry."
      />
    </div>
  );
};
