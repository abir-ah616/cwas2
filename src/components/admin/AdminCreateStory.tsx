import React, { useState } from 'react';
import { Save, Plus, ChevronDown, ChevronUp, Trash2, Bold, Italic, Quote, Type, Lightbulb } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStories } from '../../hooks/useStories';
import { useAuthors } from '../../hooks/useAuthors';
import { useModerators } from '../../hooks/useModerators';
import { useTheme } from '../../contexts/ThemeContext';
import ImageUpload from '../ImageUpload';

interface AdminCreateStoryProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
  onSuccess: () => void;
}

interface StoryFormData {
  title: string;
  slug: string;
  author_id: string;
  cover_image: string;
  categories: string[];
  is_featured: boolean;
  parts: { title: string; content: string }[];
}

export default function AdminCreateStory({ showMessage, onSuccess }: AdminCreateStoryProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { categories, createStory } = useStories();
  const { authors } = useAuthors();
  const { createPendingStory } = useModerators();
  const [loading, setLoading] = useState(false);
  const [expandedParts, setExpandedParts] = useState<Set<number>>(new Set([0]));

  const [storyForm, setStoryForm] = useState<StoryFormData>({
    title: '',
    slug: '',
    author_id: '',
    cover_image: '',
    categories: [],
    is_featured: false,
    parts: [{ title: 'Part 1', content: '' }]
  });

  // Auto-generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  };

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

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let error;
      
      if (isAdmin) {
        // Admin can create stories directly
        const result = await createStory({
          title: storyForm.title,
          slug: storyForm.slug,
          author_id: storyForm.author_id,
          cover_image: storyForm.cover_image,
          is_featured: storyForm.is_featured,
          categoryIds: storyForm.categories,
          parts: storyForm.parts
        });
        error = result.error;
      } else {
        // Moderator creates pending story
        const result = await createPendingStory({
          title: storyForm.title,
          slug: storyForm.slug,
          author_id: storyForm.author_id,
          cover_image: storyForm.cover_image,
          is_featured: storyForm.is_featured,
          categoryIds: storyForm.categories,
          parts: storyForm.parts
        });
        error = result.error;
      }

      if (error) {
        console.error('Story creation error:', error);
        showMessage('error', error);
      } else {
        showMessage('success', isAdmin ? 'Story created successfully!' : 'Story submitted for approval!');
        setStoryForm({
          title: '',
          slug: '',
          author_id: '',
          cover_image: '',
          categories: [],
          is_featured: false,
          parts: [{ title: 'Part 1', content: '' }]
        });
        setExpandedParts(new Set([0]));
        onSuccess();
      }
    } catch (err) {
      console.error('Story creation exception:', err);
      showMessage('error', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const featuredStories = []; // This would come from useStories hook

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Create New Story
      </h2>
      
      <form onSubmit={handleCreateStory} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Story Title *
            </label>
            <input
              type="text"
              required
              value={storyForm.title}
              onChange={(e) => {
                setStoryForm({
                  ...storyForm,
                  title: e.target.value,
                  slug: generateSlug(e.target.value)
                });
              }}
              className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              placeholder="Enter story title"
            />
          </div>
          
          <div>
            <label className={`block font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Slug *
            </label>
            <input
              type="text"
              required
              value={storyForm.slug}
              onChange={(e) => setStoryForm({ ...storyForm, slug: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              placeholder="story-slug"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Author *
            </label>
            <select
              required
              value={storyForm.author_id}
              onChange={(e) => setStoryForm({ ...storyForm, author_id: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white border-dark-600'
                  : 'bg-white text-gray-900 border-gray-300'
              }`}
            >
              <option value="">Select Author</option>
              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.display_name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <ImageUpload
              currentImage={storyForm.cover_image}
              onImageChange={(url) => setStoryForm({ ...storyForm, cover_image: url })}
              folder="stories"
              label="Cover Image"
            />
          </div>
        </div>

        <div>
          <label className={`block font-medium mb-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Categories
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={storyForm.categories.includes(category.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setStoryForm({
                        ...storyForm,
                        categories: [...storyForm.categories, category.id]
                      });
                    } else {
                      setStoryForm({
                        ...storyForm,
                        categories: storyForm.categories.filter(c => c !== category.id)
                      });
                    }
                  }}
                  className="rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500"
                />
                <span className={`text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="featured"
            checked={storyForm.is_featured}
            onChange={(e) => setStoryForm({ ...storyForm, is_featured: e.target.checked })}
            disabled={(!isAdmin) || (!storyForm.is_featured && featuredStories.length >= 6)}
            className="rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500"
          />
          <label htmlFor="featured" className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
            Featured Story {!isAdmin ? '(Admin only)' : featuredStories.length >= 6 && !storyForm.is_featured ? '(Max 6 reached)' : ''}
          </label>
        </div>

        {/* Story Parts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className={`block font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Story Parts *
            </label>
            <button
              type="button"
              onClick={() => {
                const newIndex = storyForm.parts.length;
                setStoryForm({
                  ...storyForm,
                  parts: [...storyForm.parts, { title: `Part ${storyForm.parts.length + 1}`, content: '' }]
                });
                setExpandedParts(prev => new Set([...prev, newIndex]));
              }}
              className="flex items-center space-x-2 bg-primary-500 hover:bg-primary-600 text-white text-sm px-4 py-2 rounded-lg transition-all duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Add Part</span>
            </button>
          </div>

          <div className="space-y-4">
            {storyForm.parts.map((part, index) => (
              <div
                key={index}
                className={`border rounded-lg ${
                  theme === 'dark' ? 'border-dark-600' : 'border-gray-300'
                }`}
              >
                <div
                  className={`flex items-center justify-between p-4 cursor-pointer ${
                    theme === 'dark' ? 'bg-dark-700' : 'bg-gray-50'
                  }`}
                  onClick={() => togglePartExpansion(index)}
                >
                  <h4 className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {part.title || `Part ${index + 1}`}
                  </h4>
                  <div className="flex items-center space-x-2">
                    {storyForm.parts.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStoryForm({
                            ...storyForm,
                            parts: storyForm.parts.filter((_, i) => i !== index)
                          });
                          setExpandedParts(prev => {
                            const newSet = new Set(prev);
                            newSet.delete(index);
                            return newSet;
                          });
                        }}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {expandedParts.has(index) ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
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
                        value={part.title}
                        onChange={(e) => {
                          const newParts = [...storyForm.parts];
                          newParts[index].title = e.target.value;
                          setStoryForm({ ...storyForm, parts: newParts });
                        }}
                        className={`w-full px-3 py-2 rounded border ${
                          theme === 'dark'
                            ? 'bg-dark-600 text-white border-dark-500'
                            : 'bg-white text-gray-900 border-gray-300'
                        }`}
                        placeholder={`Part ${index + 1}`}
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
                            const textarea = document.getElementById(`content-${index}`) as HTMLTextAreaElement;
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
                            const textarea = document.getElementById(`content-${index}`) as HTMLTextAreaElement;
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
                            const textarea = document.getElementById(`content-${index}`) as HTMLTextAreaElement;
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
                            const textarea = document.getElementById(`content-${index}`) as HTMLTextAreaElement;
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
                            const textarea = document.getElementById(`content-${index}`) as HTMLTextAreaElement;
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
                        id={`content-${index}`}
                        value={part.content}
                        onChange={(e) => {
                          const newParts = [...storyForm.parts];
                          newParts[index].content = e.target.value;
                          setStoryForm({ ...storyForm, parts: newParts });
                        }}
                        className={`w-full px-3 py-2 rounded-b-lg border-t-0 border resize-none h-64 ${
                          theme === 'dark'
                            ? 'bg-dark-600 text-white border-dark-500'
                            : 'bg-white text-gray-900 border-gray-300'
                        }`}
                        placeholder="Write your story content here..."
                        required
                      />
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
            onClick={() => {
              setStoryForm({
                title: '',
                slug: '',
                author_id: '',
                cover_image: '',
                categories: [],
                is_featured: false,
                parts: [{ title: 'Part 1', content: '' }]
              });
              setExpandedParts(new Set([0]));
            }}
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
            <span>{loading ? 'Creating...' : 'Create Story'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}