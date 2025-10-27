import React, { useState } from 'react';
import { X, Facebook, Youtube } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAuthors } from '../../hooks/useAuthors';
import { useTheme } from '../../contexts/ThemeContext';
import ImageUpload from '../ImageUpload';

interface AuthorEditModalProps {
  author: any;
  onClose: () => void;
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AuthorEditModal({ author, onClose, showMessage }: AuthorEditModalProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { updateAuthor } = useAuthors();
  const [loading, setLoading] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(author);

  const featuredAuthors = []; // This would come from useAuthors hook

  const handleUpdateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await updateAuthor(editingAuthor.id, editingAuthor);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Author updated successfully!');
        onClose();
      }
    } catch (err) {
      showMessage('error', 'Failed to update author');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border ${
        theme === 'dark' 
          ? 'bg-dark-800 border-dark-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Edit Author
            </h3>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'hover:bg-dark-700 text-gray-400'
                  : 'hover:bg-gray-100 text-gray-600'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUpdateAuthor} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Display Name
                </label>
                <input
                  type="text"
                  value={editingAuthor.display_name}
                  onChange={(e) => setEditingAuthor({ ...editingAuthor, display_name: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${
                    theme === 'dark'
                      ? 'bg-dark-700 text-white border-dark-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Username
                </label>
                <input
                  type="text"
                  value={editingAuthor.username}
                  onChange={(e) => setEditingAuthor({ ...editingAuthor, username: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${
                    theme === 'dark'
                      ? 'bg-dark-700 text-white border-dark-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Bio
              </label>
              <textarea
                value={editingAuthor.bio || ''}
                onChange={(e) => setEditingAuthor({ ...editingAuthor, bio: e.target.value })}
                className={`w-full px-3 py-2 rounded border resize-none h-24 ${
                  theme === 'dark'
                    ? 'bg-dark-700 text-white border-dark-600'
                    : 'bg-white text-gray-900 border-gray-300'
                }`}
              />
            </div>

            <ImageUpload
              currentImage={editingAuthor.avatar || ''}
              onImageChange={(url) => setEditingAuthor({ ...editingAuthor, avatar: url })}
              folder="authors"
              label="Avatar"
            />

            {/* Social Media Fields */}
            <div className="space-y-4">
              <h4 className={`text-lg font-semibold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Social Media (Optional)
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    <Facebook className="w-4 h-4 inline mr-2" />
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={editingAuthor.facebook_url || ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, facebook_url: e.target.value })}
                    className={`w-full px-3 py-2 rounded border ${
                      theme === 'dark'
                        ? 'bg-dark-700 text-white border-dark-600'
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                    placeholder="https://facebook.com/username"
                  />
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    <Youtube className="w-4 h-4 inline mr-2" />
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    value={editingAuthor.youtube_url || ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, youtube_url: e.target.value })}
                    className={`w-full px-3 py-2 rounded border ${
                      theme === 'dark'
                        ? 'bg-dark-700 text-white border-dark-600'
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                    placeholder="https://youtube.com/channel/..."
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-author-featured"
                checked={editingAuthor.is_featured || false}
                onChange={(e) => setEditingAuthor({ ...editingAuthor, is_featured: e.target.checked })}
                disabled={(!isAdmin) || (!editingAuthor.is_featured && featuredAuthors.length >= 8)}
                className="rounded"
              />
              <label htmlFor="edit-author-featured" className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                Featured Author {!isAdmin ? '(Admin only)' : !editingAuthor.is_featured && featuredAuthors.length >= 8 ? '(Max 8 reached)' : ''}
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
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
                type="submit"
                disabled={loading}
                className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white px-4 py-2 rounded transition-all duration-200"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}