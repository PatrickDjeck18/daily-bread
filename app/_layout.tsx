import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAuth } from '@/hooks/useAuth';
import { router } from 'expo-router';

export default function RootLayout() {
  useFrameworkReady();
  const { user, loading } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsInitialized(true);
      
      if (!user) {
        console.log('🔴 No user found, navigating to login');
        router.replace('/login');
      } else {
        console.log('🔴 User found, navigating to tabs');
        router.replace('/(tabs)');
      }
    }
  }, [loading, user]);

  // Add a separate effect to handle auth state changes
  useEffect(() => {
    if (isInitialized && !loading) {
      if (!user) {
        console.log('🔴 User signed out, navigating to login');
        router.replace('/login');
      }
    }
  }, [user, isInitialized, loading]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-prayer" />
        <Stack.Screen name="edit-prayer" />
        <Stack.Screen name="prayer-journal" />
        <Stack.Screen name="ai-bible-chat" />
        <Stack.Screen name="dream-interpretation" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}