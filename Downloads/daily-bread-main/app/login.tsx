import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Animated,
  Dimensions,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Sparkles, Heart, Book, Moon, Shield, ArrowRight, Star, Zap, Globe, Eye, EyeOff, Lock, User } from 'lucide-react-native';
import { Colors } from '@/constants/DesignTokens';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(100)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous animations
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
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

    rotateAnimation.start();
    pulseAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, []);

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Information', 'Please enter both email and password');
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await signInWithEmail(email.trim(), password);
      
      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          Alert.alert('Invalid Credentials', 'Please check your email and password and try again.');
        } else if (error.message?.includes('Network connection failed')) {
          Alert.alert('Connection Error', 'Unable to connect to the server. Please check your internet connection and try again.');
        } else {
          Alert.alert('Sign In Error', error.message || 'Failed to sign in. Please try again.');
        }
      } else if (data?.user) {
        // Don't navigate here - let the root layout handle it
        console.log('Sign in successful, user:', data.user.id);
      }
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Connection Error', 'Unable to connect to the server. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = () => {
    router.push('/signup');
  };

  const features = [
    {
      icon: <Book size={28} color="white" />,
      title: 'Bible Study',
      description: 'AI-powered scripture insights',
      gradient: ['#667eea', '#764ba2'],
      delay: 0,
    },
    {
      icon: <Heart size={28} color="white" />,
      title: 'Prayer Tracker',
      description: 'Track prayers & see answers',
      gradient: ['#f093fb', '#f5576c'],
      delay: 200,
    },
    {
      icon: <Moon size={28} color="white" />,
      title: 'Dream Interpretation',
      description: 'Understand your dreams with biblical wisdom',
      gradient: ['#6366F1', '#8B5CF6'],
      delay: 400,
    },
    {
      icon: <Sparkles size={28} color="white" />,
      title: 'AI Assistant',
      description: 'Biblical guidance & wisdom',
      gradient: ['#43e97b', '#38f9d7'],
      delay: 600,
    },
  ];

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Animated Background */}
      <LinearGradient
        colors={Colors.gradients.etherealSunset}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Floating Elements */}
        <Animated.View style={[styles.floatingElement, styles.element1, { transform: [{ rotate: spin }] }]}>
          <LinearGradient colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']} style={styles.floatingCircle}>
            <Star size={20} color="rgba(255,255,255,0.6)" />
          </LinearGradient>
        </Animated.View>
        
        <Animated.View style={[styles.floatingElement, styles.element2, { transform: [{ rotate: spin }, { scale: pulseAnim }] }]}>
          <LinearGradient colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']} style={styles.floatingCircle}>
            <Zap size={16} color="rgba(255,255,255,0.5)" />
          </LinearGradient>
        </Animated.View>
        
        <Animated.View style={[styles.floatingElement, styles.element3, { transform: [{ rotate: spin }] }]}>
          <LinearGradient colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)']} style={styles.floatingCircle}>
            <Globe size={18} color="rgba(255,255,255,0.4)" />
          </LinearGradient>
        </Animated.View>

        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.ScrollView 
            style={[styles.scrollView, { opacity: fadeAnim }]} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Hero Section */}
            <Animated.View style={[styles.heroSection, { transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }]}>
              {/* Logo */}
              <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.1)']}
                  style={styles.logoWrapper}
                >
                  <LinearGradient
                    colors={['#FFD700', '#FFA500']}
                    style={styles.logoInner}
                  >
                    <Book size={40} color="white" />
                  </LinearGradient>
                </LinearGradient>
                
                {/* Floating sparkles around logo */}
                <Animated.View style={[styles.sparkle, styles.sparkle1, { transform: [{ rotate: spin }] }]}>
                  <Sparkles size={12} color="#FFD700" />
                </Animated.View>
                <Animated.View style={[styles.sparkle, styles.sparkle2, { transform: [{ rotate: spin }] }]}>
                  <Sparkles size={8} color="#FFD700" />
                </Animated.View>
                <Animated.View style={[styles.sparkle, styles.sparkle3, { transform: [{ rotate: spin }] }]}>
                  <Sparkles size={10} color="#FFD700" />
                </Animated.View>
              </Animated.View>
              
              <Text style={styles.welcomeText}>Welcome to</Text>
              <Text style={styles.appName}>Spiritual Journey</Text>
              <Text style={styles.tagline}>
                Your AI-powered companion for faith, prayer, and spiritual growth
              </Text>
            </Animated.View>

            {/* Login Form */}
            <Animated.View style={[styles.loginSection, { transform: [{ scale: scaleAnim }] }]}>
              <BlurView intensity={20} style={styles.loginCard}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)']}
                  style={styles.loginCardInner}
                >
                  <Text style={styles.loginTitle}>Sign In</Text>
                  <Text style={styles.loginSubtitle}>
                    Enter your email and password to continue
                  </Text>
                  
                  {/* Email Input */}
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                        style={styles.inputGradient}
                      >
                        <View style={styles.inputIconContainer}>
                          <Mail size={20} color="rgba(255, 255, 255, 0.8)" />
                        </View>
                        <TextInput
                          style={styles.textInput}
                          placeholder="Enter your email"
                          placeholderTextColor={Colors.neutral[500]}
                          value={email}
                          onChangeText={setEmail}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                      </LinearGradient>
                    </View>
                  </View>

                  {/* Password Input */}
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                        style={styles.inputGradient}
                      >
                        <View style={styles.inputIconContainer}>
                          <Lock size={20} color="rgba(255, 255, 255, 0.8)" />
                        </View>
                        <TextInput
                          style={styles.textInput}
                          placeholder="Enter your password"
                          placeholderTextColor={Colors.neutral[500]}
                          value={password}
                          onChangeText={setPassword}
                          secureTextEntry={!showPassword}
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                        <TouchableOpacity
                          style={styles.eyeButton}
                          onPress={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff size={20} color="rgba(255, 255, 255, 0.8)" />
                          ) : (
                            <Eye size={20} color="rgba(255, 255, 255, 0.8)" />
                          )}
                        </TouchableOpacity>
                      </LinearGradient>
                    </View>
                  </View>

                  {/* Sign In Button */}
                  <TouchableOpacity
                    style={[styles.signInButton, loading && styles.signInButtonDisabled]}
                    onPress={handleSignIn}
                    disabled={loading}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={loading ? ['#9CA3AF', '#6B7280'] : ['#4285F4', '#1a73e8']}
                      style={styles.signInButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <View style={styles.signInButtonContent}>
                        <Text style={styles.signInButtonText}>
                          {loading ? 'Signing in...' : 'Sign In'}
                        </Text>
                        <View style={styles.arrowContainer}>
                          <ArrowRight size={20} color="white" />
                        </View>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Sign Up Link */}
                  <View style={styles.signUpContainer}>
                    <Text style={styles.signUpText}>Don't have an account? </Text>
                    <TouchableOpacity onPress={handleSignUp}>
                      <Text style={styles.signUpLink}>Sign Up</Text>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </BlurView>
            </Animated.View>

            {/* Features Grid */}
            <Animated.View style={[styles.featuresSection, { transform: [{ scale: scaleAnim }] }]}>
              <Text style={styles.featuresTitle}>Discover Your Faith</Text>
              <View style={styles.featuresGrid}>
                {features.map((feature, index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.featureCard,
                      {
                        opacity: fadeAnim,
                        transform: [{
                          translateY: slideAnim.interpolate({
                            inputRange: [0, 100],
                            outputRange: [0, 100 + (index * 20)],
                          })
                        }]
                      }
                    ]}
                  >
                    <TouchableOpacity activeOpacity={0.8}>
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)']}
                        style={styles.featureCardInner}
                      >
                        <LinearGradient
                          colors={feature.gradient}
                          style={styles.featureIcon}
                        >
                          {feature.icon}
                        </LinearGradient>
                        <Text style={styles.featureTitle}>{feature.title}</Text>
                        <Text style={styles.featureDescription}>{feature.description}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>

            {/* Trust Section */}
            <Animated.View style={[styles.trustSection, { transform: [{ scale: scaleAnim }] }]}>
              <BlurView intensity={20} style={styles.trustCard}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                  style={styles.trustCardInner}
                >
                  <View style={styles.trustHeader}>
                    <LinearGradient
                      colors={['#10B981', '#059669']}
                      style={styles.trustIcon}
                    >
                      <Shield size={24} color="white" />
                    </LinearGradient>
                    <Text style={styles.trustTitle}>Secure & Private</Text>
                  </View>
                  <Text style={styles.trustDescription}>
                    Your spiritual journey is personal. We use secure authentication 
                    to protect your data while keeping your prayers and reflections private.
                  </Text>
                  <View style={styles.trustFeatures}>
                    {['End-to-end encryption', 'Private prayer journal', 'Secure cloud sync'].map((feature, index) => (
                      <View key={index} style={styles.trustFeature}>
                        <View style={styles.trustDot} />
                        <Text style={styles.trustFeatureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                </LinearGradient>
              </BlurView>
            </Animated.View>

            {/* Bottom Spacing */}
            <View style={styles.bottomSpacing} />
          </Animated.ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
    position: 'relative',
  },
  keyboardView: {
    flex: 1,
  },
  
  // Floating Elements
  floatingElement: {
    position: 'absolute',
    zIndex: 1,
  },
  element1: {
    top: height * 0.15,
    right: width * 0.1,
  },
  element2: {
    top: height * 0.4,
    left: width * 0.05,
  },
  element3: {
    top: height * 0.7,
    right: width * 0.15,
  },
  floatingCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  
  // Hero Section
  heroSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 32,
  },
  logoWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  logoInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: {
    position: 'absolute',
  },
  sparkle1: {
    top: -10,
    right: -10,
  },
  sparkle2: {
    bottom: 10,
    left: -15,
  },
  sparkle3: {
    top: 20,
    left: -20,
  },
  welcomeText: {
    fontSize: 20,
    color: Colors.neutral[600],
    marginBottom: 8,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  appName: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.neutral[800],
    marginBottom: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    fontWeight: '400',
  },

  // Login Section
  loginSection: {
    marginBottom: 40,
  },
  loginCard: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  loginCardInner: {
    padding: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.neutral[800],
    marginBottom: 8,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },

  // Input Styles
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputIconContainer: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.neutral[800],
    fontWeight: '500',
  },
  eyeButton: {
    padding: 4,
  },

  // Sign In Button
  signInButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 20,
  },
  signInButtonDisabled: {
    opacity: 0.7,
  },
  signInButtonGradient: {
    borderRadius: 16,
  },
  signInButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  signInButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.neutral[800],
  },
  arrowContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Sign Up Link
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signUpText: {
    fontSize: 14,
    color: Colors.neutral[600],
  },
  signUpLink: {
    fontSize: 14,
    color: Colors.neutral[800],
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // Features Section
  featuresSection: {
    marginBottom: 40,
  },
  featuresTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.neutral[800],
    textAlign: 'center',
    marginBottom: 32,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - 64) / 2,
    borderRadius: 20,
    overflow: 'hidden',
  },
  featureCardInner: {
    padding: 24,
    alignItems: 'center',
    minHeight: 160,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.neutral[800],
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 13,
    color: Colors.neutral[600],
    textAlign: 'center',
    lineHeight: 18,
  },

  // Trust Section
  trustSection: {
    marginBottom: 40,
  },
  trustCard: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  trustCardInner: {
    padding: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  trustHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  trustIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.neutral[800],
  },
  trustDescription: {
    fontSize: 15,
    color: Colors.neutral[600],
    lineHeight: 22,
    marginBottom: 20,
  },
  trustFeatures: {
    gap: 12,
  },
  trustFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trustDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  trustFeatureText: {
    fontSize: 14,
    color: Colors.neutral[600],
    fontWeight: '500',
  },

  bottomSpacing: {
    height: 40,
  },
});