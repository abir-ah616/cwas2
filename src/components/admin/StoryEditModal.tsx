import React, { useState } from 'react';
import { X, Save, Plus, ChevronDown, ChevronUp, Trash2, Bold, Italic, Quote, Type, Lightbulb } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStories } from '../../hooks/useStories';
import { useModerators } from '../../hooks/useModerators';
import { useAuthors } from '../../hooks/useAuthors';
import { useTheme } from '../../contexts/ThemeContext';
import ImageUpload from '../ImageUpload';
import ConfirmationModal from './ConfirmationModal';

interface StoryEditModalProps {
  story: any;
  onClose: () => void;
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function StoryEditModal({ story, onClose, showMessage }: StoryEditModalProps) {
  const { theme } = useTheme();
  const { isAdmin, isModerator } = useAuth();
  const { updateStory, createStoryPart, updateStoryPart, deleteStoryPart, fetchStories } = useStories();
  const { createPendingStoryPart } = useModerators();
  const { authors } = useAuthors();
  const [loading, setLoading] = useState(false);
  const [editingStory, setEditingStory] = useState(story);
  const [expandedParts, setExpandedParts] = useState<Set<number>>(new Set());
  const [editingParts, setEditingParts] = useState<{ [key: string]: { title: string; content: string } }>({});
  const [newParts, setNewParts] = useState<{ [key: string]: { title: string; content: string; part_number: number } }>({});
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete-part' | 'save-changes';
    partId?: string;
    partTitle?: string;
    isOpen: boolean;
  } | null>(null);

  const featuredStories = []; // This would come from useStories hook

  // Text formatting functions
  const insertFormatting = (format: string, textarea: HTMLTextAreaElement) => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    let replacement = '';

    switch (format) {
      case 'bold':
        replacement = selectedText ? `**${selectedText}**` : '**Bold Text**';
        break;
      case 'italic':
        replacement = selectedText ? `*${selectedText}*` : '*Italic Text*';
        break;
      case 'light':
        replacement = selectedText ? `~${selectedText}~` : '~Light Text~';
        break;
      case 'quote':
        replacement = selectedText ? `> ${selectedText}` : '> Quote Text';
        break;
      case 'heading':
        replacement = selectedText ? `# ${selectedText}` : '# Heading Text';
        break;
    }

    const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    textarea.value = newValue;
    
    // Update the form state
    const event = new Event('input', { bubbles: true });
    textarea.dispatchEvent(event);
    
