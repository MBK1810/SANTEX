import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  warningText?: string;
}

export const DeleteAccountModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onConfirm,
  title = "Delete Account",
  warningText = "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
}) => {
  const [confirmationText, setConfirmationText] = useState('');
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3 text-red-600">
            <div className="bg-red-50 p-2 rounded-full">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">{title}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-sm text-slate-600 mb-6">
            {warningText}
          </p>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Please type <strong>DELETE MY ACCOUNT</strong> to confirm.
            </label>
            <input 
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="DELETE MY ACCOUNT"
            />
          </div>
        </div>

        <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-end space-x-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            disabled={confirmationText !== 'DELETE MY ACCOUNT'}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};
