import { useQuery } from '@tanstack/react-query';
import { useSupabase } from '@/components/SessionContextProvider';
import { UserProfile } from '@/types/supabase';
import { useEffect } from 'react';

export const useUser = () => {
  const { supabase, session, loading: sessionLoading } = useSupabase();
  const userId = session?.user?.id;

  const { data: userProfile, isLoading: profileLoading, error, refetch } = useQuery<UserProfile | null>({
    queryKey: ['userProfile', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
        throw error;
      }
      return data || null;
    },
    enabled: !!userId && !sessionLoading, // Only run query if userId is available and session is not loading
  });

  useEffect(() => {
    // Refetch profile if session changes (e.g., after login/logout)
    refetch();
  }, [session?.user?.id, refetch]);

  return {
    session,
    userProfile,
    isLoading: sessionLoading || profileLoading,
    error,
    refetchProfile: refetch,
  };
};