    // Set cursor position
    const newCursorPos = start + replacement.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
  };

  const togglePartExpansion = (index: number) => {
    setExpandedParts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleUpdateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Save any unsaved parts first
      for (const [partId, partData] of Object.entries(editingParts)) {
        await updateStoryPart(partId, partData);
      }

      const { error } = await updateStory(editingStory.id, {
        title: editingStory.title,
        slug: editingStory.slug,
        author_id: editingStory.author_id,
        cover_image: editingStory.cover_image,
        is_featured: editingStory.is_featured
      });

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Story updated successfully!');
        onClose();
      }
    } catch (err) {
      showMessage('error', 'Failed to update story');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPart = async (storyId: string) => {
    const newPartNumber = (editingStory.parts?.length || 0) + 1;
    const tempId = `temp-${Date.now()}`;
    
    // For moderators, create a temporary part that needs to be saved
    if (isModerator) {
      setNewParts(prev => ({
        ...prev,
        [tempId]: {
          title: `পর্ব ${newPartNumber}`,
          content: '',
          part_number: newPartNumber
        }
      }));
      
      // Expand the new part
      setExpandedParts(prev => new Set([...prev, -newPartNumber])); // Use negative for temp parts
    } else {
      // Admin can create parts directly
      setLoading(true);
      try {
        const { data, error } = await createStoryPart(storyId, {
          title: `পর্ব ${newPartNumber}`,
          content: '',
          part_number: newPartNumber
        });

        if (error) {
          showMessage('error', error);
        } else {
          showMessage('success', 'Part added successfully!');
          
          const newPart = {
            id: data.id,
            story_id: storyId,
            part_number: newPartNumber,
            title: `পর্ব ${newPartNumber}`,
            content: '',
            published_date: data.published_date,
            views: 0,
            created_at: data.created_at,
            updated_at: data.updated_at
          };

          setEditingStory(prev => ({
            ...prev,
            parts: [...(prev.parts || []), newPart]
          }));

          setExpandedParts(prev => new Set([...prev, newPartNumber - 1]));
          fetchStories();
        }
      } catch (err) {
        showMessage('error', 'Failed to add part');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSavePart = async (partId: string, updates: any, isNewPart = false) => {
    setLoading(true);
    try {
      let error;
      
      if (isNewPart && isModerator) {
        // Moderator saving new part - send for approval
        const result = await createPendingStoryPart({
          live_story_id: editingStory.id,
          part_number: updates.part_number,
          title: updates.title,
          content: updates.content
        });
        error = result.error;
        
        if (!error) {
          // Remove from new parts
          setNewParts(prev => {
            const newState = { ...prev };
            delete newState[partId];
            return newState;
          });
          showMessage('success', 'Part submitted for approval!');
        }
      } else if (isAdmin) {
        // Admin can update parts directly
        const result = await updateStoryPart(partId, updates);
        error = result.error;
        
        if (!error) {
          setEditingStory(prev => ({
            ...prev,
            parts: prev.parts?.map(part => 
              part.id === partId ? { ...part, ...updates } : part
            )
          }));
          
          setEditingParts(prev => {
            const newState = { ...prev };
            delete newState[partId];
            return newState;
          });
          
          showMessage('success', 'Part saved successfully!');
          fetchStories();
        }
      } else {
        // Moderators cannot edit existing parts
        showMessage('error', 'Moderators cannot edit existing parts');
        return;
      }

      if (error) {
        showMessage('error', error);
      }
    } catch (err) {
      showMessage('error', 'Failed to save part');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelNewPart = (tempId: string) => {
    setNewParts(prev => {
      const newState = { ...prev };
      delete newState[tempId];
      return newState;
    });
    
    // Remove from expanded parts
    const partNumber = newParts[tempId]?.part_number;
    if (partNumber) {
      setExpandedParts(prev => {
        const newSet = new Set(prev);
        newSet.delete(-partNumber);
        return newSet;
      });
    }
  };

  const handleDeletePart = async (partId: string) => {
    if (!isAdmin) {
      showMessage('error', 'Only administrators can delete parts');
      return;
    }

    setLoading(true);
    try {
      const { error } = await deleteStoryPart(partId);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Part deleted successfully!');
        
        // Immediately update the editing story
        setEditingStory(prev => ({
          ...prev,
          parts: prev.parts?.filter(part => part.id !== partId)
        }));

        // Remove from editing parts if it was being edited
        setEditingParts(prev => {
          const newState = { ...prev };
          delete newState[partId];
          return newState;
        });
        
        // Refresh stories in background
        fetchStories();
      }
    } catch (err) {
      showMessage('error', 'Failed to delete part');
    } finally {
      setLoading(false);
    }
    
    setConfirmAction(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border ${
        theme === 'dark' 
          ? 'bg-dark-800 border-dark-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Edit Story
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

          <form onSubmit={handleUpdateStory} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Title
                </label>
                <input
                  type="text"
                  value={editingStory.title}
                  onChange={(e) => setEditingStory({ ...editingStory, title: e.target.value })}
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
                  Slug
                </label>
                <input
                  type="text"
                  value={editingStory.slug}
                  onChange={(e) => setEditingStory({ ...editingStory, slug: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${
                    theme === 'dark'
                      ? 'bg-dark-700 text-white border-dark-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Author
                </label>
                <select
                  value={editingStory.author_id}
                  onChange={(e) => setEditingStory({ ...editingStory, author_id: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${
                    theme === 'dark'
                      ? 'bg-dark-700 text-white border-dark-600'
                      : 'bg-white text-gray-900 border-gray-300'
                  }`}
                >
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.display_name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <ImageUpload
                  currentImage={editingStory.cover_image || ''}
                  onImageChange={(url) => setEditingStory({ ...editingStory, cover_image: url })}
                  folder="stories"
                  label="Cover Image"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-featured"
                checked={editingStory.is_featured}
                onChange={(e) => setEditingStory({ ...editingStory, is_featured: e.target.checked })}
                disabled={(!isAdmin) || (!editingStory.is_featured && featuredStories.length >= 6)}
                className="rounded"
              />
              <label htmlFor="edit-featured" className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                Featured Story {!isAdmin ? '(Admin only)' : !editingStory.is_featured && featuredStories.length >= 6 ? '(Max 6 reached)' : ''}
              </label>
            </div>

            {/* Story Parts Management */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className={`font-medium ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Story Parts ({editingStory.parts?.length || 0})
                </h4>
                <button
                  type="button"
                  onClick={() => handleAddPart(editingStory.id)}
                  className="flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white text-sm px-4 py-2 rounded-lg transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Part</span>
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {editingStory.parts?.map((part: any, index: number) => {
                  const editingPart = editingParts[part.id];
                  const hasUnsavedChanges = editingPart && (
                    editingPart.title !== part.title || 
                    editingPart.content !== part.content
                  );
                  const canEdit = isAdmin; // Only admins can edit existing parts

                  return (
                    <div
                      key={part.id}
                      className={`border rounded-lg ${
                        theme === 'dark' ? 'border-dark-600' : 'border-gray-300'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between p-3 cursor-pointer ${
                          theme === 'dark' ? 'bg-dark-700' : 'bg-gray-50'
                        }`}
                        onClick={() => togglePartExpansion(index)}
                      >
                        <div className="flex items-center space-x-3">
                          <span className={`text-sm font-medium ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            Part {part.part_number}
                          </span>
                          <h5 className={`font-medium ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {editingPart?.title || part.title}
                          </h5>
                          {hasUnsavedChanges && (
                            <span className="text-xs bg-yellow-500 text-white px-2 py-1 rounded">
                              Unsaved
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmAction({
                                type: 'delete-part',
                                partId: part.id,
                                partTitle: part.title,
                                isOpen: true
                              });
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {expandedParts.has(index) ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </div>
                      </div>

                      {expandedParts.has(index) && (
                        <div className="p-4 space-y-4">
                          <div>
                            <label className={`block text-sm font-medium mb-2 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              Part Title
                            </label>
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={editingPart?.title || part.title}
                              onChange={(e) => {
                                if (!canEdit) return;
                                setEditingParts(prev => ({
                                  ...prev,
                                  [part.id]: {
                                    title: e.target.value,
                                    content: editingPart?.content || part.content
                                  }
                                }));
                              }}
                              className={`w-full px-3 py-2 rounded border ${
                                theme === 'dark'
                                  ? 'bg-dark-600 text-white border-dark-500'
                                  : 'bg-white text-gray-900 border-gray-300'
                              }`}
                            />
                          </div>

                          <div>
                            <label className={`block text-sm font-medium mb-2 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              Content
                            </label>
                            
                            {/* Formatting Toolbar */}
                            <div className={`flex flex-wrap gap-2 p-2 border rounded-t-lg ${
                              theme === 'dark' ? 'bg-dark-600 border-dark-500' : 'bg-gray-50 border-gray-300'
                            }`}>
                              <button
                                type="button"
                                onClick={() => {
                                  const textarea = document.getElementById(`edit-content-${index}`) as HTMLTextAreaElement;
                                  if (textarea) insertFormatting('bold', textarea);
                                }}
                                className={`p-2 rounded transition-colors ${
                                  theme === 'dark'
                                    ? 'hover:bg-dark-500 text-gray-300'
                                    : 'hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Bold (**text**)"
                              >
                                <Bold className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const textarea = document.getElementById(`edit-content-${index}`) as HTMLTextAreaElement;
                                  if (textarea) insertFormatting('italic', textarea);
                                }}
                                className={`p-2 rounded transition-colors ${
                                  theme === 'dark'
                                    ? 'hover:bg-dark-500 text-gray-300'
                                    : 'hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Italic (*text*)"
                              >
                                <Italic className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const textarea = document.getElementById(`edit-content-${index}`) as HTMLTextAreaElement;
                                  if (textarea) insertFormatting('light', textarea);
                                }}
                                className={`p-2 rounded transition-colors ${
                                  theme === 'dark'
                                    ? 'hover:bg-dark-500 text-gray-300'
                                    : 'hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Light Text (~text~)"
                              >
                                <Lightbulb className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const textarea = document.getElementById(`edit-content-${index}`) as HTMLTextAreaElement;
                                  if (textarea) insertFormatting('quote', textarea);
                                }}
                                className={`p-2 rounded transition-colors ${
                                  theme === 'dark'
                                    ? 'hover:bg-dark-500 text-gray-300'
                                    : 'hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Quote (> text)"
                              >
                                <Quote className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const textarea = document.getElementById(`edit-content-${index}`) as HTMLTextAreaElement;
                                  if (textarea) insertFormatting('heading', textarea);
                                }}
                                className={`p-2 rounded transition-colors ${
                                  theme === 'dark'
                                    ? 'hover:bg-dark-500 text-gray-300'
                                    : 'hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Heading (# text)"
                              >
                                <Type className="w-4 h-4" />
                              </button>
                            </div>

                            <textarea
                              id={`edit-content-${index}`}
                              disabled={!canEdit}
                              value={editingPart?.content || part.content}
                              onChange={(e) => {
                                if (!canEdit) return;
                                setEditingParts(prev => ({
                                  ...prev,
                                  [part.id]: {
                                    title: editingPart?.title || part.title,
                                    content: e.target.value
                                  }
                                }));
                              }}
                              className={`w-full px-3 py-2 rounded-b-lg border-t-0 border resize-none h-48 ${
                                theme === 'dark'
                                  ? 'bg-dark-600 text-white border-dark-500'
                                  : 'bg-white text-gray-900 border-gray-300'
                              }`}
                            />
                          </div>

                          {/* Save/Discard buttons for individual parts */}
                          {hasUnsavedChanges && canEdit && (
                            <div className="flex space-x-2">
                              <button
                                type="button"
                                onClick={() => setConfirmAction({
                                  type: 'save-changes',
                                  partId: part.id,
                                  isOpen: true
                                })}
                                className="bg-primary-500 hover:bg-primary-600 text-white text-sm px-4 py-2 rounded"
                              >
                                Save Part
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingParts(prev => {
                                    const newState = { ...prev };
                                    delete newState[part.id];
                                    return newState;
                                  });
                                }}
                                className={`text-sm px-4 py-2 rounded ${
                                  theme === 'dark'
                                    ? 'bg-dark-600 text-gray-300 hover:bg-dark-500'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                Discard Changes
                              </button>
                            </div>
                          )}
                          
                          {/* Show read-only message for moderators */}
                          {!canEdit && (
                            <div className={`p-3 rounded-lg border ${
                              theme === 'dark' 
                                ? 'bg-yellow-500/10 border-yellow-500/20' 
                                : 'bg-yellow-50 border-yellow-200'
                            }`}>
                              <p className="text-yellow-600 text-sm">
                                Moderators cannot edit existing parts. Use "Add Part" to create new content for approval.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* New Parts (for moderators) */}
                {Object.entries(newParts).map(([tempId, newPart]) => (
                  <div
                    key={tempId}
                    className={`border rounded-lg ${
                      theme === 'dark' ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-yellow-300 bg-yellow-50'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between p-3 cursor-pointer ${
                        theme === 'dark' ? 'bg-dark-700' : 'bg-gray-50'
                      }`}
                      onClick={() => togglePartExpansion(-newPart.part_number)}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`text-sm font-medium ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          New Part {newPart.part_number}
                        </span>
                        <h5 className={`font-medium ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {newPart.title}
                        </h5>
                        <span className="text-xs bg-yellow-500 text-white px-2 py-1 rounded">
                          Draft
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelNewPart(tempId);
                          }}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        {expandedParts.has(-newPart.part_number) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    {expandedParts.has(-newPart.part_number) && (
                      <div className="p-4 space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            Part Title
                          </label>
                          <input
                            type="text"
                            value={newPart.title}
                            onChange={(e) => {
                              setNewParts(prev => ({
                                ...prev,
                                [tempId]: {
                                  ...prev[tempId],
                                  title: e.target.value
                                }
                              }));
                            }}
                            className={`w-full px-3 py-2 rounded border ${
                              theme === 'dark'
                                ? 'bg-dark-600 text-white border-dark-500'
                                : 'bg-white text-gray-900 border-gray-300'
                            }`}
                          />
                        </div>

                        <div>
                          <label className={`block text-sm font-medium mb-2 ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            Content
                          </label>
                          
                          <textarea
                            value={newPart.content}
                            onChange={(e) => {
                              setNewParts(prev => ({
                                ...prev,
                                [tempId]: {
                                  ...prev[tempId],
                                  content: e.target.value
                                }
                              }));
                            }}
                            className={`w-full px-3 py-2 rounded border resize-none h-48 ${
                              theme === 'dark'
                                ? 'bg-dark-600 text-white border-dark-500'
                                : 'bg-white text-gray-900 border-gray-300'
                            }`}
                            placeholder="Write your story content here..."
                          />
                        </div>

                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => handleSavePart(tempId, newPart, true)}
                            disabled={!newPart.content.trim()}
                            className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white text-sm px-4 py-2 rounded"
                          >
                            Submit for Approval
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelNewPart(tempId)}
                            className={`text-sm px-4 py-2 rounded ${
                              theme === 'dark'
                                ? 'bg-dark-600 text-gray-300 hover:bg-dark-500'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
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
              {isAdmin && (
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white px-4 py-2 rounded transition-all duration-200"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Modals */}
      {confirmAction && (
        <ConfirmationModal
          isOpen={confirmAction.isOpen}
          onClose={() => setConfirmAction(null)}
          onConfirm={() => {
            if (confirmAction.type === 'delete-part' && confirmAction.partId) {
              handleDeletePart(confirmAction.partId);
            } else if (confirmAction.type === 'save-changes' && confirmAction.partId) {
              const editingPart = editingParts[confirmAction.partId];
              if (editingPart) {
                handleSavePart(confirmAction.partId, editingPart, false);
              }
            }
          }}
          title={
            confirmAction.type === 'delete-part'
              ? 'Delete Story Part'
              : 'Save Changes'
          }
          message={
            confirmAction.type === 'delete-part'
              ? `Are you sure you want to delete the part "${confirmAction.partTitle}"? This action cannot be undone.`
              : 'Are you sure you want to save these changes to the story part?'
          }
          confirmText={
            confirmAction.type === 'delete-part'
              ? 'Delete Part'
              : 'Save Changes'
          }
          type={confirmAction.type === 'delete-part' ? 'danger' : 'info'}
          loading={loading}
        />
      )}
    </div>
  );
}