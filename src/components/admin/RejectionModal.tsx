import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface RejectionModalProps {
  onReject: (reason: string) => void;
  onClose: () => void;
  loading: boolean;
}

export default function RejectionModal({ onReject, onClose, loading }: RejectionModalProps) {
  const { theme } = useTheme();
  const [rejectionReason, setRejectionReason] = useState('');

  const handleSubmit = () => {
    if (rejectionReason.trim()) {
      onReject(rejectionReason);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`max-w-md w-full rounded-2xl border ${
        theme === 'dark' 
          ? 'bg-dark-800 border-dark-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="p-6">
          <h3 className={`text-xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Reject Item
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Rejection Reason *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className={`w-full px-3 py-2 rounded border resize-none h-24 ${
                  theme === 'dark'
                    ? 'bg-dark-700 text-white border-dark-600'
                    : 'bg-white text-gray-900 border-gray-300'
                }`}
                placeholder="Please provide a reason for rejection..."
                required
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className={`px-4 py-2 rounded transition-colors ${
                  theme === 'dark'
                    ? 'bg-dark-600 text-gray-300 hover:bg-dark-500'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !rejectionReason.trim()}
                className="bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white px-4 py-2 rounded transition-all duration-200"
              >
                {loading ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}