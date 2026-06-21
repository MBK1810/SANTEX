import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, ShieldCheck, UserCheck, Loader2, Building2 } from 'lucide-react';
import { dbService } from '../../services/db';
import { useAuth } from '../../contexts/AuthContext';

export const DoctorRegistrationPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [specialization, setSpecialization] = useState('');
  const [hospitalCode, setHospitalCode] = useState('');
  const [contact, setContact] = useState('');
  
  // Captcha State
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);

  useEffect(() => {
    // Generate simple captcha
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (parseInt(captchaAnswer) !== num1 + num2) {
      alert("Captcha failed. Please try again.");
      setCaptchaAnswer('');
      setNum1(Math.floor(Math.random() * 10) + 1);
      setNum2(Math.floor(Math.random() * 10) + 1);
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      const hospital = await dbService.getHospitalByCode(hospitalCode.toUpperCase());
      
      if (!hospital) {
        alert("Invalid Hospital ID. Please check the code provided by your hospital administrator.");
        setLoading(false);
        return;
      }

      await dbService.updateDoctorProfile(user.id, {
        specialization,
        hospital_id: hospital.id,
        contact_number: contact
      });
      // Redirect to dashboard after successful registration
      navigate('/doctor/dashboard');
    } catch (err) {
      console.error(err);
      alert("Failed to complete registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md animate-in slide-in-from-bottom-4">
        <div className="flex justify-center">
          <div className="bg-primary-100 p-4 rounded-2xl text-primary-600 mb-4">
            <UserCheck className="w-12 h-12" />
          </div>
        </div>
        <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900">
          Complete Your Profile
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          We need a few more details before you can access the Doctor Portal.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-in slide-in-from-bottom-6">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 border border-slate-200 sm:rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Full Name (Read-only from Google) */}
            <div>
              <label className="block text-sm font-medium text-slate-700">Full Name</label>
              <div className="mt-1">
                <input
                  type="text"
                  disabled
                  value={user?.user_metadata?.full_name || user?.user_metadata?.name || ''}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-slate-500 sm:text-sm"
                />
              </div>
            </div>

            {/* Specialization */}
            <div>
              <label htmlFor="specialization" className="block text-sm font-medium text-slate-700">
                Specialization <span className="text-red-500">*</span>
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Stethoscope className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="specialization"
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-xl py-2.5 outline-none border"
                  placeholder="e.g. Cardiology, Pediatrics"
                />
              </div>
            </div>

            {/* Hospital ID Input */}
            <div>
              <label htmlFor="hospital" className="block text-sm font-medium text-slate-700">
                Hospital ID <span className="text-red-500">*</span>
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Building2 className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  id="hospital"
                  required
                  placeholder="e.g. HOSP-1001"
                  value={hospitalCode}
                  onChange={(e) => setHospitalCode(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-xl border bg-white uppercase"
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Ask your Hospital Administrator for your facility's unique ID.
              </p>
            </div>

            {/* Contact Number */}
            <div>
              <label htmlFor="contact" className="block text-sm font-medium text-slate-700">
                Contact Number <span className="text-red-500">*</span>
              </label>
              <div className="mt-1">
                <input
                  id="contact"
                  type="tel"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="appearance-none block w-full px-3 py-2.5 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            {/* Simulated Captcha */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                Security Verification
              </label>
              <div className="flex items-center gap-4">
                <div className="text-lg font-bold tracking-widest text-slate-800 bg-white px-4 py-2 border border-slate-300 rounded-lg">
                  {num1} + {num2} = ?
                </div>
                <input
                  type="number"
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  className="flex-1 appearance-none px-3 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm outline-none"
                  placeholder="Answer"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-70 transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Complete Registration'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
