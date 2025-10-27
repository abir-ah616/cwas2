import React, { useState } from 'react';
import { BookOpen, Users, Star, Award, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useStories } from '../../hooks/useStories';
import { useAuthors } from '../../hooks/useAuthors';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';
import { formatNumber } from '../../lib/supabase';
import ConfirmationModal from './ConfirmationModal';

interface AdminOverviewProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminOverview({ showMessage }: AdminOverviewProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { stories, updateStory, deleteStory } = useStories();
  const { authors } = useAuthors();
  const [loading, setLoading] = React.useState(false);

  const featuredStories = stories.filter(story => story.is_featured);
  const featuredAuthors = authors.filter(author => author.is_featured);
  const recentStories = stories.slice(0, 5);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'toggle-featured' | 'delete-story';
    story: any;
    isOpen: boolean;
  } | null>(null);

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
    <div className="space-y-8">
      <h2 className={`text-2xl font-bold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Dashboard Overview
      </h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-6 rounded-xl border ${
          theme === 'dark' 
            ? 'bg-dark-700 border-dark-600' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-primary-500/20">
              <BookOpen className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {stories.length}
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Total Stories
              </p>
            </div>
          </div>
        </div>

        <div className={`p-6 rounded-xl border ${
          theme === 'dark' 
            ? 'bg-dark-700 border-dark-600' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-primary-500/20">
              <Users className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {authors.length}
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Total Authors
              </p>
            </div>
          </div>
        </div>

        <div className={`p-6 rounded-xl border ${
          theme === 'dark' 
            ? 'bg-dark-700 border-dark-600' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-primary-500/20">
              <Star className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {featuredStories.length}/6
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Featured Stories
              </p>
            </div>
          </div>
        </div>

        <div className={`p-6 rounded-xl border ${
          theme === 'dark' 
            ? 'bg-dark-700 border-dark-600' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-primary-500/20">
              <Award className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <p className={`text-2xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {featuredAuthors.length}/8
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Featured Authors
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Stories */}
      <div>
        <h3 className={`text-xl font-semibold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Recent Stories
        </h3>
        
        <div className="space-y-3">
          {recentStories.map((story) => (
            <div
              key={story.id}
              className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                theme === 'dark' 
                  ? 'bg-dark-700 border-dark-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center space-x-4">
                <img
                  src={story.cover_image || 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400'}
                  alt={story.title}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div>
                  <h4 className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {story.title}
                  </h4>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    by {story.author?.display_name} • {formatNumber(story.views)} views
                  </p>
                </div>
              </div>
              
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
          ))}
        </div>
      </div>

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
    </div>
  );
}