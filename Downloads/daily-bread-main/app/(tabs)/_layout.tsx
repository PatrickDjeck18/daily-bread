
import { Tabs } from 'expo-router';
import { Chrome as Home, Book, Heart, Activity, Settings, Smile } from 'lucide-react-native';
import { Colors, Shadows, BorderRadius } from '@/constants/DesignTokens';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 32,
          left: 24,
          right: 24,
          height: 80,
          backgroundColor: 'white',
          borderRadius: BorderRadius['4xl'],
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: Colors.neutral[200],
          ...Shadows['2xl'],
          paddingBottom: 16,
          paddingTop: 16,
          paddingHorizontal: 12,
        },
        tabBarActiveTintColor: Colors.primary[600],
        tabBarInactiveTintColor: Colors.neutral[400],
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 6,
          letterSpacing: 0.2,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
        tabBarItemStyle: {
          borderRadius: BorderRadius.xl,
          marginHorizontal: 4,
          paddingVertical: 8,
          paddingHorizontal: 8,
        },
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ size, color, focused }) => (
            <Home 
              size={focused ? size + 2 : size} 
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="bible"
        options={{
          title: 'Bible',
          tabBarIcon: ({ size, color, focused }) => (
            <Book 
              size={focused ? size + 2 : size} 
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="prayer-tracker"
        options={{
          title: 'Prayer',
          tabBarIcon: ({ size, color, focused }) => (
            <Heart 
              size={focused ? size + 2 : size} 
              color={color}
              strokeWidth={focused ? 2.5 : 2}
              fill={focused ? color : 'transparent'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mood-tracker"
        options={{
          title: 'Mood',
          tabBarIcon: ({ size, color, focused }) => (
            <Smile 
              size={focused ? size + 2 : size} 
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Settings',
          tabBarIcon: ({ size, color, focused }) => (
            <Settings 
              size={focused ? size + 2 : size} 
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />
    </Tabs>
  );
}