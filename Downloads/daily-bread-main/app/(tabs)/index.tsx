import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Dimensions,
  Animated,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { router } from 'expo-router';
import { Colors, Shadows, BorderRadius, Spacing, Typography } from '@/constants/DesignTokens';
import {
  Bell,
  User,
  Heart,
  Clock,
  MessageCircle,
  Smile,
  Cloud,
  Bot,
  Eye,
  ThumbsUp,
  Sparkles,
  TrendingUp,
  Award,
  Calendar,
  Target,
  Zap,
  BookOpen,
  ArrowRight,
  Book,
} from 'lucide-react-native';
import { CircularProgress } from '@/components/CircularProgress';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useDailyActivity } from '@/hooks/useDailyActivity';
import { usePrayers } from '@/hooks/usePrayers';
import { useBibleAPI } from '../../hooks/useBibleAPI';
import { ActionButton } from '@/components/ActionButton';
import { ProgressCard } from '@/components/ProgressCard';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen() {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  
  // Define responsive breakpoints inside component
  const isTablet = screenWidth >= 768;
  const isDesktop = screenWidth >= 1024;
  const isLandscape = screenWidth > screenHeight;
  
  // Responsive helper functions
  const getResponsiveValue = (mobile: number, tablet: number, desktop?: number) => {
    if (desktop && isDesktop) return desktop;
    if (isTablet) return tablet;
    return mobile;
  };
  
  const getResponsiveFontSize = (mobile: number, tablet: number, desktop?: number) => {
    return getResponsiveValue(mobile, tablet, desktop);
  };
  
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { todayActivity, calculateGoalPercentage } = useDailyActivity();
  const { prayers, getActivePrayers, getAnsweredPrayers, getThisWeekPrayers } = usePrayers();
  const { fetchVerseOfTheDay, loading: bibleLoading } = useBibleAPI();
  const [dailyVerse, setDailyVerse] = useState<{reference: string, text: string} | null>(null);
  const [verseLoading, setVerseLoading] = useState(true);

  // Enhanced animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Load verse of the day
    loadVerseOfTheDay();
    
    // Enhanced entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Progress animation
    const goalPercentage = user ? calculateGoalPercentage() : 75;
    Animated.timing(progressAnim, {
      toValue: goalPercentage / 100,
      duration: 1500,
      delay: 600,
      useNativeDriver: false,
    }).start();

    // Pulse animation for active elements
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const loadVerseOfTheDay = async () => {
    try {
      setVerseLoading(true);
      const verse = await fetchVerseOfTheDay();
      setDailyVerse(verse);
    } catch (error) {
      console.error('Error loading verse of the day:', error);
      // Fallback verse
      const fallbackVerse = {
        reference: 'Jeremiah 29:11',
        text: 'For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, to give you hope and a future.'
      };
      setDailyVerse(fallbackVerse);
    } finally {
      setVerseLoading(false);
    }
  };

  // Calculate streak and journey days
  const calculateJourneyDays = () => {
    if (!profile?.journey_start_date) return 1;
    const startDate = new Date(profile.journey_start_date);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Format verse reference with modern styling
  const formatVerseReference = (reference: string) => {
    if (!reference) return '';
    
    // Split the reference into book, chapter, and verse parts
    const parts = reference.split(/(\d+):(\d+)/);
    if (parts.length >= 3) {
      const book = parts[0].trim();
      const chapter = parts[1];
      const verse = parts[2];
      
      return (
        <View style={styles.verseReferenceContainer}>
          <Text style={styles.verseBook}>{book}</Text>
          <View style={styles.verseNumbers}>
            <Text style={styles.verseChapter}>{chapter}</Text>
            <Text style={styles.verseSeparator}>:</Text>
            <Text style={styles.verseVerse}>{verse}</Text>
          </View>
        </View>
      );
    }
    
    // Fallback for simple references
    return (
      <Text style={styles.verseReference}>
        {reference}
      </Text>
    );
  };

  // Format Bible text with modern verse numbering and paragraph breaks
  const formatBibleText = (text: string) => {
    if (!text) return null;
    
    // Check if this is a single verse (no verse numbers)
    if (!text.match(/\d+/)) {
      return (
        <Text style={styles.verseText}>
          {text}
        </Text>
      );
    }
    
    // Split text into verses and paragraphs
    const verses = text.split(/(\d+)/);
    const formattedVerses: React.JSX.Element[] = [];
    let currentParagraph: React.JSX.Element[] = [];
    let paragraphCount = 0;
    
    for (let i = 1; i < verses.length; i += 2) {
      const verseNumber = verses[i];
      const verseText = verses[i + 1] || '';
      
      if (verseNumber && verseText) {
        // Check if this verse starts a new paragraph (marked with ¶ or specific verse numbers)
        const isNewParagraph = verseNumber === '1' || verseNumber === '6' || 
                              verseNumber === '9' || verseNumber === '14' || 
                              verseNumber === '20' || verseNumber === '24' || 
                              verseNumber === '26' || verseNumber === '29';
        
        if (isNewParagraph && currentParagraph.length > 0) {
          // Add the completed paragraph
          formattedVerses.push(
            <View key={`paragraph-${paragraphCount}`} style={styles.bibleParagraph}>
              {currentParagraph}
            </View>
          );
          currentParagraph = [];
          paragraphCount++;
        }
        
        // Add verse to current paragraph
        currentParagraph.push(
          <View key={`verse-${verseNumber}`} style={styles.bibleVerse}>
            <Text style={styles.verseNumber}>{verseNumber}</Text>
            <Text style={styles.verseContent}>{verseText.trim()}</Text>
          </View>
        );
      }
    }
    
    // Add the last paragraph
    if (currentParagraph.length > 0) {
      formattedVerses.push(
        <View key={`paragraph-${paragraphCount}`} style={styles.bibleParagraph}>
          {currentParagraph}
        </View>
      );
    }
    
    return formattedVerses;
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            const { error } = await signOut();
            if (error) {
              Alert.alert('Error', 'Failed to sign out');
            }
          }
        }
      ]
    );
  };

  // Calculate real data or defaults for non-authenticated users
  const goalPercentage = user ? calculateGoalPercentage() : 0;
  const activePrayers = user ? getActivePrayers() : [];
  const journeyDays = user ? calculateJourneyDays() : 1;
  
  // Debug logging
  console.log('🔴 Home Screen - User:', user?.id);
  console.log('🔴 Home Screen - Active Prayers:', activePrayers.length);
  console.log('🔴 Home Screen - Total Prayers:', prayers.length);
  
  // Sample data for guest users
  const guestActivePrayers = user ? [] : [
    { id: 'guest-1', title: 'Sample Prayer 1', status: 'active' } as any,
    { id: 'guest-2', title: 'Sample Prayer 2', status: 'active' } as any,
    { id: 'guest-3', title: 'Sample Prayer 3', status: 'active' } as any,
  ];
  
  // Use real data for authenticated users, sample data for guests
  const displayActivePrayers = user ? activePrayers : guestActivePrayers;

  // Animation interpolations
  const progressGlowScale = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1.2],
  });

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#a8edea', '#fed6e3', '#ff9a9e']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.ScrollView 
          style={[styles.scrollView, { opacity: fadeAnim }]} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              maxWidth: isTablet ? 1200 : '100%',
              alignSelf: 'center',
              width: '100%',
            }
          ]}
        >
          {/* Top Navigation Bar */}
          <View style={styles.topNavBar}>
            <View style={styles.topNavLeft}>
              {/* Left side can be used for logo or other elements */}
            </View>
            <View style={styles.topNavRight}>
              <TouchableOpacity 
                style={styles.topNotificationButton}
                onPress={() => router.push('/(tabs)/prayer-tracker')}
              >
                <View style={styles.topNotificationGradient}>
                  <Bell size={getResponsiveValue(20, 22, 24)} color="#374151" />
                  <Animated.View style={[
                    styles.topBadge, 
                    { transform: [{ scale: scaleAnim }] }
                  ]}>
                    <Text style={styles.topBadgeText}>
                      {displayActivePrayers.length > 9 ? '9+' : displayActivePrayers.length}
                    </Text>
                  </Animated.View>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.topProfileButton} 
                onPress={() => router.push('/(tabs)/profile')}
              >
                <View style={styles.topProfileGradient}>
                  <User size={getResponsiveValue(20, 22, 24)} color="#374151" />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Enhanced Header */}
          <Animated.View style={[
            styles.header, 
            {
              transform: [{ translateY: slideAnim }],
              flexDirection: isTablet ? 'row' : 'column',
              alignItems: isTablet ? 'center' : 'flex-start',
              gap: isTablet ? 20 : 16,
            }
          ]}>
            <View style={[
              styles.headerLeft,
              {
                flex: isTablet ? 1 : undefined,
                alignItems: isTablet ? 'flex-start' : 'flex-start',
                minWidth: isTablet ? 300 : undefined,
              }
            ]}>
              <View style={[
                styles.greetingContainer,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 8,
                  flexWrap: 'wrap',
                }
              ]}>
                <Text style={[
                  styles.greeting, 
                  { fontSize: getResponsiveFontSize(28, 32, 36) }
                ]}>
                  {getGreeting()}
                </Text>
                <Animated.View style={[
                  styles.onlineIndicator, 
                  { transform: [{ scale: scaleAnim }] }
                ]} />
                <Animated.View style={[
                  styles.sparkleIcon,
                  { transform: [{ scale: scaleAnim }] }
                ]}>
                  <Sparkles size={getResponsiveValue(20, 22, 24)} color="#FFD700" />
                </Animated.View>
              </View>
              <Text style={[
                styles.userName, 
                { fontSize: getResponsiveFontSize(18, 20, 22) }
              ]}>
                {user ? (profile?.full_name || user.email || 'User') : 'Welcome, Guest'}
              </Text>
              <View style={[
                styles.journeyContainer,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  flexWrap: 'wrap',
                }
              ]}>
                <Award size={getResponsiveValue(16, 18, 20)} color="#374151" />
                <Text style={[
                  styles.journeyText, 
                  { fontSize: getResponsiveFontSize(14, 16, 18) }
                ]}>
                  Day {journeyDays} of your spiritual journey
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Simplified Modern Daily Progress Section */}
          <Animated.View style={[
            styles.dailyProgressContainer, 
            { 
              transform: [{ scale: scaleAnim }],
              marginTop: getResponsiveValue(24, 32, 40)
            }
          ]}>
            <View style={styles.dailyProgressCard}>
              {/* Simple Header */}
              <View style={styles.dailyProgressHeader}>
                <Text style={styles.dailyProgressTitle}>
                  Daily Progress
                </Text>
                <View style={styles.dailyProgressBadge}>
                  <Text style={styles.dailyProgressBadgeText}>
                    {user ? (todayActivity?.activities_completed || 0) : 0}/4
                  </Text>
                </View>
              </View>

              {/* Clean Progress Circle */}
              <View style={styles.progressCircleSection}>
                <View style={styles.progressCircleWrapper}>
                  <View style={styles.progressCircle}>
                    <Text style={styles.progressPercentage}>
                      {goalPercentage}%
                    </Text>
                  </View>
                  <View style={[
                    styles.progressRing,
                    { transform: [{ rotate: `${(goalPercentage / 100) * 360}deg` }] }
                  ]} />
                </View>
              </View>

              {/* Simple Streak Display */}
              <View style={styles.streakSection}>
                <Text style={styles.streakLabel}>Current Streak</Text>
                <View style={styles.streakDisplay}>
                  <Text style={styles.streakEmoji}>🔥</Text>
                  <Text style={styles.streakNumber}>
                    {user ? (profile?.current_streak || 0) : 0} days
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Modern Daily Verse Card */}
          <Animated.View style={[
            styles.verseCard, 
            { transform: [{ translateY: slideAnim }] }
          ]}>
            <View style={styles.verseCardGradient}>
              {/* Simple Header */}
              <View style={styles.verseHeader}>
                <View style={styles.verseBadge}>
                  <BookOpen size={20} color="#3B82F6" />
                  <Text style={styles.verseBadgeText}>Daily Verse</Text>
                </View>
                <Text style={styles.verseDate}>
                  {new Date().toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </Text>
              </View>

              {/* Verse Reference */}
              <View style={styles.verseReferenceContainer}>
                <Text style={styles.verseReferenceText}>
                  {verseLoading ? 'Loading...' : (dailyVerse?.reference || 'Jeremiah 29:11')}
                </Text>
              </View>
              
              {/* Verse Content */}
              <View style={styles.verseContentContainer}>
                {verseLoading ? (
                  <View style={styles.verseLoadingContainer}>
                    <ActivityIndicator size="small" color="#3B82F6" />
                    <Text style={styles.verseLoadingText}>Loading today's verse...</Text>
                  </View>
                ) : (
                  <Text style={styles.verseContentText}>
                    {dailyVerse?.text || 'For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, to give you hope and a future.'}
                  </Text>
                )}
              </View>
              
              {/* Simple Action Button */}
              <TouchableOpacity 
                style={styles.verseReadButton}
                onPress={() => router.push('/(tabs)/bible')}
              >
                <Text style={styles.verseReadButtonText}>Read Full Chapter</Text>
                <ArrowRight size={16} color="#3B82F6" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Enhanced Quick Actions */}
          <View style={[
            styles.sectionHeader,
            { 
              marginBottom: getResponsiveValue(20, 24, 28),
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }
          ]}>
            <Text style={[
              styles.sectionTitle,
              { fontSize: getResponsiveFontSize(22, 24, 26) }
            ]}>
              Quick Actions
            </Text>
          </View>
          
          <View style={styles.quickActionsContainer}>
            <View style={[
              styles.quickActionsGrid,
              {
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: getResponsiveValue(12, 16, 20),
                justifyContent: 'center',
                paddingHorizontal: getResponsiveValue(8, 12, 16),
              }
            ]}>
              {[
                {
                  icon: <BookOpen size={24} color="white" />,
                  title: "Bible",
                  subtitle: "Read Scripture",
                  color: '#1E40AF',
                  route: '/(tabs)/bible'
                },
                {
                  icon: <Heart size={24} color="white" />,
                  title: "Prayer Tracker",
                  subtitle: "Track prayers",
                  color: '#059669',
                  route: '/(tabs)/prayer-tracker'
                },
                {
                  icon: <MessageCircle size={24} color="white" />,
                  title: "Bible Quiz",
                  subtitle: "Test knowledge",
                  color: '#3B82F6',
                  route: '/bible-quiz'
                },
                {
                  icon: <Smile size={24} color="white" />,
                  title: "Mood Tracker",
                  subtitle: "Track your mood",
                  color: '#10B981',
                  route: '/mood-tracker'
                },
                {
                  icon: <Cloud size={24} color="white" />,
                  title: "Dream Journal",
                  subtitle: "Interpret dreams",
                  color: '#F59E0B',
                  route: '/dream-interpretation'
                },
                {
                  icon: <Bot size={24} color="white" />,
                  title: "AI Bible Chat",
                  subtitle: "Ask Bible",
                  color: '#8B5CF6',
                  route: '/ai-bible-chat'
                }
              ].map((action, index) => (
                <Animated.View
                  key={index}
                  style={[
                    {
                      width: isTablet ? (screenWidth - 80) / 4 - 15 : (screenWidth - 60) / 2 - 8,
                      opacity: fadeAnim,
                      transform: [{
                        translateY: slideAnim.interpolate({
                          inputRange: [0, 50],
                          outputRange: [0, 50 + (index * 10)],
                        })
                      }]
                    }
                  ]}
                >
                  <TouchableOpacity 
                    style={styles.quickActionCard}
                    onPress={() => router.push(action.route as any)}
                  >
                    <View
                      style={[
                        styles.quickActionGradient,
                        { padding: getResponsiveValue(20, 24, 28) }
                      ]}
                    >
                      <View
                        style={[
                          styles.quickActionIcon,
                          {
                            width: getResponsiveValue(48, 56, 64),
                            height: getResponsiveValue(48, 56, 64),
                            borderRadius: getResponsiveValue(24, 28, 32),
                            backgroundColor: action.color,
                          }
                        ]}
                      >
                        {action.icon}
                      </View>
                      <Text style={[
                        styles.quickActionTitle,
                        { fontSize: getResponsiveFontSize(16, 18, 20) }
                      ]}>
                        {action.title}
                      </Text>
                      <Text style={[
                        styles.quickActionSubtitle,
                        { fontSize: getResponsiveFontSize(14, 16, 18) }
                      ]}>
                        {action.subtitle}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </View>

          {/* Bottom spacing */}
          <View style={styles.bottomSpacing} />
        </Animated.ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40, // Space for floating tab bar
  },
  
  // Top Navigation Bar
  topNavBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Platform.OS === 'ios' ? Spacing.lg : Spacing.md,
    backgroundColor: 'transparent',
  },
  topNavLeft: {
    flex: 1,
  },
  topNavRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  topNotificationButton: {
    position: 'relative',
    borderRadius: 25,
    overflow: 'hidden',
    ...Shadows.md,
  },
  topNotificationGradient: {
    padding: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  topBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: 'white',
  },
  topBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  topProfileButton: {
    borderRadius: 25,
    overflow: 'hidden',
    ...Shadows.md,
  },
  topProfileGradient: {
    padding: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  
  // Enhanced Header
  header: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 16,
  },
  headerLeft: {
    flex: 1,
    minWidth: 200,
  },
  greetingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  greeting: {
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: Typography.letterSpacing.tight,
    flexShrink: 1,
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  onlineIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00FF88',
    marginLeft: 12,
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  sparkleIcon: {
    marginLeft: 8,
  },
  userName: {
    color: '#1F2937',
    marginBottom: 8,
    fontWeight: '600',
    flexShrink: 1,
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  journeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  journeyText: {
    color: '#374151',
    fontWeight: '500',
    flexShrink: 1,
  },

  


  
  // Enhanced Cards
  card: {
    marginBottom: Spacing['3xl'],
    borderRadius: BorderRadius['3xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  cardBlurView: {
    borderRadius: BorderRadius['3xl'],
    overflow: 'hidden',
  },
  cardGradient: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  cardHeader: {
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  
  // Verse Card
  verseCard: {
    marginBottom: 32,
    marginHorizontal: 20,
  },
  verseCardGradient: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  verseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  verseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verseBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  verseDate: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  verseReferenceContainer: {
    marginBottom: 16,
  },
  verseReferenceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
  },
  verseContentContainer: {
    marginBottom: 24,
  },
  verseLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  verseLoadingText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
  },
  verseContentText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  verseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  verseReadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  verseReadButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  verseReadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  verseStats: {
    flexDirection: 'row',
    gap: 16,
  },
  verseStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verseStatText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  
  // Enhanced Section Headers
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#1F2937',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    letterSpacing: Typography.letterSpacing.tight,
    flexShrink: 1,
  },
  
  // Enhanced Quick Actions
  quickActionsContainer: {
    marginBottom: 40,
    paddingHorizontal: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  quickActionCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  quickActionGradient: {
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  quickActionIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  quickActionTitle: {
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  quickActionSubtitle: {
    color: '#374151',
    textAlign: 'center',
  },
  
  // Additional utility styles
  textCenter: {
    textAlign: 'center',
  },
  textLeft: {
    textAlign: 'left',
  },
  textRight: {
    textAlign: 'right',
  },
  bottomSpacing: {
    height: 30,
  },
  
  // Modern Verse Reference Styling
  verseReferenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  verseBook: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
    letterSpacing: 0.5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  verseNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  verseChapter: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3B82F6',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  verseSeparator: {
    fontSize: 18,
    color: '#3B82F6',
    fontWeight: '700',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  verseVerse: {
    fontSize: 18,
    color: '#3B82F6',
    fontWeight: '700',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  
  // Modern Bible Text Formatting
  bibleParagraph: {
    marginBottom: 24,
    paddingHorizontal: 8,
  } as const,
  bibleVerse: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  } as const,
  verseNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary[600],
    minWidth: 35,
    textAlign: 'right',
    paddingRight: 12,
    borderRightWidth: 2,
    borderRightColor: Colors.primary[200],
    paddingTop: 2,
  } as const,
  verseContent: {
    flex: 1,
    color: Colors.neutral[800],
    lineHeight: 24,
    fontWeight: Typography.weights.medium,
    letterSpacing: 0.3,
  } as const,
  bibleTextContainer: {
    paddingHorizontal: 0,
    marginBottom: 16,
  },

  // Modernized Daily Progress Section
  dailyProgressContainer: {
    marginBottom: 32,
  },
  dailyProgressCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    padding: 24,
    marginBottom: 32,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  dailyProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  dailyProgressTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 6,
    letterSpacing: Typography.letterSpacing.tight,
    flexShrink: 1,
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dailyProgressBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  dailyProgressBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  progressCircleSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  progressCircleWrapper: {
    position: 'relative',
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircle: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 100,
    backgroundColor: 'white',
    ...Shadows.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderWidth: 4,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 100,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    transform: [{ rotate: '0deg' }],
  },
  progressPercentage: {
    fontSize: 36,
    fontWeight: '800',
    color: '#3B82F6',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  streakSection: {
    alignItems: 'center',
  },
  streakLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
    marginBottom: 8,
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  streakDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakEmoji: {
    fontSize: 32,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});