import React, { useState } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useStories } from '../../hooks/useStories';
import { useTheme } from '../../contexts/ThemeContext';
import ConfirmationModal from './ConfirmationModal';

interface AdminCategoriesProps {
  showMessage: (type: 'success' | 'error', text: string) => void;
}

export default function AdminCategories({ showMessage }: AdminCategoriesProps) {
  const { theme } = useTheme();
  const { isAdmin } = useAuth();
  const { stories, categories, createCategory, updateCategory, deleteCategory } = useStories();
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    category: any;
    isOpen: boolean;
  } | null>(null);

  const [categoryForm, setCategoryForm] = useState({
    name: ''
  });

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await createCategory(categoryForm);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Category created successfully!');
        setCategoryForm({ name: '' });
      }
    } catch (err) {
      showMessage('error', 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    setLoading(true);
    try {
      const { error } = await updateCategory(editingCategory.id, { name: editingCategory.name });

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Category updated successfully!');
        setEditingCategory(null);
      }
    } catch (err) {
      showMessage('error', 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await deleteCategory(id);

      if (error) {
        showMessage('error', error);
      } else {
        showMessage('success', 'Category deleted successfully!');
      }
    } catch (err) {
      showMessage('error', 'Failed to delete category');
    } finally {
      setLoading(false);
    }
    
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Manage Categories
      </h2>

      {/* Create Category Form */}
      {isAdmin && (
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Category name"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ name: e.target.value })}
              className={`flex-1 px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 text-white font-medium px-6 py-2 rounded-lg transition-all duration-200"
            >
              Add Category
            </button>
          </div>
        </form>
      )}
      
      {!isAdmin && (
        <div className={`p-4 rounded-lg border ${
          theme === 'dark' 
            ? 'bg-dark-700 border-dark-600' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <p className={`text-center ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Only administrators can create and manage categories.
          </p>
        </div>
      )}

      {/* Categories List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => {
          const storyCount = stories.filter(story => 
            story.categories?.some(cat => cat.id === category.id)
          ).length;

          return (
            <div
              key={category.id}
              className={`p-4 rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-dark-700 border-dark-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              {editingCategory?.id === category.id ? (
                <form onSubmit={handleUpdateCategory} className="space-y-3">
                  <input
                    type="text"
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className={`w-full px-3 py-2 rounded border ${
                      theme === 'dark'
                        ? 'bg-dark-600 text-white border-dark-500'
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                    required
                  />
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="flex-1 bg-primary-500 hover:bg-primary-600 text-white text-sm py-2 rounded"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className={`flex-1 text-sm py-2 rounded ${
                        theme === 'dark'
                          ? 'bg-dark-600 text-gray-300 hover:bg-dark-500'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`font-medium ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {category.name}
                    </h3>
                    {isAdmin && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => setEditingCategory(category)}
                          className={`p-1 rounded transition-colors ${
                            theme === 'dark'
                              ? 'text-gray-400 hover:text-primary-400'
                              : 'text-gray-600 hover:text-primary-600'
                          }`}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({
                            category,
                            isOpen: true
                          })}
                          className={`p-1 rounded transition-colors ${
                            theme === 'dark'
                              ? 'text-gray-400 hover:text-red-400'
                              : 'text-gray-600 hover:text-red-600'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {storyCount} stories
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <ConfirmationModal
          isOpen={deleteConfirm.isOpen}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={() => handleDeleteCategory(deleteConfirm.category.id)}
          title="Delete Category"
          message={`Are you sure you want to delete the category "${deleteConfirm.category.name}"? This action cannot be undone.`}
          confirmText="Delete Category"
          cancelText="Cancel"
          type="danger"
          loading={loading}
        />
      )}
    </div>
  );
}