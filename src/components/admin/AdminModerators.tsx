import React, { useState } from 'react';
import { ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { useModerators } from '../../hooks/useModerators';
import { useTheme } from '../../contexts/ThemeContext';
import ConfirmationModal from './ConfirmationModal';

interface AdminModeratorsProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

interface ModeratorFormData {
  email: string;
  password: string;
  display_name: string;
}

export default function AdminModerators({ showMessage }: AdminModeratorsProps) {
  const { theme } = useTheme();
  const { moderators, createModerator, updateModerator, deleteModerator } = useModerators();
  const [loading, setLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete-moderator';
    moderator: any;
    isOpen: boolean;
  } | null>(null);

  const [moderatorForm, setModeratorForm] = useState<ModeratorFormData>({
    email: '',
    password: '',
    display_name: ''
  });

  const handleCreateModerator = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await createModerator(moderatorForm);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Moderator created successfully!');
        setModeratorForm({
          email: '',
          password: '',
          display_name: ''
        });
      }
    } catch (err) {
      showMessage('error', 'Failed to create moderator');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteModerator = async (id: string, displayName: string) => {
    setLoading(true);
    try {
      const { error } = await deleteModerator(id);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Moderator deleted successfully!');
      }
    } catch (err) {
      showMessage('error', 'Failed to delete moderator');
    } finally {
      setLoading(false);
    }
    
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Manage Moderators
      </h2>

      {/* Create Moderator Form */}
      <div className={`rounded-xl p-6 border ${
        theme === 'dark' 
          ? 'bg-dark-700 border-dark-600' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <h3 className={`text-lg font-semibold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Create New Moderator
        </h3>
        
        <form onSubmit={handleCreateModerator} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="email"
              placeholder="Email"
              value={moderatorForm.email}
              onChange={(e) => setModeratorForm({ ...moderatorForm, email: e.target.value })}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-600 text-white placeholder-gray-400 border-dark-500'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={moderatorForm.password}
              onChange={(e) => setModeratorForm({ ...moderatorForm, password: e.target.value })}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-600 text-white placeholder-gray-400 border-dark-500'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              required
            />
            <input
              type="text"
              placeholder="Display Name"
              value={moderatorForm.display_name}
              onChange={(e) => setModeratorForm({ ...moderatorForm, display_name: e.target.value })}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-600 text-white placeholder-gray-400 border-dark-500'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-medium px-6 py-2 rounded-lg transition-all duration-200"
          >
            {loading ? 'Creating...' : 'Create Moderator'}
          </button>
        </form>
      </div>

      {/* Moderators List */}
      <div className="grid grid-cols-1 gap-4">
        {moderators.map((moderator) => (
          <div
            key={moderator.id}
            className={`p-4 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-dark-700 border-dark-600' 
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {moderator.display_name}
                </h3>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {moderator.email}
                </p>
                <p className={`text-xs ${
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  Created: {new Date(moderator.created_at).toLocaleDateString()}
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded ${
                  moderator.is_active
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {moderator.is_active ? 'Active' : 'Inactive'}
                </span>
                
                <button
                  onClick={() => updateModerator(moderator.id, { is_active: !moderator.is_active })}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-dark-600 hover:bg-primary-500 text-gray-300 hover:text-white'
                      : 'bg-gray-200 hover:bg-primary-500 text-gray-700 hover:text-white'
                  }`}
                >
                  {moderator.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                </button>
                
                <button
                  onClick={() => setConfirmAction({
                    type: 'delete-moderator',
                    moderator,
                    isOpen: true
                  })}
                  disabled={loading}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'bg-dark-600 hover:bg-red-500 text-gray-300 hover:text-white'
                      : 'bg-gray-200 hover:bg-red-500 text-gray-700 hover:text-white'
                  }`}
                  title="Delete moderator"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmAction && (
        <ConfirmationModal
          isOpen={confirmAction.isOpen}
          onClose={() => setConfirmAction(null)}
          onConfirm={() => handleDeleteModerator(confirmAction.moderator.id, confirmAction.moderator.display_name)}
          title="Delete Moderator"
          message={`Are you sure you want to delete moderator "${confirmAction.moderator.display_name}"? This action cannot be undone and will permanently remove their access.`}
          confirmText="Delete Moderator"
          cancelText="Cancel"
          type="danger"
          loading={loading}
        />
      )}
    </div>
  );
}