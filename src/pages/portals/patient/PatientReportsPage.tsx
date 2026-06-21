import React, { useEffect, useState } from 'react';
import { dbService, type PatientReport } from '../../../services/db';
import { FileText, Lock, Unlock, PlusCircle, FileUp, X, Download, Loader2 } from 'lucide-react';

export const PatientReportsPage: React.FC = () => {
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await dbService.getPatientReports();
      setReports(data);
    } catch (error) {
      console.error("Failed to load reports.", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSensitivity = async (report: PatientReport) => {
    try {
      await dbService.toggleReportSensitivity(report.id);
    } catch (e) {
      console.error(e);
    }
    await loadReports();
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedFile) return;
    
    setIsSaving(true);
    try {
      await dbService.uploadPatientReport(selectedFile, {
        title: newTitle,
        type: 'Document', // Default type
        isSensitive: isSensitive,
        hospital: 'Uploaded by Patient'
      });
      
      setNewTitle('');
      setIsSensitive(false);
      setSelectedFile(null);
      setIsUploading(false);
      await loadReports();
    } catch (error) {
      console.error("Error uploading to Supabase:", error);
      alert("Upload failed. Ensure you have run the SQL script to create the bucket and tables.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async (filePath: string | undefined) => {
    if (!filePath) {
      alert("This is a legacy report without a real file attachment.");
      return;
    }
    try {
      const url = await dbService.getReportFileUrl(filePath);
      window.open(url, '_blank');
    } catch (error) {
      console.error("Failed to get download URL:", error);
      alert("Could not retrieve file.");
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Loading reports...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Issued Documents</h1>
          <p className="text-slate-500 mt-1">Manage your digitally verified health records.</p>
        </div>
        <button 
          onClick={() => setIsUploading(!isUploading)}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow"
        >
          {isUploading ? <X className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
          <span>{isUploading ? 'Cancel' : 'Upload Report'}</span>
        </button>
      </div>

      {isUploading && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-primary-100 mb-8 animate-in slide-in-from-top-4">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <FileUp className="w-5 h-5 mr-2 text-primary-600" />
            Upload New Document
          </h2>
          <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 md:items-end">
            <div className="w-full md:flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Document Title</label>
              <input 
                type="text" 
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                placeholder="e.g., Blood Test Results Q2"
                required
              />
            </div>
            <div className="w-full md:flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">File Attachment</label>
              <input 
                type="file" 
                onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-slate-300 rounded-lg outline-none cursor-pointer"
                required
              />
            </div>
            
            <div className="flex items-center pb-2 px-2 w-full md:w-auto">
              <input
                id="sensitive-toggle"
                type="checkbox"
                checked={isSensitive}
                onChange={(e) => setIsSensitive(e.target.checked)}
                className="w-4 h-4 text-primary-600 bg-slate-100 border-slate-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="sensitive-toggle" className="ml-2 text-sm font-medium text-slate-700 cursor-pointer select-none">
                Mark as Sensitive
              </label>
            </div>
            <button 
              type="submit" 
              disabled={isSaving}
              className="bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center w-full md:w-auto min-w-[120px] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Upload'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4 pl-6">Report Title</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date / Source</th>
                <th className="p-4">Privacy Level</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-slate-900 flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-slate-400" />
                    <span>{report.title}</span>
                  </td>
                  <td className="p-4 text-slate-600">{report.type}</td>
                  <td className="p-4">
                    <div className="text-slate-900">{report.date}</div>
                    <div className="text-xs text-slate-500">{report.hospital}</div>
                  </td>
                  <td className="p-4">
                    {report.isSensitive ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <Lock className="w-3 h-3" />
                        <span>Sensitive</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <Unlock className="w-3 h-3" />
                        <span>Standard Access</span>
                      </span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <button 
                      onClick={() => handleToggleSensitivity(report)}
                      className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors mr-4"
                    >
                      {report.isSensitive ? 'Make Public' : 'Mark Sensitive'}
                    </button>
                    <button 
                      onClick={() => handleDownload(report.filePath)}
                      className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors inline-flex items-center space-x-1"
                    >
                      <Download className="w-4 h-4" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
