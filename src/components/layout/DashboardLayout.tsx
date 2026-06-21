import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from '../common/Sidebar';
import { GlobalSearch } from '../common/GlobalSearch';

export const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pathParts = location.pathname.split('/');
  const portalType = pathParts[1] as 'government' | 'hospital' | 'doctor' | 'patient';

  // Basic guard to ensure portalType is valid, otherwise redirect to login
  if (!['government', 'hospital', 'doctor', 'patient'].includes(portalType)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 flex items-center justify-between z-20 shadow-sm relative">
        <h1 className="text-xl font-extrabold text-primary-600 tracking-tight">SANTEX</h1>
        <div className="flex-1 px-4">
          <GlobalSearch />
        </div>
        <button 
          onClick={() => setSidebarOpen(true)}
          className="text-slate-500 hover:text-slate-700 outline-none p-1 ml-2"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <Sidebar portalType={portalType} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      <main className="flex-1 overflow-y-auto relative">
        {/* Subtle top glare effect */}
        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-white/60 to-transparent pointer-events-none -z-10 hidden md:block"></div>
        
        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-end p-4 md:px-8 lg:px-12 pt-6 w-full z-20 relative">
          <GlobalSearch />
        </div>

        <div className="p-4 md:p-8 lg:p-12 md:pt-4 max-w-7xl mx-auto z-10 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
