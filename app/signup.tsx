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
import { Mail, ArrowLeft, ArrowRight, Star, Zap, Globe, Eye, EyeOff, Lock, User, Sparkles, Book } from 'lucide-react-native';
import { Colors } from '@/constants/DesignTokens';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

export default function SignUpScreen() {
  const { signUpWithEmail } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters long');
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await signUpWithEmail(email.trim(), password, fullName.trim());
      
      if (error) {
        Alert.alert('Sign Up Error', error.message || 'Failed to create account');
      } else if (data?.user) {
        Alert.alert(
          'Account Created Successfully! 🎉',
          'Welcome to your spiritual journey! You can now sign in with your new account.',
          [
            { text: 'Continue to Sign In', onPress: () => router.back() }
          ]
        );
      }
    } catch (error) {
      console.error('Sign up error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.back();
  };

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
            {/* Header */}
            <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }] }]}>
              <TouchableOpacity style={styles.backButton} onPress={handleBackToLogin}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                  style={styles.backButtonGradient}
                >
                  <ArrowLeft size={24} color="white" />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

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
                    <Book size={32} color="white" />
                  </LinearGradient>
                </LinearGradient>
                
                {/* Floating sparkles around logo */}
                <Animated.View style={[styles.sparkle, styles.sparkle1, { transform: [{ rotate: spin }] }]}>
                  <Sparkles size={10} color="#FFD700" />
                </Animated.View>
                <Animated.View style={[styles.sparkle, styles.sparkle2, { transform: [{ rotate: spin }] }]}>
                  <Sparkles size={8} color="#FFD700" />
                </Animated.View>
              </Animated.View>
              
              <Text style={styles.welcomeText}>Join the</Text>
              <Text style={styles.appName}>Spiritual Journey</Text>
              <Text style={styles.tagline}>
                Create your account and begin your faith journey today
              </Text>
            </Animated.View>

            {/* Sign Up Form */}
            <Animated.View style={[styles.signUpSection, { transform: [{ scale: scaleAnim }] }]}>
              <BlurView intensity={20} style={styles.signUpCard}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)']}
                  style={styles.signUpCardInner}
                >
                  <Text style={styles.signUpTitle}>Create Account</Text>
                  <Text style={styles.signUpSubtitle}>
                    Fill in your details to get started
                  </Text>
                  
                  {/* Full Name Input */}
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                        style={styles.inputGradient}
                      >
                        <View style={styles.inputIconContainer}>
                          <User size={20} color="rgba(255, 255, 255, 0.8)" />
                        </View>
                        <TextInput
                          style={styles.textInput}
                          placeholder="Enter your full name"
                          placeholderTextColor={Colors.neutral[500]}
                          value={fullName}
                          onChangeText={setFullName}
                          autoCapitalize="words"
                          autoCorrect={false}
                        />
                      </LinearGradient>
                    </View>
                  </View>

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
                          placeholder="Create a password"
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

                  {/* Confirm Password Input */}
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
                          placeholder="Confirm your password"
                          placeholderTextColor={Colors.neutral[500]}
                          value={confirmPassword}
                          onChangeText={setConfirmPassword}
                          secureTextEntry={!showConfirmPassword}
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                        <TouchableOpacity
                          style={styles.eyeButton}
                          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={20} color="rgba(255, 255, 255, 0.8)" />
                          ) : (
                            <Eye size={20} color="rgba(255, 255, 255, 0.8)" />
                          )}
                        </TouchableOpacity>
                      </LinearGradient>
                    </View>
                  </View>

                  {/* Sign Up Button */}
                  <TouchableOpacity
                    style={[styles.signUpButton, loading && styles.signUpButtonDisabled]}
                    onPress={handleSignUp}
                    disabled={loading}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={loading ? ['#9CA3AF', '#6B7280'] : ['#10B981', '#059669']}
                      style={styles.signUpButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <View style={styles.signUpButtonContent}>
                        <Text style={styles.signUpButtonText}>
                          {loading ? 'Creating Account...' : 'Create Account'}
                        </Text>
                        <View style={styles.arrowContainer}>
                          <ArrowRight size={20} color="white" />
                        </View>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Sign In Link */}
                  <View style={styles.signInContainer}>
                    <Text style={styles.signInText}>Already have an account? </Text>
                    <TouchableOpacity onPress={handleBackToLogin}>
                      <Text style={styles.signInLink}>Sign In</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Terms */}
                  <View style={styles.termsContainer}>
                    <Text style={styles.termsText}>
                      By creating an account, you agree to our{' '}
                      <Text style={styles.termsLink}>Terms of Service</Text>
                      {' '}and{' '}
                      <Text style={styles.termsLink}>Privacy Policy</Text>
                    </Text>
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

  // Header
  header: {
    marginBottom: 20,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
  },
  backButtonGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Hero Section
  heroSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  logoWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  logoInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: {
    position: 'absolute',
  },
  sparkle1: {
    top: -8,
    right: -8,
  },
  sparkle2: {
    bottom: 8,
    left: -12,
  },
  welcomeText: {
    fontSize: 18,
    color: Colors.neutral[600],
    marginBottom: 6,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  appName: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.neutral[800],
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    color: Colors.neutral[600],
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
    fontWeight: '400',
  },

  // Sign Up Section
  signUpSection: {
    marginBottom: 40,
  },
  signUpCard: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  signUpCardInner: {
    padding: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  signUpTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.neutral[800],
    marginBottom: 8,
    textAlign: 'center',
  },
  signUpSubtitle: {
    fontSize: 15,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },

  // Input Styles
  inputContainer: {
    marginBottom: 18,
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

  // Sign Up Button
  signUpButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 20,
    marginTop: 8,
  },
  signUpButtonDisabled: {
    opacity: 0.7,
  },
  signUpButtonGradient: {
    borderRadius: 16,
  },
  signUpButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  signUpButtonText: {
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

  // Sign In Link
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  signInText: {
    fontSize: 14,
    color: Colors.neutral[600],
  },
  signInLink: {
    fontSize: 14,
    color: Colors.neutral[800],
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // Terms
  termsContainer: {
    paddingHorizontal: 10,
  },
  termsText: {
    fontSize: 12,
    color: Colors.neutral[600],
    textAlign: 'center',
    lineHeight: 16,
  },
  termsLink: {
    color: Colors.neutral[800],
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  bottomSpacing: {
    height: 40,
  },
});