import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isModerator, setIsModerator] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkUserStatus(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          checkUserStatus(session.user.id);
        } else {
          setIsAdmin(false);
          setIsModerator(false);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const checkUserStatus = async (userId: string) => {
    try {
      // Check if admin
      const { data, error } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', userId)
        .limit(1);

      setIsAdmin(!!data && !error && data.length > 0);
      
      // If not admin, check if moderator
      if (!data || error || data.length === 0) {
        const { data: modData, error: modError } = await supabase
          .from('moderator_users')
          .select('id, is_active')
          .eq('id', userId)
          .limit(1);
        
        setIsModerator(!!modData && !modError && modData.length > 0 && modData[0].is_active);
      } else {
        setIsModerator(false);
      }
    } catch (error) {
      setIsAdmin(false);
      setIsModerator(false);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return {
    user,
    isAdmin,
    isModerator,
    loading,
    signIn,
    signOut,
  };
}