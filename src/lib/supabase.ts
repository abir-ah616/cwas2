import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Author {
  id: string;
  username: string;
  display_name: string;
  bio?: string;
  avatar?: string;
  facebook_url?: string;
  youtube_url?: string;
  joined_date: string;
  story_count: number;
  total_reads: number;
  total_comments: number;
  is_featured?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Story {
  id: string;
  title: string;
  slug: string;
  author_id: string;
  cover_image?: string;
  is_featured: boolean;
  published_date: string;
  views: number;
  comments: number;
  created_at: string;
  updated_at: string;
  author?: Author;
  categories?: Category[];
  parts?: StoryPart[];
}

export interface StoryPart {
  id: string;
  story_id: string;
  part_number: number;
  title: string;
  content: string;
  published_date: string;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  created_at: string;
}

// Helper functions
export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim();
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

// Image upload helper functions
export const uploadImage = async (file: File, folder: 'authors' | 'stories'): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  
  try {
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
  } catch (error) {
    console.error('Image upload error:', error);
    throw new Error('Failed to upload image');
  }
};

export const validateImageFile = (file: File): string | null => {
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