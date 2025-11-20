import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useLocation } from 'react-router-dom'; // Import useLocation
import { showLoading, dismissToast } from '@/utils/toast';

interface SupabaseContextType {
  supabase: SupabaseClient;
  session: Session | null;
  loading: boolean; // Expose loading state
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SessionContextProvider');
  }
  return context;
};

export const SessionContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation(); // Get current location

  useEffect(() => {
    let loadingToastId: string | undefined;
    if (loading) {
      // Only show toast if not already showing a splash screen or similar
      // For now, we'll rely on the SplashScreen in App.tsx
      // loadingToastId = showLoading("Loading session...");
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setLoading(false);
      if (loadingToastId) {
        dismissToast(loadingToastId);
      }

      if (_event === 'SIGNED_OUT' || !currentSession) {
        if (location.pathname !== '/login') { // Only navigate if not already on login
          navigate('/login');
        }
      } else if (currentSession && location.pathname === '/login') {
        navigate('/');
      }
    });

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setLoading(false);
      if (loadingToastId) {
        dismissToast(loadingToastId);
      }
      if (!initialSession && location.pathname !== '/login') {
        navigate('/login');
      } else if (initialSession && location.pathname === '/login') {
        navigate('/');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, location.pathname]); // Add location.pathname to dependencies

  return (
    <SupabaseContext.Provider value={{ supabase, session, loading }}>
      {children}
    </SupabaseContext.Provider>
  );
};