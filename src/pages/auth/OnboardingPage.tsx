import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth';
import { dbService } from '../../services/db';
import { useAuth } from '../../contexts/AuthContext';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [selectedRole] = useState(sessionStorage.getItem('selectedPortal') || 'patient');
  const [step, setStep] = useState(selectedRole === 'doctor' ? 2 : 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoProcessing, setAutoProcessing] = useState(selectedRole !== 'doctor');
  const [doctorForm, setDoctorForm] = useState({
    full_name: '',
    specialization: '',
    hospitalId: '',
    email: '',
    captcha: ''
  });
  const [hospitals, setHospitals] = useState<any[]>([]);

  useEffect(() => {
    // If they aren't logged in, send them back to login
    if (!user) {
      navigate('/login');
    }
    // If they already have a role, send them to dashboard
    if (user && role) {
      const roleToPath: Record<string, string> = {
        government_admin: '/government/dashboard',
        hospital_admin: '/hospital/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
      };
      navigate(roleToPath[role] || '/login');
    }
  }, [user, role, navigate]);

  useEffect(() => {
    if (selectedRole === 'doctor') {
      dbService.getHospitals().then(data => setHospitals(data.filter(h => h.status === 'approved')));
    }
  }, [selectedRole]);
  useEffect(() => {
    if (user && !role && autoProcessing && selectedRole !== 'doctor') {
      // Auto-complete setup for non-doctors
      const completeSetup = async () => {
        try {
          const { error: updateError } = await authService.updateUserRole(selectedRole);
          if (updateError) throw updateError;
          
          if (selectedRole === 'patient') {
            await dbService.upsertPatient(user, {});
          } else if (selectedRole === 'hospital_admin') {
            await dbService.upsertHospital(user, {});
          }
          
          window.location.reload();
        } catch (err: any) {
          setError(err.message || 'Failed to set role');
          setAutoProcessing(false);
        }
      };
      completeSetup();
    }
  }, [user, role, autoProcessing, selectedRole]);

  const handleContinue = async () => {
    if (selectedRole === 'doctor' && step === 1) {
      setStep(2);
      return;
    }
    
    // Complete onboarding
    setLoading(true);
    setError('');
    try {
      if (selectedRole === 'doctor') {
        const selectedHospital = hospitals.find(h => h.id === doctorForm.hospitalId);
        if (!selectedHospital) {
          throw new Error('Please select a valid hospital.');
        }

        // Save profile first
        const profileData = {
          full_name: doctorForm.full_name,
          specialization: doctorForm.specialization,
          hospital_name: selectedHospital.name,
          contact_number: doctorForm.email // we store email in contact_number or maybe just not store it if we only have contact_number
        };
        const { error: profileError } = await authService.updateUserProfile(profileData);
        if (profileError) throw profileError;

        await dbService.upsertDoctor(user, profileData, selectedHospital.id);
      }

      const { error: updateError } = await authService.updateUserRole(selectedRole);
      if (updateError) throw updateError;
      
      window.location.reload(); 
    } catch (err: any) {
      setError(err.message || 'Failed to set role');
      setLoading(false);
    }
  };

  if (!user) return null;

  if (autoProcessing && selectedRole !== 'doctor') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <h2 className="mt-6 text-2xl font-bold text-slate-900 mb-4">Setting up your portal...</h2>
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          {error && <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Welcome to SANTEX!
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Almost done. How will you be using the platform?
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {error && <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
          
          {step === 1 ? (
            <div className="text-center py-8">
              <p className="text-slate-500 mb-4">Loading your portal configuration...</p>
            </div>
          ) : (
            <div className="mb-8 space-y-4 animate-in slide-in-from-right-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={doctorForm.full_name}
                  onChange={e => setDoctorForm({...doctorForm, full_name: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="Dr. John Doe"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Specialization</label>
                <input 
                  type="text" 
                  value={doctorForm.specialization}
                  onChange={e => setDoctorForm({...doctorForm, specialization: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="e.g. Cardiology"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Associated Hospital</label>
                <select 
                  value={doctorForm.hospitalId}
                  onChange={e => setDoctorForm({...doctorForm, hospitalId: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                  required
                >
                  <option value="" disabled>Select your facility</option>
                  {hospitals.map(h => (
                    <option key={h.id} value={h.id}>{h.name} - {h.location}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={doctorForm.email}
                  onChange={e => setDoctorForm({...doctorForm, email: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="doctor@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Captcha Verification</label>
                <input 
                  type="text" 
                  value={doctorForm.captcha}
                  onChange={e => setDoctorForm({...doctorForm, captcha: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="Enter the text from the image below (mock)"
                  required
                />
                <div className="mt-2 bg-slate-100 border border-slate-300 rounded p-4 text-center font-mono text-xl tracking-widest text-slate-600 select-none">
                  X 9 B 4 Q
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button 
              onClick={handleContinue}
              disabled={loading || (step === 2 && (!doctorForm.full_name || !doctorForm.specialization || !doctorForm.hospitalId || !doctorForm.email || !doctorForm.captcha))}
              className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {loading ? 'Saving...' : (step === 1 && selectedRole === 'doctor' ? 'Continue to Details' : 'Complete Setup')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
