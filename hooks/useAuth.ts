import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import { Alert } from 'react-native';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated
  const isAuthenticated = !!user;

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error getting session:', error);
        }
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error in getSession:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔴 Auth state changed:', event, session?.user?.id);
        
        if (event === 'SIGNED_OUT') {
          console.log('🔴 User signed out, clearing user state');
          setUser(null);
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          console.log('🔴 User signed in or token refreshed, setting user:', session?.user?.id);
          setUser(session?.user ?? null);
        } else if (event === 'INITIAL_SESSION') {
          console.log('🔴 Initial session, setting user state');
          setUser(session?.user ?? null);
        } else {
          console.log('🔴 Other auth event, updating user state');
          setUser(session?.user ?? null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      return { data, error };
    } catch (networkError) {
      console.error('Network error during sign in:', networkError);
      return { 
        data: null, 
        error: { 
          message: 'Network connection failed. Please check your internet connection and try again.' 
        } 
      };
    }
  };

  const signUpWithEmail = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      return { data, error };
    } catch (networkError) {
      console.error('Network error during sign up:', networkError);
      return { 
        data: null, 
        error: { 
          message: 'Network connection failed. Please check your internet connection and try again.' 
        } 
      };
    }
  };

  const signOut = async () => {
    console.log('🔴 signOut function called');
    try {
      console.log('🔴 Calling supabase.auth.signOut()...');
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      console.log('🔴 Supabase signOut result:', { error });
      
      if (error) {
        console.error('🔴 Supabase sign out error:', error);
        return { error };
      }
      
      console.log('🔴 Sign out successful');
      
      // Force clear user state immediately for React Native
      setUser(null);
      
      return { error: null };
    } catch (networkError) {
      console.error('🔴 Network error during sign out:', networkError);
      return { 
        error: { 
          message: 'Network connection failed. Please try again.' 
        } 
      };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'exp://localhost:8081', // Adjust based on your app's scheme
        },
      });

      if (error) {
        console.error('Google sign in error:', error);
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error) {
      console.error('Google sign in error:', error);
      return { data: null, error };
    }
  };

  return {
    user,
    isAuthenticated,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signOut,
  };
}