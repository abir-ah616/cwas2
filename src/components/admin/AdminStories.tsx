import React, { useState } from 'react';
import { Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useStories } from '../../hooks/useStories';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import { formatNumber } from '../../lib/supabase';
import StoryEditModal from './StoryEditModal';
import ConfirmationModal from './ConfirmationModal';

interface AdminStoriesProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminStories({ showMessage }: AdminStoriesProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { stories, updateStory, deleteStory } = useStories();
  const [editingStory, setEditingStory] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'toggle-featured' | 'delete-story';
    story: any;
    isOpen: boolean;
  } | null>(null);

  const featuredStories = stories.filter(story => story.is_featured);

  const filteredStories = stories.filter(story =>
    story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    story.author?.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'most-viewed':
        return b.views - a.views;
      case 'least-viewed':
        return a.views - b.views;
      case 'alphabetical':
        return a.title.localeCompare(b.title);
      case 'newest':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const handleToggleFeaturedStory = async (story: any) => {
    setLoading(true);
    try {
      const { error } = await updateStory(story.id, {
        is_featured: !story.is_featured
      });

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', `Story ${story.is_featured ? 'removed from' : 'added to'} featured!`);
      }
    } catch (err) {
      showMessage('error', 'Failed to update story');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStory = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await deleteStory(id);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Story deleted successfully!');
      }
    } catch (err) {
      showMessage('error', 'Failed to delete story');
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
            Manage Stories ({featuredStories.length}/6 Featured)
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search stories..."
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
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 gap-4">
          {filteredStories.map((story) => (
            <div
              key={story.id}
              className={`p-4 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-dark-700 border-dark-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Story Info */}
                <div className="flex items-center space-x-4 flex-1">
                  <img
                    src={story.cover_image || 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400'}
                    alt={story.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold truncate ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {story.title}
                    </h3>
                    <p className={`text-sm truncate ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      by {story.author?.display_name}
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className={`text-xs ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {story.parts?.length || 0} parts
                      </span>
                      <span className={`text-xs ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {formatNumber(story.views)} views
                      </span>
                      {story.is_featured && (
                        <span className="text-xs bg-primary-500 text-white px-2 py-1 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setConfirmAction({
                      type: 'toggle-featured',
                      story,
                      isOpen: true
                    })}
                    disabled={!isAdmin || loading || (!story.is_featured && featuredStories.length >= 6)}
                    className={`p-2 rounded-lg transition-colors ${
                      !isAdmin
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : story.is_featured
                        ? 'bg-primary-500 text-white'
                        : !story.is_featured && featuredStories.length >= 6
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : theme === 'dark'
                        ? 'bg-dark-600 text-gray-400 hover:bg-primary-500/20'
                        : 'bg-gray-200 text-gray-600 hover:bg-primary-500/10'
                    }`}
                    title={
                      !isAdmin
                        ? 'Only administrators can toggle featured status'
                        : story.is_featured 
                        ? 'Remove from featured' 
                        : featuredStories.length >= 6 
                        ? 'Maximum 6 featured stories allowed'
                        : 'Add to featured'
                    }
                  >
                    {story.is_featured ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                  </button>
                  
                  <button
                    onClick={() => setEditingStory(story)}
                    className={`p-2 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'bg-dark-600 hover:bg-primary-500 text-gray-300 hover:text-white'
                        : 'bg-gray-200 hover:bg-primary-500 text-gray-700 hover:text-white'
                    }`}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => setConfirmAction({
                      type: 'delete-story',
                      story,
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
                    title={!isAdmin ? 'Only administrators can delete stories' : 'Delete story'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Story Modal */}
      {editingStory && (
        <StoryEditModal
          story={editingStory}
          onClose={() => setEditingStory(null)}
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
              handleToggleFeaturedStory(confirmAction.story);
            } else if (confirmAction.type === 'delete-story') {
              handleDeleteStory(confirmAction.story.id);
            }
          }}
          title={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.story.is_featured
                ? 'Remove from Featured'
                : 'Add to Featured'
              : 'Delete Story'
          }
          message={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.story.is_featured
                ? `Are you sure you want to remove "${confirmAction.story.title}" from featured stories?`
                : `Are you sure you want to add "${confirmAction.story.title}" to featured stories?`
              : `Are you sure you want to delete "${confirmAction.story.title}"? This action cannot be undone and will permanently remove the story and all its parts.`
          }
          confirmText={
            confirmAction.type === 'toggle-featured'
              ? confirmAction.story.is_featured
                ? 'Remove from Featured'
                : 'Add to Featured'
              : 'Delete Story'
          }
          type={confirmAction.type === 'delete-story' ? 'danger' : 'warning'}
          loading={loading}
        />
      )}
    </>
  );
}