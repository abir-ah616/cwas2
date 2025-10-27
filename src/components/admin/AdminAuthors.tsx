import React, { useState } from 'react';
import { Edit, Trash2, Star } from 'lucide-react';
import { useAuthors } from '../../hooks/useAuthors';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import { formatNumber } from '../../lib/supabase';
import AuthorEditModal from './AuthorEditModal';
import ConfirmationModal from './ConfirmationModal';

interface AdminAuthorsProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminAuthors({ showMessage }: AdminAuthorsProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { authors, updateAuthor, deleteAuthor } = useAuthors();
  const [editingAuthor, setEditingAuthor] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'toggle-featured' | 'delete-author';
    author: any;
    isOpen: boolean;
  } | null>(null);

  const featuredAuthors = authors.filter(author => author.is_featured);

  const filteredAuthors = authors.filter(author =>
    author.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    author.username.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'most-viewed':
        return b.total_reads - a.total_reads;
      case 'least-viewed':
        return a.total_reads - b.total_reads;
      case 'most-stories':
        return b.story_count - a.story_count;
      case 'alphabetical':
        return a.display_name.localeCompare(b.display_name);
      case 'newest':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const handleToggleFeaturedAuthor = async (author: any) => {
    setLoading(true);
    try {
      const { error } = await updateAuthor(author.id, {
        is_featured: !author.is_featured
      });

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', `Author ${author.is_featured ? 'removed from' : 'added to'} featured!`);
      }
    } catch (err) {
      showMessage('error', 'Failed to update author');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAuthor = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await deleteAuthor(id);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Author deleted successfully!');
      }
    } catch (err) {
      showMessage('error', 'Failed to delete author');
    } finally {
      setLoading(false);
    }
    
    setConfirmAction(null);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className={`text-2xl font-bold ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Manage Authors ({featuredAuthors.length}/8 Featured)
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
            />
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white border-dark-600'
                  : 'bg-white text-gray-900 border-gray-300'
              }`}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="most-viewed">Most Viewed</option>
              <option value="least-viewed">Least Viewed</option>
              <option value="most-stories">Most Stories</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Authors Grid */}
        <div className="grid grid-cols-1 gap-4">
          {filteredAuthors.map((author) => (
            <div
              key={author.id}
              className={`p-4 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-dark-700 border-dark-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={author.avatar || 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150'}
                    alt={author.display_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {author.display_name}
                    </h3>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      @{author.username}
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className={`text-xs ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {author.story_count} stories
                      </span>
                      <span className={`text-xs ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {formatNumber(author.total_reads)} reads
                      </span>
                      {author.is_featured && (
                        <span className="text-xs bg-primary-500 text-white px-2 py-1 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setConfirmAction({
                      type: 'toggle-featured',
                      author,
                      isOpen: true
                    })}
                    disabled={!isAdmin || loading || (!author.is_featured && featuredAuthors.length >= 8)}
                    className={`p-2 rounded-lg transition-colors ${
                      !isAdmin
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : author.is_featured
                        ? 'bg-primary-500 text-white'
                        : !author.is_featured && featuredAuthors.length >= 8
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : theme === 'dark'
                        ? 'bg-dark-600 text-gray-400 hover:bg-primary-500/20'
                        : 'bg-gray-200 text-gray-600 hover:bg-primary-500/10'
                    }`}
                    title={
                      !isAdmin
                        ? 'Only administrators can toggle featured status'
                        : author.is_featured 
                        ? 'Remove from featured' 
                        : featuredAuthors.length >= 8 
                        ? 'Maximum 8 featured authors allowed'
                        : 'Add to featured'
                    }
                  >
                    {author.is_featured ? <Star className="w-4 h-4" /> : <Star className="w-4 h-4 opacity-50" />}
                  </button>
                  
                  {isAdmin && (
                    <button
                      onClick={() => setEditingAuthor(author)}
                      className={`p-2 rounded-lg transition-colors ${
                        theme === 'dark'
                          ? 'bg-dark-600 hover:bg-primary-500 text-gray-300 hover:text-white'
                          : 'bg-gray-200 hover:bg-primary-500 text-gray-700 hover:text-white'
                      }`}
                      title="Edit author"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => setConfirmAction({
                      type: 'delete-author',
                      author,
                      isOpen: true
                    })}
                    disabled={!isAdmin}
                    className={`p-2 rounded-lg transition-colors ${
                      !isAdmin
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : theme === 'dark'
                        ? 'bg-dark-600 hover:bg-red-500 text-gray-300 hover:text-white'
                        : 'bg-gray-200 hover:bg-red-500 text-gray-700 hover:text-white'
                    }`}
                    title={!isAdmin ? 'Only administrators can delete authors' : 'Delete author'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Author Modal */}
      {editingAuthor && (
        <AuthorEditModal
          author={editingAuthor}
          onClose={() => setEditingAuthor(null)}
          showMessage={showMessage}
        />
      )}

      {/* Confirmation Modals */}
      {confirmAction && (
        <ConfirmationModal
          isOpen={confirmAction.isOpen}
          onClose={() => setConfirmAction(null)}
          onConfirm={() => {
            if (confirmAction.type === 'toggle-featured') {
              handleToggleFeaturedAuthor(confirmAction.author);
            } else if (confirmAction.type === 'delete-author') {
              handleDeleteAuthor(confirmAction.author.id);
            }
          }}
          title={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.author.is_featured
                ? 'Remove from Featured'
                : 'Add to Featured'
              : 'Delete Author'
          }
          message={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.author.is_featured
                ? `Are you sure you want to remove "${confirmAction.author.display_name}" from featured authors?`
                : `Are you sure you want to add "${confirmAction.author.display_name}" to featured authors?`
              : `Are you sure you want to delete author "${confirmAction.author.display_name}"? This action cannot be undone and will permanently remove the author and all their stories.`
          }
          confirmText={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.author.is_featured
                ? 'Remove from Featured'
                : 'Add to Featured'
              : 'Delete Author'
          }
          type={confirmAction.type === 'delete-author' ? 'danger' : 'warning'}
          loading={loading}
        />
      )}
    </>
  );
}