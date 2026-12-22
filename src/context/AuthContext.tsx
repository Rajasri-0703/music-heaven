import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { storageService } from '../services/storageService';
import { UserProfile } from '../types/music';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'signup' | 'forgot_password';
  isSupabaseActive: boolean;
  openAuthModal: (mode?: 'login' | 'signup' | 'forgot_password') => void;
  closeAuthModal: () => void;
  signIn: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password?: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot_password'>('login');

  useEffect(() => {
    const initAuth = async () => {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            const authUser = data.session.user;
            const profile = storageService.getUserProfile();
            profile.id = authUser.id;
            profile.email = authUser.email || profile.email;
            setUser(profile);
            setIsLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Supabase auth session error:', e);
        }
      }

      const localProfile = storageService.getUserProfile();
      setUser(localProfile);
      setIsLoading(false);
    };

    initAuth();

    if (isSupabaseConfigured && supabase) {
      const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          const profile = storageService.getUserProfile();
          profile.id = session.user.id;
          profile.email = session.user.email || profile.email;
          setUser(profile);
        } else if (event === 'SIGNED_OUT') {
          const guest = storageService.getUserProfile();
          setUser(guest);
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    }
  }, []);

  const openAuthModal = (mode: 'login' | 'signup' | 'forgot_password' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const signIn = async (email: string, password?: string) => {
    if (isSupabaseConfigured && supabase && password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        const updated = {
          ...storageService.getUserProfile(),
          id: data.user.id,
          email: data.user.email || email,
        };
        storageService.saveUserProfile(updated);
        setUser(updated);
        closeAuthModal();
        return { success: true };
      }
    }

    const current = storageService.getUserProfile();
    const updated: UserProfile = {
      ...current,
      email,
      displayName: email.split('@')[0],
    };
    storageService.saveUserProfile(updated);
    setUser(updated);
    closeAuthModal();
    return { success: true };
  };

  const signUp = async (email: string, password?: string, name?: string) => {
    if (isSupabaseConfigured && supabase && password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name || email.split('@')[0] },
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        const newUser: UserProfile = {
          id: data.user.id,
          email: data.user.email || email,
          displayName: name || email.split('@')[0],
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          preferredLanguages: ['all', 'english', 'hindi', 'telugu'],
          createdAt: new Date().toISOString(),
        };
        storageService.saveUserProfile(newUser);
        setUser(newUser);
        closeAuthModal();
        return { success: true };
      }
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      email,
      displayName: name || email.split('@')[0],
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      preferredLanguages: ['all', 'english', 'hindi', 'telugu'],
      createdAt: new Date().toISOString(),
    };
    storageService.saveUserProfile(newUser);
    setUser(newUser);
    closeAuthModal();
    return { success: true };
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    const guest: UserProfile = {
      id: 'guest-user-001',
      email: 'listener@tunefree.app',
      displayName: 'Music Lover',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      preferredLanguages: ['all', 'english', 'hindi'],
      createdAt: new Date().toISOString(),
    };
    storageService.saveUserProfile(guest);
    setUser(guest);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    storageService.saveUserProfile(updated);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        isAuthModalOpen,
        authModalMode,
        isSupabaseActive: isSupabaseConfigured,
        openAuthModal,
        closeAuthModal,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
