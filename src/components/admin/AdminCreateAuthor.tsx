import React, { useState } from 'react';
import { Save, Facebook, Youtube } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAuthors } from '../../hooks/useAuthors';
import { useModerators } from '../../hooks/useModerators';
import { useTheme } from '../../contexts/ThemeContext';
import ImageUpload from '../ImageUpload';

interface AdminCreateAuthorProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
  onSuccess: () => void;
}

interface AuthorFormData {
  username: string;
  display_name: string;
  bio: string;
  avatar: string;
  facebook_url: string;
  youtube_url: string;
}

export default function AdminCreateAuthor({ showMessage, onSuccess }: AdminCreateAuthorProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { createAuthor } = useAuthors();
  const { createPendingAuthor } = useModerators();
  const [loading, setLoading] = useState(false);

  const [authorForm, setAuthorForm] = useState<AuthorFormData>({
    username: '',
    display_name: '',
    bio: '',
    avatar: '',
    facebook_url: '',
    youtube_url: ''
  });

  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let error;
      
      if (isAdmin) {
        // Admin can create authors directly
        const result = await createAuthor(authorForm);
        error = result.error;
      } else {
        // Moderator creates pending author
        const result = await createPendingAuthor(authorForm);
        error = result.error;
      }

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', isAdmin ? 'Author created successfully!' : 'Author submitted for approval!');
        setAuthorForm({
          username: '',
          display_name: '',
          bio: '',
          avatar: '',
          facebook_url: '',
          youtube_url: ''
        });
        onSuccess();
      }
    } catch (err) {
      showMessage('error', 'Failed to create author');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Create New Author
      </h2>
      
      <form onSubmit={handleCreateAuthor} className="space-y-6 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Display Name *
            </label>
            <input
              type="text"
              required
              value={authorForm.display_name}
              onChange={(e) => setAuthorForm({ ...authorForm, display_name: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              placeholder="Author's display name"
            />
          </div>
          
          <div>
            <label className={`block font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Username *
            </label>
            <input
              type="text"
              required
              value={authorForm.username}
              onChange={(e) => setAuthorForm({ ...authorForm, username: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              placeholder="username"
            />
          </div>
        </div>

        <div>
          <label className={`block font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Bio
          </label>
          <textarea
            value={authorForm.bio}
            onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 resize-none h-24 ${
              theme === 'dark'
                ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
            }`}
            placeholder="Author's bio..."
          />
        </div>

        <ImageUpload
          currentImage={authorForm.avatar}
          onImageChange={(url) => setAuthorForm({ ...authorForm, avatar: url })}
          folder="authors"
          label="Avatar"
        />

        {/* Social Media Fields */}
        <div className="space-y-4">
          <h3 className={`text-lg font-semibold ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Social Media (Optional)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Facebook className="w-4 h-4 inline mr-2" />
                Facebook URL
              </label>
              <input
                type="url"
                value={authorForm.facebook_url}
                onChange={(e) => setAuthorForm({ ...authorForm, facebook_url: e.target.value })}
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                  theme === 'dark'
                    ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                    : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
                }`}
                placeholder="https://facebook.com/username"
              />
            </div>
            
            <div>
              <label className={`block font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Youtube className="w-4 h-4 inline mr-2" />
                YouTube URL
              </label>
              <input
                type="url"
                value={authorForm.youtube_url}
                onChange={(e) => setAuthorForm({ ...authorForm, youtube_url: e.target.value })}
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                  theme === 'dark'
                    ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                    : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
                }`}
                placeholder="https://youtube.com/channel/..."
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => setAuthorForm({
              username: '',
              display_name: '',
              bio: '',
              avatar: '',
              facebook_url: '',
              youtube_url: ''
            })}
            className={`px-6 py-3 rounded-lg transition-colors ${
              theme === 'dark'
                ? 'bg-dark-600 text-gray-300 hover:bg-dark-500'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Creating...' : 'Create Author'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}