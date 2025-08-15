import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  Animated,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ChevronLeft, Trash2, Sparkles, Moon, BookOpen, Star } from 'lucide-react-native';
import { DreamService } from '../lib/services/dreamService';
import { DreamEntry } from '../lib/types/dreams';
import { Colors } from '../constants/DesignTokens';

const { width: screenWidth } = Dimensions.get('window');



export default function DreamInterpretationScreen() {
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [selectedDream, setSelectedDream] = useState<DreamEntry | null>(null);

  // Dream form state
  const [dreamTitle, setDreamTitle] = useState('');
  const [dreamDescription, setDreamDescription] = useState('');
  const [dreamMood, setDreamMood] = useState<'peaceful' | 'anxious' | 'joyful' | 'confused' | 'hopeful'>('peaceful');

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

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

  const moods = [
    { id: 'peaceful', label: 'Peaceful', emoji: '😌', color: '#10B981' },
    { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#F59E0B' },
    { id: 'joyful', label: 'Joyful', emoji: '😊', color: '#3B82F6' },
    { id: 'confused', label: 'Confused', emoji: '😕', color: '#6B7280' },
    { id: 'hopeful', label: 'Hopeful', emoji: '🙏', color: '#8B5CF6' },
  ];

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingDreams, setLoadingDreams] = useState(true);

  useEffect(() => {
    loadDreams();
  }, []);

  const loadDreams = async () => {
    try {
      setLoadingDreams(true);
      const dreamsList = await DreamService.getDreams();
      setDreams(dreamsList);
    } catch (error) {
      console.error('Error loading dreams:', error);
    } finally {
      setLoadingDreams(false);
    }
  };

  const handleAddDream = async () => {
    if (!dreamTitle.trim() || !dreamDescription.trim()) {
      Alert.alert('Missing Information', 'Please fill in both title and description.');
      return;
    }

    // Start analysis
    setIsAnalyzing(true);
    
    try {
      console.log('🚀 Adding and analyzing dream with real AI:', dreamTitle);
      
      // Call the service to add and interpret the dream
      const analyzedDream = await DreamService.addAndInterpretDream({
        dreamTitle: dreamTitle.trim(),
        dreamDescription: dreamDescription.trim(),
        mood: dreamMood
      });

      console.log('✅ Dream added and analyzed with real AI:', analyzedDream);
      
      // Add to local state
      setDreams(prev => [analyzedDream, ...prev]);
      
      // Reset form and close modal properly
      // setShowNewDreamModal(false); // This line is removed
      resetForm();
      
      Alert.alert(
        'Dream Analyzed with AI! ✨',
        'Your dream has been analyzed using advanced AI and biblical wisdom.',
        [{ text: 'View Analysis', onPress: () => setSelectedDream(analyzedDream) }]
      );
      
    } catch (error) {
      console.error('❌ Error adding dream with AI analysis:', error);
      Alert.alert(
        'Error',
        'Failed to analyze your dream with AI. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteDream = async (dreamId: string) => {
    try {
      await DreamService.deleteDream(dreamId);
      setDreams(prev => prev.filter(d => d.id !== dreamId));
      setSelectedDream(null);
      Alert.alert('Success', 'Dream deleted successfully.');
    } catch (error) {
      console.error('Error deleting dream:', error);
      Alert.alert('Error', 'Failed to delete dream.');
    }
  };

  const resetForm = () => {
    setDreamTitle('');
    setDreamDescription('');
    setDreamMood('peaceful');
  };

  // const openNewDreamModal = useCallback(() => { // This function is removed
  //   console.log('🔴 Opening new dream modal');
  //   setShowNewDreamModal(true);
  // }, []);

  // const closeNewDreamModal = useCallback(() => { // This function is removed
  //   console.log('🔴 Closing new dream modal (temporary)');
  //   setShowNewDreamModal(false);
  //   // Don't reset form here to prevent modal from disappearing during typing
  // }, []);

  // const handleModalClose = useCallback(() => { // This function is removed
  //   console.log('🔴 Handling modal close (final)');
  //   setShowNewDreamModal(false);
  //   resetForm(); // Only reset form when modal is actually closed
  // }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  const getMoodEmoji = (mood: string) => {
    const moodData = moods.find(m => m.id === mood);
    return moodData?.emoji || '😐';
  };

  const getSignificanceColor = (significance: string) => {
    switch (significance) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const renderDreamCard = (dream: DreamEntry, index: number) => (
    <Animated.View
      key={dream.id}
      style={[
        styles.dreamCard,
        {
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
      <TouchableOpacity onPress={() => setSelectedDream(dream)}>
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
          style={styles.dreamCardGradient}
        >
          <View style={styles.dreamCardHeader}>
            <View style={styles.dreamCardLeft}>
              <View style={[styles.dreamStatusIcon, { 
                backgroundColor: dream.is_analyzed ? '#10B981' : '#F59E0B' 
              }]}>
                <Text style={styles.dreamStatusEmoji}>
                  {dream.is_analyzed ? '✨' : '⏳'}
                </Text>
              </View>
              <View style={styles.dreamCardInfo}>
                <Text style={styles.dreamTitle}>{dream.title}</Text>
                <Text style={styles.dreamMeta}>
                  {formatDate(dream.date)} • {getMoodEmoji(dream.mood)} {dream.mood}
                  {!dream.is_analyzed && ' • Analysis Pending'}
                </Text>
              </View>
            </View>
            {dream.significance && (
              <View style={[styles.significanceBadge, {
                backgroundColor: getSignificanceColor(dream.significance)
              }]}>
                <Text style={styles.significanceText}>
                  {dream.significance.toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          
          <Text style={styles.dreamDescription} numberOfLines={2}>
            {dream.description}
          </Text>
          
          {dream.is_analyzed && dream.interpretation && (
            <View style={styles.interpretationPreview}>
              <LinearGradient
                colors={['#D1FAE5', '#A7F3D0']}
                style={styles.interpretationBanner}
              >
                <Sparkles size={16} color="#065F46" />
                <Text style={styles.interpretationPreviewText} numberOfLines={2}>
                  {dream.interpretation}
                </Text>
              </LinearGradient>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  const DreamDetailModal = () => (
    <Modal
      visible={selectedDream !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setSelectedDream(null)}
    >
      {selectedDream && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <LinearGradient
            colors={Colors.gradients.etherealSunset as any}
            style={styles.modalGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedDream(null)}>
                <ChevronLeft size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{selectedDream.title}</Text>
              <TouchableOpacity onPress={() => handleDeleteDream(selectedDream.id)}>
                <Trash2 size={24} color="white" />
              </TouchableOpacity>
            </View>
            <ScrollView 
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentContainer}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
              bounces={true}
            >
              <View style={styles.dreamDetailContent}>
                <View style={styles.dreamDetailSection}>
                  <Text style={styles.dreamDetailLabel}>Dream Description</Text>
                  <Text style={styles.dreamDetailText}>{selectedDream.description}</Text>
                </View>
                
                <View style={styles.dreamDetailSection}>
                  <Text style={styles.dreamDetailLabel}>Mood</Text>
                  <View style={styles.dreamDetailMood}>
                    <Text style={styles.dreamDetailMoodEmoji}>
                      {getMoodEmoji(selectedDream.mood)}
                    </Text>
                    <Text style={styles.dreamDetailMoodText}>
                      {selectedDream.mood.charAt(0).toUpperCase() + selectedDream.mood.slice(1)}
                    </Text>
                  </View>
                </View>
                
                {selectedDream.is_analyzed && selectedDream.interpretation && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>AI Interpretation</Text>
                    <LinearGradient
                      colors={['#D1FAE5', '#A7F3D0']}
                      style={styles.interpretationCard}
                    >
                      <View style={styles.interpretationHeader}>
                        <Sparkles size={20} color="#065F46" />
                        <Text style={styles.interpretationTitle}>Biblical Analysis</Text>
                      </View>
                      <Text style={styles.interpretationContent}>
                        {selectedDream.interpretation}
                      </Text>
                    </LinearGradient>
                  </View>
                )}
                
                {selectedDream.spiritual_meaning && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>Spiritual Meaning</Text>
                    <LinearGradient
                      colors={['#FEF3C7', '#FDE68A']}
                      style={styles.spiritualMeaningCard}
                    >
                      <View style={styles.spiritualMeaningHeader}>
                        <Star size={20} color="#D97706" />
                        <Text style={styles.spiritualMeaningTitle}>Spiritual Insights</Text>
                      </View>
                      <Text style={styles.spiritualMeaningContent}>
                        {selectedDream.spiritual_meaning}
                      </Text>
                    </LinearGradient>
                  </View>
                )}
                
                {selectedDream.biblical_insights && selectedDream.biblical_insights.length > 0 && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>Biblical Insights</Text>
                    <View style={styles.biblicalInsightsContainer}>
                      {selectedDream.biblical_insights.map((insight, index) => (
                        <View key={index} style={styles.biblicalInsightCard}>
                          <View style={styles.biblicalInsightIcon}>
                            <BookOpen size={16} color="#7C3AED" />
                          </View>
                          <Text style={styles.biblicalInsightText}>{insight}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                
                {selectedDream.symbols && selectedDream.symbols.length > 0 && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>Dream Symbols</Text>
                    <View style={styles.symbolsContainer}>
                      {selectedDream.symbols.map((symbol, index) => (
                        <View key={index} style={styles.symbolCard}>
                          <View style={styles.symbolHeader}>
                            <Text style={styles.symbolName}>{symbol.symbol}</Text>
                          </View>
                          <Text style={styles.symbolMeaning}>{symbol.meaning}</Text>
                          {symbol.bibleVerse && (
                            <Text style={styles.symbolVerse}>"{symbol.bibleVerse}"</Text>
                          )}
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                
                {selectedDream.prayer && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>Prayer Guidance</Text>
                    <LinearGradient
                      colors={['#DBEAFE', '#BFDBFE']}
                      style={styles.prayerCard}
                    >
                      <View style={styles.prayerHeader}>
                        <Text style={styles.prayerIcon}>🙏</Text>
                        <Text style={styles.prayerTitle}>Prayer for This Dream</Text>
                      </View>
                      <Text style={styles.prayerContent}>
                        {selectedDream.prayer}
                      </Text>
                    </LinearGradient>
                  </View>
                )}
                
                {selectedDream.significance && (
                  <View style={styles.dreamDetailSection}>
                    <Text style={styles.dreamDetailLabel}>Spiritual Significance</Text>
                    <View style={[
                      styles.significanceCard,
                      { backgroundColor: getSignificanceColor(selectedDream.significance) }
                    ]}>
                      <Text style={styles.significanceCardText}>
                        {selectedDream.significance.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                )}
                
                {/* Additional spacing to ensure content is visible */}
                <View style={styles.bottomSpacing} />
              </View>
            </ScrollView>
          </LinearGradient>
        </KeyboardAvoidingView>
      )}
    </Modal>
  );

  // const NewDreamModal = () => ( // This component is removed
  //   <Modal
  //     visible={showNewDreamModal}
  //     animationType="slide"
  //     presentationStyle="pageSheet"
  //     onRequestClose={handleModalClose}
  //     transparent={false}
  //     statusBarTranslucent={true}
  //   >
  //     <KeyboardAvoidingView
  //       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  //       style={styles.modalContainer}
  //       keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
  //     >
  //       <LinearGradient
  //         colors={Colors.gradients.etherealSunset as any}
  //         style={styles.modalGradient}
  //         start={{ x: 0, y: 0 }}
  //         end={{ x: 1, y: 1 }}
  //       >
  //         <View style={styles.modalHeader}>
  //           <TouchableOpacity onPress={handleModalClose}>
  //             <ChevronLeft size={24} color="white" />
  //           </TouchableOpacity>
  //           <Text style={styles.modalTitle}>Record New Dream</Text>
  //           <View style={{ width: 24 }} />
  //         </View>
          
  //         <ScrollView 
  //           style={styles.modalContent}
  //           showsVerticalScrollIndicator={false}
  //           keyboardShouldPersistTaps="handled"
  //           nestedScrollEnabled={true}
  //           bounces={false}
  //         >
  //           <View style={styles.dreamForm}>
  //             <View style={styles.inputGroup}>
  //               <Text style={styles.inputLabel}>Dream Title *</Text>
  //               <TextInput
  //                 style={[styles.input, dreamTitle.length > 0 && styles.inputFocused]}
  //                 placeholder="Give your dream a memorable title..."
  //                 placeholderTextColor="rgba(255, 255, 255, 0.6)"
  //                 value={dreamTitle}
  //                 onChangeText={setDreamTitle}
  //                 maxLength={100}
  //                 autoCorrect={false}
  //                 autoCapitalize="words"
  //                 blurOnSubmit={true}
  //                 textContentType="none"
  //               />
  //               <Text style={styles.charCount}>{dreamTitle.length}/100</Text>
  //             </View>

  //             <View style={styles.inputGroup}>
  //               <Text style={styles.inputLabel}>Dream Description *</Text>
  //               <TextInput
  //                 style={[styles.input, styles.textArea, dreamDescription.length > 0 && styles.inputFocused]}
  //                 placeholder="Describe your dream in detail. Include people, places, emotions, and any significant events..."
  //                 placeholderTextColor="rgba(255, 255, 255, 0.6)"
  //                 value={dreamDescription}
  //                 onChangeText={setDreamDescription}
  //                 multiline
  //                 numberOfLines={6}
  //                 textAlignVertical="top"
  //                 maxLength={1000}
  //                 autoCorrect={false}
  //                 autoCapitalize="sentences"
  //                 blurOnSubmit={true}
  //                 textContentType="none"
  //                 scrollEnabled={true}
  //               />
  //               <Text style={styles.charCount}>{dreamDescription.length}/1000</Text>
  //             </View>

  //             <View style={styles.inputGroup}>
  //               <Text style={styles.inputLabel}>Dream Mood</Text>
  //               <View style={styles.moodSelector}>
  //                 {moods.map((mood) => (
  //                   <TouchableOpacity
  //                     key={mood.id}
  //                     style={[
  //                       styles.moodOption,
  //                       dreamMood === mood.id && [styles.selectedMoodOption, { backgroundColor: mood.color }]
  //                     ]}
  //                     onPress={() => setDreamMood(mood.id as any)}
  //                   >
  //                     <Text style={styles.moodOptionEmoji}>{mood.emoji}</Text>
  //                     <Text style={[
  //                       styles.moodOptionText,
  //                       dreamMood === mood.id && styles.selectedMoodOptionText
  //                     ]}>
  //                       {mood.label}
  //                     </Text>
  //                   </TouchableOpacity>
  //                 ))}
  //               </View>
  //             </View>

  //             {isAnalyzing && (
  //               <View style={styles.analyzingProgress}>
  //                 <LinearGradient
  //                   colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
  //                   style={styles.analyzingProgressCard}
  //                 >
  //                   <Animated.View style={[styles.analyzingIcon, { transform: [{ scale: pulseAnim }] }]}>
  //                     <Sparkles size={24} color="white" />
  //                   </Animated.View>
  //                   <Text style={styles.analyzingTitle}>Analyzing Your Dream</Text>
  //                   <Text style={styles.analyzingSubtitle}>
  //                     Our AI is examining biblical symbols and spiritual meanings...
  //                   </Text>
  //                   <ActivityIndicator size="small" color="white" style={{ marginTop: 16 }} />
  //                 </LinearGradient>
  //               </View>
  //             )}

  //             <TouchableOpacity 
  //               style={[
  //                 styles.saveButton,
  //                 (!dreamTitle.trim() || !dreamDescription.trim()) && styles.saveButtonDisabled,
  //                 isAnalyzing && styles.saveButtonAnalyzing,
  //                 (!dreamTitle.trim() || !dreamDescription.trim()) ? null : styles.saveButtonGlow
  //               ]} 
  //               onPress={handleAddDream}
  //               disabled={!dreamTitle.trim() || !dreamDescription.trim() || isAnalyzing}
  //             >
  //               <LinearGradient
  //                 colors={isAnalyzing 
  //                   ? ['#F59E0B', '#D97706'] 
  //                   : (!dreamTitle.trim() || !dreamDescription.trim()) 
  //                     ? ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']
  //                     : ['#667eea', '#764ba2']
  //               }
  //               start={{ x: 0, y: 0 }}
  //               end={{ x: 1, y: 1 }}
  //               style={styles.saveButtonGradient}
  //             >
  //               <View style={styles.saveButtonContent}>
  //                 {isAnalyzing ? (
  //                   <ActivityIndicator size="small" color="white" />
  //                 ) : (
  //                   <Sparkles size={20} color={(!dreamTitle.trim() || !dreamDescription.trim()) ? 'rgba(255, 255, 255, 0.5)' : 'white'} />
  //                 )}
  //                 <Text style={[
  //                   styles.saveButtonText,
  //                   (!dreamTitle.trim() || !dreamDescription.trim()) && styles.saveButtonTextDisabled
  //                 ]}>
  //                   {isAnalyzing ? 'AI Analysis in Progress...' : 
  //                     (!dreamTitle.trim() || !dreamDescription.trim()) ? 'Fill Required Fields' : 'Analyze with AI'
  //                   }
  //                 </Text>
  //               </View>
  //             </LinearGradient>
  //           </View>
  //         </ScrollView>
  //       </LinearGradient>
  //     </KeyboardAvoidingView>
  //   </Modal>
  // );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="light" />
      <LinearGradient
        colors={Colors.gradients.etherealSunset as any}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.ScrollView 
          style={[styles.scrollView, { opacity: fadeAnim }]} 
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ChevronLeft size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Dream Interpretation</Text>
              <Text style={styles.headerSubtitle}>AI-powered biblical dream analysis</Text>
            </View>
          </Animated.View>

          {/* Overview Card */}
          <Animated.View style={[styles.overviewCard, { transform: [{ scale: scaleAnim }] }]}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
              style={styles.overviewGradient}
            >
              <View style={styles.overviewHeader}>
                <View style={styles.overviewLeft}>
                  <LinearGradient
                    colors={['#8B5CF6', '#7C3AED']}
                    style={styles.overviewIcon}
                  >
                    <Moon size={24} color="white" />
                  </LinearGradient>
                  <View>
                    <Text style={styles.overviewTitle}>Dream Journal</Text>
                    <Text style={styles.overviewSubtitle}>Track your spiritual dreams</Text>
                  </View>
                </View>
                <Animated.View style={[styles.activeIndicator, { transform: [{ scale: pulseAnim }] }]}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeText}>Active</Text>
                </Animated.View>
              </View>
              
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{dreams.length}</Text>
                  <Text style={styles.statLabel}>Total Dreams</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{dreams.filter(d => d.is_analyzed).length}</Text>
                  <Text style={styles.statLabel}>Analyzed</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{dreams.filter(d => d.significance === 'high').length}</Text>
                  <Text style={styles.statLabel}>Significant</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Record New Dream Form */}
          <Animated.View style={[styles.dreamFormCard, { transform: [{ scale: scaleAnim }] }]}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
              style={styles.dreamFormGradient}
            >
              <View style={styles.dreamFormHeader}>
                <Text style={styles.dreamFormTitle}>Record New Dream</Text>
                <Text style={styles.dreamFormSubtitle}>Share your dream for spiritual insights</Text>
              </View>
              
              <View style={styles.dreamForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Dream Title *</Text>
                  <TextInput
                    style={[styles.input, dreamTitle.length > 0 && styles.inputFocused]}
                    placeholder="Give your dream a memorable title..."
                    placeholderTextColor="rgba(0, 0, 0, 0.6)"
                    value={dreamTitle}
                    onChangeText={setDreamTitle}
                    maxLength={100}
                    autoCorrect={false}
                    autoCapitalize="words"
                    blurOnSubmit={true}
                    textContentType="none"
                  />
                  <Text style={styles.charCount}>0/100</Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Dream Description *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea, dreamDescription.length > 0 && styles.inputFocused]}
                    placeholder="Describe your dream in detail. Include people, places, emotions, and any significant events..."
                    placeholderTextColor="rgba(0, 0, 0, 0.6)"
                    value={dreamDescription}
                    onChangeText={setDreamDescription}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                    maxLength={1000}
                    autoCorrect={false}
                    autoCapitalize="sentences"
                    blurOnSubmit={true}
                    textContentType="none"
                    scrollEnabled={true}
                  />
                  <Text style={styles.charCount}>0/1000</Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Dream Mood</Text>
                  <View style={styles.moodSelector}>
                    {moods.map((mood) => (
                      <TouchableOpacity
                        key={mood.id}
                        style={[
                          styles.moodOption,
                          dreamMood === mood.id && [styles.selectedMoodOption, { backgroundColor: mood.color }]
                        ]}
                        onPress={() => setDreamMood(mood.id as any)}
                      >
                        <Text style={styles.moodOptionEmoji}>{mood.emoji}</Text>
                        <Text style={[
                          styles.moodOptionText,
                          dreamMood === mood.id && styles.selectedMoodOptionText
                        ]}>
                          {mood.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {isAnalyzing && (
                  <View style={styles.analyzingProgress}>
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                      style={styles.analyzingProgressCard}
                    >
                      <Animated.View style={[styles.analyzingIcon, { transform: [{ scale: pulseAnim }] }]}>
                        <Sparkles size={24} color="white" />
                      </Animated.View>
                      <Text style={styles.analyzingTitle}>Analyzing Your Dream</Text>
                      <Text style={styles.analyzingSubtitle}>
                        Our AI is examining biblical symbols and spiritual meanings...
                      </Text>
                      <ActivityIndicator size="small" color="white" style={{ marginTop: 16 }} />
                    </LinearGradient>
                  </View>
                )}

                <TouchableOpacity 
                  style={[
                    styles.saveButton,
                    (!dreamTitle.trim() || !dreamDescription.trim()) && styles.saveButtonDisabled,
                    isAnalyzing && styles.saveButtonAnalyzing,
                    (!dreamTitle.trim() || !dreamDescription.trim()) ? null : styles.saveButtonGlow
                  ]} 
                  onPress={handleAddDream}
                  disabled={!dreamTitle.trim() || !dreamDescription.trim() || isAnalyzing}
                >
                  <LinearGradient
                    colors={isAnalyzing 
                      ? ['#F59E0B', '#D97706'] 
                      : (!dreamTitle.trim() || !dreamDescription.trim()) 
                        ? ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']
                        : ['#667eea', '#764ba2']
                  }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.saveButtonGradient}
                  >
                    <View style={styles.saveButtonContent}>
                      {isAnalyzing ? (
                        <ActivityIndicator size="small" color="white" />
                      ) : (
                        <Sparkles size={20} color={(!dreamTitle.trim() || !dreamDescription.trim()) ? 'rgba(255, 255, 255, 0.5)' : 'white'} />
                      )}
                      <Text style={[
                        styles.saveButtonText,
                        (!dreamTitle.trim() || !dreamDescription.trim()) && styles.saveButtonTextDisabled
                      ]}>
                        {isAnalyzing ? 'AI Analysis in Progress...' : 
                          (!dreamTitle.trim() || !dreamDescription.trim()) ? 'Fill Required Fields' : 'Analyze with AI'
                        }
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Dreams List */}
          <View style={styles.dreamsSection}>
            <View style={styles.dreamsSectionHeader}>
              <Text style={styles.sectionTitle}>Your Dreams</Text>
            </View>
            
            {loadingDreams ? (
              <Animated.View style={[styles.loadingState, { opacity: fadeAnim }]}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                  style={styles.loadingStateCard}
                >
                  <ActivityIndicator size="large" color="white" />
                  <Text style={styles.loadingTitle}>Loading Dreams...</Text>
                </LinearGradient>
              </Animated.View>
            ) : dreams.length === 0 ? (
              <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                  style={styles.emptyStateCard}
                >
                  <View style={styles.emptyIcon}>
                    <Moon size={48} color="rgba(255, 255, 255, 0.6)" />
                  </View>
                  <Text style={styles.emptyTitle}>No Dreams Yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Start recording your dreams to unlock spiritual insights and biblical interpretations
                  </Text>
                </LinearGradient>
              </Animated.View>
            ) : (
              <View style={styles.dreamsList}>
                {dreams.map((dream, index) => renderDreamCard(dream, index))}
              </View>
            )}
          </View>

          {/* Bottom spacing */}
          <View style={styles.bottomSpacing} />
        </Animated.ScrollView>

        {/* Modals */}
        <DreamDetailModal />
      </LinearGradient>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 20,
  },
  
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 24,
    gap: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'black',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'black',
    lineHeight: 20,
  },

  // Overview Card
  overviewCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 24,
  },
  overviewGradient: {
    padding: 24,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  overviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  overviewIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  overviewTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
    marginBottom: 4,
  },
  overviewSubtitle: {
    fontSize: 14,
    color: 'black',
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  activeText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: 'black',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'black',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Dreams Section
  dreamsSection: {
    marginBottom: 24,
  },
  dreamsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#374151',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  addDreamButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ scale: 1 }],
  },
  addDreamButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  addDreamButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'black',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  
  // Loading State
  loadingState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingStateCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 16,
    textAlign: 'center',
  },

  // Dream Cards
  dreamsList: {
    gap: 16,
  },
  dreamCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  dreamCardGradient: {
    padding: 20,
  },
  dreamCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  dreamCardLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  dreamStatusIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dreamStatusEmoji: {
    fontSize: 20,
  },
  dreamCardInfo: {
    flex: 1,
  },
  dreamTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  dreamMeta: {
    fontSize: 12,
    color: '#374151',
  },
  significanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  significanceText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
  },
  dreamDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4B5563',
    marginBottom: 16,
  },
  interpretationPreview: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  interpretationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  interpretationPreviewText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },

  // Modal Styles (for DreamDetailModal only)
  modalContainer: {
    flex: 1,
  },
  modalGradient: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  modalContentContainer: {
    paddingBottom: 100, // Add padding at the bottom to prevent content from being cut off
  },

  // Dream Form
  dreamForm: {
    gap: 24,
    paddingBottom: 40,
  },
  inputGroup: {
    gap: 12,
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  inputFocused: {
    borderColor: 'rgba(255, 255, 255, 0.6)',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'right',
  },

  // Mood Selector
  moodSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  selectedMoodOption: {
    transform: [{ scale: 1.05 }],
  },
  moodOptionEmoji: {
    fontSize: 16,
  },
  moodOptionText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  selectedMoodOptionText: {
    color: 'white',
    fontWeight: '600',
  },

  // Dream Detail Modal
  dreamDetailContent: {
    gap: 24,
  },
  dreamDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dreamDetailMeta: {
    gap: 8,
  },
  dreamDetailDate: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  dreamDetailMood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dreamDetailMoodEmoji: {
    fontSize: 18,
  },
  dreamDetailMoodText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
  dreamDetailSignificance: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  dreamDetailSignificanceText: {
    fontSize: 12,
    color: 'black',
    fontWeight: '700',
  },
  dreamDetailDescription: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
  },
  dreamDetailDescriptionText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },

  // Interpretation Sections
  interpretationSection: {
    gap: 12,
  },
  interpretationCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  interpretationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  interpretationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#065F46',
  },
  interpretationContent: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
    fontWeight: '500',
  },
  spiritualMeaningSection: {
    gap: 12,
  },
  spiritualMeaningCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  spiritualMeaningText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },
  biblicalInsightsSection: {
    gap: 12,
  },
  biblicalInsightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  biblicalInsightText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    fontWeight: '500',
  },
  symbolsSection: {
    gap: 12,
  },
  symbolCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  symbolContent: {
    flex: 1,
  },
  symbolName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  symbolMeaning: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  symbolVerse: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  prayerSection: {
    gap: 12,
  },
  prayerCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  prayerText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  pendingAnalysis: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  pendingAnalysisCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  pendingAnalysisTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  pendingAnalysisText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 20,
  },
  pendingAnalysisBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
    borderRadius: 16,
  },
  pendingAnalysisIcon: {
    fontSize: 24,
    color: 'white',
  },
  pendingAnalysisText: {
    flex: 1,
  },
  pendingAnalysisTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  pendingAnalysisSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
  },

  bottomSpacing: {
    height: 100,
  },

  // Dream Form Card
  dreamFormCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 24,
  },
  dreamFormGradient: {
    padding: 24,
  },
  dreamFormHeader: {
    marginBottom: 20,
  },
  dreamFormTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    marginBottom: 4,
  },
  dreamFormSubtitle: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  saveButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ scale: 1 }],
  },
  saveButtonAnalyzing: {
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
    transform: [{ scale: 1.02 }],
  },
  saveButtonGlow: {
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
  saveButtonPressed: {
    transform: [{ scale: 0.95 }],
    shadowOpacity: 0.2,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonGradient: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  saveButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 2,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  saveButtonTextDisabled: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  saveButtonShine: {
    position: 'absolute',
    top: -30,
    left: -60,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    opacity: 0.4,
    transform: [{ rotate: '45deg' }],
  },

  // Analyzing Progress Indicator
  analyzingProgress: {
    marginTop: 20,
    alignItems: 'center',
  },
  analyzingProgressCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  analyzingIcon: {
    marginBottom: 16,
  },
  analyzingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
    marginBottom: 8,
  },
  analyzingSubtitle: {
    fontSize: 14,
    color: 'black',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },

  // Dream Detail Modal (New)
  dreamDetailSection: {
    marginBottom: 24,
    paddingVertical: 8,
  },
  dreamDetailLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dreamDetailText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
    borderRadius: 12,
  },
  significanceCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  significanceCardText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  interpretationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  interpretationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  interpretationContent: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },

  // New styles for dream detail modal
  spiritualMeaningCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  spiritualMeaningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  spiritualMeaningTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#D97706',
  },
  spiritualMeaningContent: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
    fontWeight: '500',
  },
  biblicalInsightsContainer: {
    gap: 12,
  },
  biblicalInsightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  biblicalInsightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  biblicalInsightText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    fontWeight: '500',
  },
  symbolsContainer: {
    gap: 12,
  },
  symbolCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  symbolHeader: {
    backgroundColor: 'rgba(55, 65, 81, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  symbolName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  symbolMeaning: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  symbolVerse: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  prayerCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  prayerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  prayerIcon: {
    fontSize: 24,
  },
  prayerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3B82F6',
  },
  prayerContent: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
    fontStyle: 'italic',
  },


});