import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Moderator {
  id: string;
  email: string;
  display_name: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PendingStory {
  id: string;
  title: string;
  slug: string;
  author_id: string;
  cover_image?: string;
  is_featured: boolean;
  created_by: string;
  created_by_type: 'admin' | 'moderator';
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  author?: any;
  categories?: any[];
  parts?: any[];
}

export interface PendingAuthor {
  id: string;
  username: string;
  display_name: string;
  bio?: string;
  avatar?: string;
  facebook_url?: string;
  youtube_url?: string;
  created_by: string;
  created_by_type: 'admin' | 'moderator';
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PendingStoryPart {
  id: string;
  pending_story_id?: string;
  live_story_id?: string;
  story_type: 'live' | 'pending';
  part_number: number;
  title: string;
  content: string;
  created_by: string;
  created_by_type: 'admin' | 'moderator';
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_type: 'admin' | 'moderator';
  user_email: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  old_data?: any;
  new_data?: any;
  created_at: string;
}

export function useModerators() {
  const [moderators, setModerators] = useState<Moderator[]>([]);
  const [pendingStories, setPendingStories] = useState<PendingStory[]>([]);
  const [pendingAuthors, setPendingAuthors] = useState<PendingAuthor[]>([]);
  const [pendingStoryParts, setPendingStoryParts] = useState<PendingStoryPart[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModerators = async () => {
    try {
      const { data, error } = await supabase
        .from('moderator_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setModerators(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchPendingStories = async () => {
    try {
      const { data, error } = await supabase
        .from('pending_stories')
        .select(`
          *,
          author:authors(*),
          categories:pending_story_categories(
            category:categories(*)
          ),
          parts:pending_story_parts(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const transformedStories = data?.map(story => ({
        ...story,
        categories: story.categories?.map((sc: any) => sc.category) || [],
        parts: story.parts?.sort((a: any, b: any) => a.part_number - b.part_number) || []
      })) || [];

      setPendingStories(transformedStories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchPendingAuthors = async () => {
    try {
      const { data, error } = await supabase
        .from('pending_authors')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPendingAuthors(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchPendingStoryParts = async () => {
    try {
      const { data, error } = await supabase
        .from('pending_story_parts')
        .select(`
          *,
          live_story:stories(title, slug),
          pending_story:pending_stories(title, slug)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPendingStoryParts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const createModerator = async (moderatorData: {
    email: string;
    password: string;
    display_name: string;
  }) => {
    try {
      const { error } = await supabase.rpc('add_moderator_user', {
        p_email: moderatorData.email,
        p_password: moderatorData.password,
        p_display_name: moderatorData.display_name,
        p_created_by: (await supabase.auth.getUser()).data.user?.id || null
      });

      if (error) throw error;
      await fetchModerators();
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const updateModerator = async (id: string, updates: Partial<Moderator>) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      // Use RPC function for status updates to include audit logging
      if ('is_active' in updates) {
        const { error } = await supabase.rpc('toggle_moderator_status', {
          p_moderator_id: id,
          p_is_active: updates.is_active,
          p_updated_by: user.id
        });
        if (error) throw error;
      } else {
        // For other updates, use direct table update
        const { data, error } = await supabase
          .from('moderator_users')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
      }

      await fetchModerators();
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const deleteModerator = async (id: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.rpc('delete_moderator_user', {
        p_moderator_id: id,
        p_deleted_by: user.id
      });

      if (error) throw error;
      await fetchModerators();
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const approvePendingStory = async (pendingStoryId: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.rpc('approve_pending_story', {
        p_pending_story_id: pendingStoryId,
        p_approved_by: user.id
      });

      if (error) throw error;
      await fetchPendingStories();
      await fetchPendingStoryParts(); // Re-fetch to remove approved parts
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const approvePendingAuthor = async (pendingAuthorId: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.rpc('approve_pending_author', {
        p_pending_author_id: pendingAuthorId,
        p_approved_by: user.id
      });

      if (error) throw error;
      await fetchPendingAuthors();
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const approvePendingStoryPart = async (pendingPartId: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.rpc('approve_pending_story_part', {
        p_pending_part_id: pendingPartId,
        p_approved_by: user.id
      });

      if (error) throw error;
      await fetchPendingStoryParts();
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const rejectPendingItem = async (
    tableName: 'pending_stories' | 'pending_authors' | 'pending_story_parts',
    itemId: string,
    rejectionReason: string
  ) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase.rpc('reject_pending_item', {
        p_table_name: tableName,
        p_item_id: itemId,
        p_rejection_reason: rejectionReason,
        p_rejected_by: user.id
      });

      if (error) throw error;
      
      // Refresh appropriate data
      if (tableName === 'pending_stories') {
        await fetchPendingStories();
      } else if (tableName === 'pending_authors') {
        await fetchPendingAuthors();
      }
      
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const createPendingStory = async (storyData: {
    title: string;
    slug: string;
    author_id: string;
    cover_image?: string;
    is_featured: boolean;
    categoryIds: string[];
    parts: { title: string; content: string }[];
  }) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      // Determine user type
      const { data: adminCheck } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', user.id)
        .limit(1);

      const userType = adminCheck && adminCheck.length > 0 ? 'admin' : 'moderator';

      // Create pending story
      const { data: pendingStory, error: storyError } = await supabase
        .from('pending_stories')
        .insert([{
          title: storyData.title,
          slug: storyData.slug,
          author_id: storyData.author_id,
          cover_image: storyData.cover_image,
          is_featured: storyData.is_featured,
          created_by: user.id,
          created_by_type: userType
        }])
        .select()
        .single();

      if (storyError) throw storyError;

      // Add categories
      if (storyData.categoryIds.length > 0) {
        const categoryInserts = storyData.categoryIds.map(categoryId => ({
          pending_story_id: pendingStory.id,
          category_id: categoryId,
        }));

        const { error: categoryError } = await supabase
          .from('pending_story_categories')
          .insert(categoryInserts);

        if (categoryError) throw categoryError;
      }

      // Add story parts
      if (storyData.parts.length > 0) {
        const partInserts = storyData.parts.map((part, index) => ({
          pending_story_id: pendingStory.id,
          story_type: 'pending',
          part_number: index + 1,
          title: part.title,
          content: part.content,
          created_by: user.id,
          created_by_type: userType
        }));

        const { error: partsError } = await supabase
          .from('pending_story_parts')
          .insert(partInserts);

        if (partsError) throw partsError;
      }

      await fetchPendingStories();
      await fetchAuditLogs();
      return { data: pendingStory, error: null };
    } catch (err) {
      const error = err as any;
      if (error?.code === '23505') {
        return { data: null, error: 'A story with this title already exists. Please choose a different title or modify the slug.' };
      }
      return { data: null, error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const createPendingAuthor = async (authorData: {
    username: string;
    display_name: string;
    bio?: string;
    avatar?: string;
    facebook_url?: string;
    youtube_url?: string;
  }) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      // Determine user type
      const { data: adminCheck } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', user.id)
        .limit(1);

      const userType = adminCheck && adminCheck.length > 0 ? 'admin' : 'moderator';

      const { data, error } = await supabase
        .from('pending_authors')
        .insert([{
          ...authorData,
          created_by: user.id,
          created_by_type: userType
        }])
        .select()
        .single();

      if (error) throw error;
      await fetchPendingAuthors();
      await fetchAuditLogs();
      return { data, error: null };
    } catch (err) {
      const error = err as any;
      if (error?.code === '23505') {
        return { data: null, error: 'An author with this username already exists. Please choose a different username.' };
      }
      return { data: null, error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const createPendingStoryPart = async (partData: {
    live_story_id?: string;
    pending_story_id?: string;
    part_number: number;
    title: string;
    content: string;
  }) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { data: adminCheck } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', user.id)
        .limit(1);

      const userType = adminCheck && adminCheck.length > 0 ? 'admin' : 'moderator';

      const { data, error } = await supabase
        .from('pending_story_parts')
        .insert([{
          ...partData,
          story_type: partData.live_story_id ? 'live' : 'pending',
          created_by: user.id,
          created_by_type: userType
        }])
        .select()
        .single();

      if (error) throw error;
      await fetchPendingStoryParts();
      await fetchAuditLogs();
      return { data, error: null };
    } catch (err) {
      const error = err as any;
      if (error?.code === '23505') {
        return { data: null, error: 'A story part with this number already exists for this story.' };
      }
      return { data: null, error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const clearAuditLogs = async () => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      // Check if user is admin
      const { data: adminCheck } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', user.id)
        .limit(1);

      const userType = adminCheck && adminCheck.length > 0 ? 'admin' : 'moderator';
      
      if (userType !== 'admin') {
        throw new Error('Only administrators can clear audit logs');
      }

      const { error } = await supabase.rpc('clear_all_audit_logs', {
        p_cleared_by: user.id,
        p_user_email: user.email || '',
        p_user_type: userType
      });

      if (error) throw error;
      await fetchAuditLogs();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      await Promise.all([
        fetchModerators(),
        fetchPendingStories(),
        fetchPendingAuthors(),
        fetchPendingStoryParts(),
        fetchAuditLogs()
      ]);
      setLoading(false);
    };

    fetchAllData();
  }, []);

  return {
    moderators,
    pendingStories,
    pendingAuthors,
    pendingStoryParts,
    auditLogs,
    loading,
    error,
    fetchModerators,
    fetchPendingStories,
    fetchPendingAuthors,
    fetchPendingStoryParts,
    fetchAuditLogs,
    createModerator,
    updateModerator,
    deleteModerator,
    approvePendingStory,
    approvePendingAuthor,
    approvePendingStoryPart,
    rejectPendingItem,
    createPendingStory,
    createPendingAuthor,
    createPendingStoryPart,
    clearAuditLogs,
  };
}