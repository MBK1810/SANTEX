import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Building2, UserCircle, SearchX } from 'lucide-react';
import { dbService } from '../../services/db';
import { PublicProfileModal } from './PublicProfileModal';

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close dropdown if clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        setResults([]);
        setShowDropdown(false);
        return;
      }

      setIsLoading(true);
      setShowDropdown(true);
      try {
        const data = await dbService.searchProfiles(query);
        setResults(data);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchResults, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleViewProfile = (profile: any) => {
    setSelectedProfile(profile);
    setIsModalOpen(true);
    setShowDropdown(false);
    setQuery('');
  };

  return (
    <div className="relative w-full max-w-md ml-4" ref={containerRef}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.trim()) setShowDropdown(true); }}
          className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all shadow-sm"
          placeholder="Search for hospitals, doctors, patients..."
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Loader2 className="h-4 w-4 text-primary-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && (query.trim().length > 0) && (
        <div className="absolute z-50 mt-1 w-full bg-white shadow-xl max-h-96 rounded-xl py-2 text-base overflow-auto border border-slate-200 animate-in fade-in slide-in-from-top-2 duration-200">
          
          {isLoading && results.length === 0 ? (
            <div className="px-4 py-6 text-sm text-slate-500 text-center flex flex-col items-center">
              <Loader2 className="h-6 w-6 text-primary-500 animate-spin mb-2" />
              Searching global directory...
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-sm text-slate-500 text-center flex flex-col items-center">
              <SearchX className="h-8 w-8 text-slate-300 mb-2" />
              No profiles found for "{query}"
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {results.map((result) => (
                <li key={result.id} className="hover:bg-slate-50 transition-colors">
                  <div className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3 truncate">
                      <div className="flex-shrink-0">
                        {result.role === 'hospital' ? (
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                            <Building2 className="h-5 w-5 text-blue-600" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                            <UserCircle className="h-5 w-5 text-indigo-600" />
                          </div>
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {result.name}
                        </p>
                        <div className="flex items-center mt-0.5 space-x-2">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${
                            result.role === 'hospital' ? 'bg-blue-100 text-blue-800' :
                            result.role === 'doctor' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-emerald-100 text-emerald-800'
                          }`}>
                            {result.role}
                          </span>
                          {result.role === 'doctor' && result.hospital_name && (
                            <span className="text-xs text-slate-500 truncate">
                              &bull; {result.hospital_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleViewProfile(result)}
                      className="ml-4 flex-shrink-0 text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-full transition-colors"
                    >
                      View Profile
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Profile Modal */}
      <PublicProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profile={selectedProfile} 
      />
    </div>
  );
};
