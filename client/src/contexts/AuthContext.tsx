import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, signInWithGoogle, signOut as supabaseSignOut, isSupabaseConfigured } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthUser {
  id: string;
  email: string | undefined;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  hasCompletedSetup: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasCompletedSetup: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshSetupStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedSetup, setHasCompletedSetup] = useState(false);

  const checkSetupStatus = async () => {
    try {
      const response = await fetch('/api/auth/setup-status', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setHasCompletedSetup(data.isConfigured);
        return data.isConfigured;
      }
    } catch (error) {
      console.error('Failed to check setup status:', error);
    }
    return false;
  };

  const checkReplitAuth = async () => {
    try {
      const response = await fetch('/api/auth/user', {
        credentials: 'include',
      });
      if (response.ok) {
        const userData = await response.json();
        const setupCompleted = await checkSetupStatus();
        
        setUser({
          id: userData.id,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          hasCompletedSetup: setupCompleted,
        });
        setHasCompletedSetup(setupCompleted);
        return true;
      }
    } catch (error) {
      console.error('Replit auth check failed:', error);
    }
    return false;
  };

  const syncUserToBackend = async (supabaseUser: User, accessToken: string) => {
    try {
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          id: supabaseUser.id,
          email: supabaseUser.email,
          firstName: supabaseUser.user_metadata?.full_name?.split(' ')[0] || supabaseUser.user_metadata?.first_name || null,
          lastName: supabaseUser.user_metadata?.full_name?.split(' ').slice(1).join(' ') || supabaseUser.user_metadata?.last_name || null,
          profileImageUrl: supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture || null,
        }),
      });
      
      if (response.ok) {
        const userData = await response.json();
        return userData;
      }
    } catch (error) {
      console.error('Failed to sync user:', error);
    }
    return null;
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const replitAuthSuccess = await checkReplitAuth();
        if (replitAuthSuccess) {
          setIsLoading(false);
          return;
        }

        if (isSupabaseConfigured() && supabase) {
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          
          if (currentSession?.user) {
            setSession(currentSession);
            
            const syncedUser = await syncUserToBackend(currentSession.user, currentSession.access_token);
            const setupCompleted = await checkSetupStatus();
            
            setUser({
              id: currentSession.user.id,
              email: currentSession.user.email,
              firstName: syncedUser?.firstName || currentSession.user.user_metadata?.full_name?.split(' ')[0] || null,
              lastName: syncedUser?.lastName || currentSession.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || null,
              profileImageUrl: syncedUser?.profileImageUrl || currentSession.user.user_metadata?.avatar_url || null,
              hasCompletedSetup: setupCompleted,
            });
            setHasCompletedSetup(setupCompleted);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    if (isSupabaseConfigured() && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (event === 'SIGNED_IN' && newSession?.user) {
          setSession(newSession);
          
          const syncedUser = await syncUserToBackend(newSession.user, newSession.access_token);
          const setupCompleted = await checkSetupStatus();
          
          setUser({
            id: newSession.user.id,
            email: newSession.user.email,
            firstName: syncedUser?.firstName || newSession.user.user_metadata?.full_name?.split(' ')[0] || null,
            lastName: syncedUser?.lastName || newSession.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || null,
            profileImageUrl: syncedUser?.profileImageUrl || newSession.user.user_metadata?.avatar_url || null,
            hasCompletedSetup: setupCompleted,
          });
          setHasCompletedSetup(setupCompleted);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setSession(null);
          setHasCompletedSetup(false);
        }
        setIsLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const handleSignInWithGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const handleSignOut = async () => {
    try {
      if (isSupabaseConfigured()) {
        await supabaseSignOut();
      }
      window.location.href = '/api/logout';
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const refreshSetupStatus = async () => {
    if (user?.id) {
      const status = await checkSetupStatus();
      setHasCompletedSetup(status);
      setUser(prev => prev ? { ...prev, hasCompletedSetup: status } : null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
        hasCompletedSetup,
        signInWithGoogle: handleSignInWithGoogle,
        signOut: handleSignOut,
        refreshSetupStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
