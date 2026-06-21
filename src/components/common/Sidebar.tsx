import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Users, Settings, LogOut, Building2, HeartPulse, Archive, X, Bell, Activity, Folder } from 'lucide-react';
import { authService } from '../../services/auth';

interface SidebarProps {
  portalType: 'government' | 'hospital' | 'doctor' | 'patient';
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ portalType, isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.signOut();
    sessionStorage.removeItem('selectedPortal');
    navigate('/');
  };

  const getLinks = () => {
    if (portalType === 'government') {
      return [
        { name: 'Dashboard', path: '/government/dashboard', icon: <Home className="w-5 h-5" /> },
        { name: 'Hospitals', path: '/government/hospitals', icon: <Building2 className="w-5 h-5" /> },
        { name: 'Doctors', path: '/government/doctors', icon: <HeartPulse className="w-5 h-5" /> },
        { name: 'Patients', path: '/government/patients', icon: <Users className="w-5 h-5" /> },
        { name: 'Analytics', path: '/government/analytics', icon: <Activity className="w-5 h-5" /> },
      ];
    }
    if (portalType === 'hospital') {
      return [
        { name: 'Home', path: '/hospital/dashboard', icon: <Home className="w-5 h-5" /> },
        { name: 'Doctors', path: '/hospital/doctors', icon: <HeartPulse className="w-5 h-5" /> },
        { name: 'Patients', path: '/hospital/patients', icon: <Users className="w-5 h-5" /> },
        { name: 'Profile', path: '/hospital/profile', icon: <Settings className="w-5 h-5" /> },
      ];
    }
    if (portalType === 'patient') {
      return [
        { name: 'Home', path: '/patient/dashboard', icon: <Home className="w-5 h-5" /> },
        { name: 'Reports', path: '/patient/reports', icon: <Folder className="w-5 h-5" /> },
        { name: 'Requests', path: '/patient/requests', icon: <Archive className="w-5 h-5" /> },
        { name: 'Notifications', path: '/patient/notifications', icon: <Bell className="w-5 h-5" /> },
        { name: 'Profile', path: '/patient/profile', icon: <Settings className="w-5 h-5" /> },
      ];
    }
    if (portalType === 'doctor') {
      return [
        { name: 'Home', path: '/doctor/dashboard', icon: <Home className="w-5 h-5" /> },
        { name: 'Patients', path: '/doctor/patients', icon: <Users className="w-5 h-5" /> },
        { name: 'History', path: '/doctor/history', icon: <Archive className="w-5 h-5" /> },
        { name: 'Profile', path: '/doctor/profile', icon: <Settings className="w-5 h-5" /> },
      ];
    }
    // Default/Fallback links for other portals
    return [
      { name: 'Dashboard', path: `/${portalType}/dashboard`, icon: <Home className="w-5 h-5" /> },
      { name: 'Settings', path: `/${portalType}/settings`, icon: <Settings className="w-5 h-5" /> },
    ];
  };

  const links = getLinks();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 h-screen flex flex-col shadow-lg transition-transform duration-300 ease-in-out transform md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} overflow-hidden`}>
        {/* Decorative subtle top border */}
        <div className="absolute top-0 left-0 w-full h-1 bg-primary-600"></div>
        
        <div className="p-6 border-b border-slate-100 relative z-10 flex items-center justify-between mt-1">
          <div>
            <h1 className="text-3xl font-extrabold text-primary-900 tracking-tight">
              SANTEX
            </h1>
            <p className="text-xs text-primary-600 uppercase tracking-widest mt-1 font-semibold">{portalType.replace('_', ' ')}</p>
          </div>
          <button 
            className="md:hidden text-slate-400 hover:text-slate-800"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto relative z-10">
        {links.map((link, idx) => (
          <NavLink 
            key={idx}
            to={link.path}
            className={({ isActive }) => 
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-primary-50 text-primary-700 font-semibold border-l-4 border-primary-600' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-primary-600 border-l-4 border-transparent'
              }`
            }
            onClick={() => setIsOpen(false)}
          >
            {link.icon}
            <span className="tracking-wide">{link.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-100 relative z-10">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Log out</span>
        </button>
      </div>
    </div>
    </>
  );
};
