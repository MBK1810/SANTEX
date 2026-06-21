import React, { useEffect, useState } from 'react';
import { dbService, type Hospital } from '../../../services/db';
import { Settings, Shield, Power, Search, Building2 } from 'lucide-react';

export const GovernmentPortalManagementPage: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    const data = await dbService.getHospitals();
    setHospitals(data);
    setLoading(false);
  };

  const handleTogglePortalAccess = async (hospitalId: string, currentStatus: string) => {
    // In a real app we would hit an endpoint to disable the hospital's auth tenant
    alert(`Toggled portal access for hospital ${hospitalId}. (Simulated)`);
    // Optimistic UI update
    setHospitals(hospitals.map(h => 
      h.id === hospitalId 
        ? { ...h, status: currentStatus === 'approved' ? 'pending' : 'approved' } 
        : h
    ));
  };

  const filteredHospitals = hospitals.filter(h => h.name.toLowerCase().includes(query.toLowerCase()));

  if (loading) return <div className="p-8 text-slate-500">Loading portal configurations...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Portal Management</h1>
          <p className="text-slate-500 mt-1">Super Admin controls for facility portal access and system parameters.</p>
        </div>
        <div className="bg-slate-100 text-slate-700 p-3 rounded-full">
          <Settings className="w-6 h-6" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-100 p-2 rounded-lg"><Shield className="w-5 h-5 text-indigo-600" /></div>
            <h3 className="font-bold text-slate-900">Global Access Control</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">Manage broad security policies and SSO restrictions.</p>
          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Configure Policies &rarr;</button>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-100 p-2 rounded-lg"><Power className="w-5 h-5 text-emerald-600" /></div>
            <h3 className="font-bold text-slate-900">System Status</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">All SANTEX core services are operational.</p>
          <button className="text-sm font-medium text-emerald-600 hover:text-emerald-700">View Diagnostics &rarr;</button>
        </div>
      </div>

      <h2 className="text-xl font-bold text-slate-900 mb-4">Facility Portal Access</h2>
      
      <div className="bg-white p-4 border border-slate-200 rounded-t-2xl flex items-center shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input 
          type="text" 
          placeholder="Search by facility name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2 outline-none text-slate-700"
        />
      </div>

      <div className="bg-white rounded-b-2xl border-x border-b border-slate-200 shadow-sm overflow-hidden mb-8">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full whitespace-nowrap text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
              <th className="p-4 pl-6">Facility Node</th>
              <th className="p-4">Location</th>
              <th className="p-4">Portal Status</th>
              <th className="p-4 text-right pr-6">Super Admin Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredHospitals.map((hospital) => (
              <tr key={hospital.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 pl-6">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-slate-400" />
                    <div>
                      <div className="font-semibold text-slate-900">{hospital.name}</div>
                      <div className="text-xs text-slate-500 font-mono">ID: {hospital.id}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-600">{hospital.location}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${hospital.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {hospital.status === 'approved' ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="p-4 text-right pr-6">
                  <button 
                    onClick={() => handleTogglePortalAccess(hospital.id, hospital.status)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                      ${hospital.status === 'approved' 
                        ? 'text-red-700 bg-red-50 hover:bg-red-100 border border-red-200' 
                        : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'}`}
                  >
                    <Power className="w-4 h-4" />
                    {hospital.status === 'approved' ? 'Suspend Portal' : 'Activate Portal'}
                  </button>
                </td>
              </tr>
            ))}
            {filteredHospitals.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500">
                  No facilities found matching query.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};
