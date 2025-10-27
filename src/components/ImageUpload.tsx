import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (url: string) => void;
  folder: 'authors' | 'stories';
  label: string;
  className?: string;
}

export default function ImageUpload({ 
  currentImage, 
  onImageChange, 
  folder, 
  label,
  className = '' 
}: ImageUploadProps) {
  const { theme } = useTheme();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'file' | 'url' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize upload method based on current image
  React.useEffect(() => {
    if (currentImage && !uploadMethod) {
      // Check if it's a local file path (starts with /) or a URL
      if (currentImage.startsWith('/')) {
        // It's a local file path, treat as uploaded file
        setUploadMethod('file');
        setUrlInput('');
      } else {
        // It's a URL
        setUploadMethod('url');
        setUrlInput(currentImage);
      }
    } else if (!currentImage) {
      setUploadMethod(null);
      setUrlInput('');
    }
  }, [currentImage]);

  const validateImageFile = (file: File): string | null => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      return 'Only JPEG, PNG, and WebP images are allowed';
    }
    
    if (file.size > maxSize) {
      return 'Image size must be less than 5MB';
    }
    
    return null;
  };

  const uploadImageToServer = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    
    const response = await fetch('/api/upload-image.php', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Upload failed');
    }
    
    const data = await response.json();
    return data.url;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    setUploadMethod('file');

    try {
      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      // Upload to server
      const uploadedUrl = await uploadImageToServer(file);
      
      // Update the image URL
      onImageChange(uploadedUrl);
      setUrlInput(''); // Clear URL input when file is uploaded
      
      // Clean up preview URL
      URL.revokeObjectURL(previewUrl);
      setPreview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image. Please try again.');
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
      setUploadMethod(null);
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    onImageChange('');
    setUrlInput('');
    setPreview(null);
    setError(null);
    setUploadMethod(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setUrlInput(url);
    setUploadMethod('url');
    onImageChange(url);
  };

  const displayImage = preview || currentImage;

  return (
    <div className={className}>
      <label className={`block font-medium mb-2 ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}>
        {label}
      </label>
      
      <div className="space-y-4">
        {/* Image Preview */}
        {displayImage && (
          <div className="relative inline-block">
            <img
              src={displayImage}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border border-gray-300"
              onError={() => {
                setError('Failed to load image');
              }}
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                <div className="loading-dots">
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Upload Method Selection */}
        {!displayImage && (
          <div className="flex gap-4 mb-4">
            <button
              type="button"
              onClick={() => setUploadMethod('file')}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                uploadMethod === 'file'
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : theme === 'dark'
                  ? 'border-dark-600 text-gray-300 hover:border-primary-500'
                  : 'border-gray-300 text-gray-600 hover:border-primary-500'
              }`}
            >
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setUploadMethod('url')}
              className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                uploadMethod === 'url'
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : theme === 'dark'
                  ? 'border-dark-600 text-gray-300 hover:border-primary-500'
                  : 'border-gray-300 text-gray-600 hover:border-primary-500'
              }`}
            >
              Enter URL
            </button>
          </div>
        )}

        {/* File Upload Section */}
        {uploadMethod === 'file' && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
                uploading
                  ? 'cursor-not-allowed opacity-50'
                  : theme === 'dark'
                  ? 'border-dark-600 hover:border-primary-500 text-gray-300 hover:text-primary-400'
                  : 'border-gray-300 hover:border-primary-500 text-gray-600 hover:text-primary-600'
              }`}
            >
              {uploading ? (
                <>
                  <div className="loading-dots">
                    <div></div>
                    <div></div>
                    <div></div>
                    <div></div>
                  </div>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>{displayImage ? 'Change Image' : 'Upload Image'}</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* URL Input Section */}
        {uploadMethod === 'url' && (
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Image URL
            </label>
            <input
              type="url"
              placeholder="Enter image URL"
              value={urlInput}
              onChange={handleUrlChange}
              className={`w-full px-4 py-2 rounded-lg border transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 ${
                theme === 'dark'
                  ? 'bg-dark-700 text-white placeholder-gray-400 border-dark-600'
                  : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
              }`}
            />
          </div>
        )}

        {/* Change Upload Method when image exists */}
        {displayImage && (
          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={() => {
                setUploadMethod('file');
                setUrlInput('');
                onImageChange(''); // Clear current image to reset state
              }}
              className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 ${
                uploadMethod === 'file'
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : theme === 'dark'
                  ? 'border-dark-600 text-gray-300 hover:border-primary-500'
                  : 'border-gray-300 text-gray-600 hover:border-primary-500'
              }`}
            >
              Upload New File
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadMethod('url');
                setUrlInput(currentImage || '');
              }}
              className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 ${
                uploadMethod === 'url'
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : theme === 'dark'
                  ? 'border-dark-600 text-gray-300 hover:border-primary-500'
                  : 'border-gray-300 text-gray-600 hover:border-primary-500'
              }`}
            >
              Change to URL
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        {/* Help Text */}
        <p className={`text-xs ${
          theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
        }`}>
          Supported formats: JPEG, PNG, WebP. Max size: 5MB.
        </p>
      </div>
    </div>
  );
}