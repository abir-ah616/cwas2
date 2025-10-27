import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useModerators } from '../../hooks/useModerators';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import ConfirmationModal from './ConfirmationModal';

interface AdminAuditLogsProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminAuditLogs({ showMessage }: AdminAuditLogsProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { auditLogs, clearAuditLogs } = useModerators();
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const toggleLogExpansion = (id: string) => {
    setExpandedLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getActionColor = (action: string) => {
    if (action.includes('CREATE') || action.includes('APPROVE')) {
      return 'bg-green-500/20 text-green-400';
    } else if (action.includes('DELETE') || action.includes('REJECT')) {
      return 'bg-red-500/20 text-red-400';
    } else if (action.includes('UPDATE')) {
      return 'bg-blue-500/20 text-blue-400';
    }
    return 'bg-gray-500/20 text-gray-400';
  };

  const handleClearAuditLogs = async () => {
    setLoading(true);
    try {
      const { error } = await clearAuditLogs();
      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'All audit logs cleared successfully!');
      }
    } catch (err) {
      showMessage('error', 'Failed to clear audit logs');
    } finally {
      setLoading(false);
    }
    
    setShowClearConfirm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-bold ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Audit Logs ({auditLogs.length})
        </h2>
        
        {isAdmin && auditLogs.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            disabled={loading}
            className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200"
          >
            <Trash2 className="w-4 h-4" />
            <span>{loading ? 'Clearing...' : 'Clear All Logs'}</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {auditLogs.map((log) => (
          <div
            key={log.id}
            className={`p-4 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-dark-700 border-dark-600' 
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    log.user_type === 'admin'
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {log.user_type}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded ${
                    theme === 'dark' ? 'bg-dark-600 text-gray-300' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {log.resource_type}
                  </span>
                </div>
                
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {log.user_email}
                  </span>
                  <span className={`text-xs ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                  }`}>
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
                
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {log.resource_id && `Resource ID: ${log.resource_id.slice(0, 8)}...`}
                  {log.ip_address && ` • IP: ${log.ip_address}`}
                </p>
              </div>
              
              {/* Show details button if there's old_data or new_data */}
              {(log.old_data || log.new_data) && (
                <button
                  onClick={() => toggleLogExpansion(log.id)}
                  className={`text-xs px-3 py-1 rounded transition-colors ${
                    theme === 'dark' 
                      ? 'bg-dark-600 text-gray-300 hover:bg-dark-500' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {expandedLogs.has(log.id) ? 'Hide Details' : 'Show Details'}
                </button>
              )}
            </div>
            
            {/* Expanded Details */}
            {expandedLogs.has(log.id) && (log.old_data || log.new_data) && (
              <div className={`mt-3 pt-3 border-t space-y-3 ${
                theme === 'dark' ? 'border-dark-600' : 'border-gray-200'
              }`}>
                {log.old_data && (
                  <div>
                    <h5 className={`text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-red-400' : 'text-red-600'
                    }`}>
                      Previous Data:
                    </h5>
                    <pre className={`text-xs p-3 rounded border overflow-x-auto ${
                      theme === 'dark' 
                        ? 'bg-dark-800 border-dark-600 text-gray-300' 
                        : 'bg-gray-100 border-gray-200 text-gray-700'
                    }`}>
                      {JSON.stringify(log.old_data, null, 2)}
                    </pre>
                  </div>
                )}
                
                {log.new_data && (
                  <div>
                    <h5 className={`text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-600'
                    }`}>
                      New Data:
                    </h5>
                    <pre className={`text-xs p-3 rounded border overflow-x-auto ${
                      theme === 'dark' 
                        ? 'bg-dark-800 border-dark-600 text-gray-300' 
                        : 'bg-gray-100 border-gray-200 text-gray-700'
                    }`}>
                      {JSON.stringify(log.new_data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Clear Confirmation Modal */}
      <ConfirmationModal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={handleClearAuditLogs}
        title="Clear All Audit Logs"
        message={`Are you sure you want to clear all ${auditLogs.length} audit log entries? This action cannot be undone and will permanently remove all audit history.`}
        confirmText="Clear All Logs"
        cancelText="Cancel"
        type="danger"
        loading={loading}
      />
    </div>
  );
}