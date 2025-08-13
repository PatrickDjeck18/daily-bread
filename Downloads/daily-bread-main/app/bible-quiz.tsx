import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Animated,
  Dimensions,
  StatusBar,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Trophy, Clock, Zap, Target, Star, CircleCheck as CheckCircle, Circle as XCircle, Lightbulb, RotateCcw, Play, Pause, Award, Brain, BookOpen, Sparkles, Timer, CircleHelp as HelpCircle } from 'lucide-react-native';
import { router } from 'expo-router';
import { useQuiz } from '@/hooks/useQuiz';
import { Colors } from '@/constants/DesignTokens';

const { width, height } = Dimensions.get('window');

interface QuizOption {
  id: number;
  text: string;
  isCorrect: boolean;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  explanation: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  testament: 'old' | 'new';
  book_reference: string;
  verse_reference: string;
}

export default function BibleQuizScreen() {
  const { quizState, startNewQuiz, answerQuestion, usePowerUp, getQuizStats } = useQuiz();
  
  // Quiz state
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [showPowerUpModal, setShowPowerUpModal] = useState(false);
  const [selectedPowerUp, setSelectedPowerUp] = useState<'hints' | 'fifty_fifty' | 'extra_time' | null>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const questionSlideAnim = useRef(new Animated.Value(0)).current;
  const optionAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  // Timer ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sample quiz data (in a real app, this would come from your database)
  const sampleQuestions: QuizQuestion[] = [
    {
      id: '1',
      question: 'Who was the first man created by God according to the Bible?',
      options: [
        { id: 0, text: 'Noah', isCorrect: false },
        { id: 1, text: 'Adam', isCorrect: true },
        { id: 2, text: 'Abraham', isCorrect: false },
        { id: 3, text: 'Moses', isCorrect: false },
      ],
      explanation: 'Adam was the first man created by God in the Garden of Eden, as described in Genesis 2:7.',
      category: 'Creation',
      difficulty: 'easy',
      testament: 'old',
      book_reference: 'Genesis',
      verse_reference: 'Genesis 2:7',
    },
    {
      id: '2',
      question: 'How many disciples did Jesus choose?',
      options: [
        { id: 0, text: '10', isCorrect: false },
        { id: 1, text: '11', isCorrect: false },
        { id: 2, text: '12', isCorrect: true },
        { id: 3, text: '13', isCorrect: false },
      ],
      explanation: 'Jesus chose 12 disciples to follow Him and spread His teachings, as recorded in the Gospels.',
      category: 'Jesus & Disciples',
      difficulty: 'easy',
      testament: 'new',
      book_reference: 'Matthew',
      verse_reference: 'Matthew 10:1-4',
    },
    {
      id: '3',
      question: 'What did God create on the first day?',
      options: [
        { id: 0, text: 'Light', isCorrect: true },
        { id: 1, text: 'Water', isCorrect: false },
        { id: 2, text: 'Land', isCorrect: false },
        { id: 3, text: 'Animals', isCorrect: false },
      ],
      explanation: 'On the first day, God said "Let there be light," and there was light, as described in Genesis 1:3.',
      category: 'Creation',
      difficulty: 'easy',
      testament: 'old',
      book_reference: 'Genesis',
      verse_reference: 'Genesis 1:3',
    },
    {
      id: '4',
      question: 'Who betrayed Jesus for 30 pieces of silver?',
      options: [
        { id: 0, text: 'Peter', isCorrect: false },
        { id: 1, text: 'John', isCorrect: false },
        { id: 2, text: 'Judas Iscariot', isCorrect: true },
        { id: 3, text: 'Thomas', isCorrect: false },
      ],
      explanation: 'Judas Iscariot betrayed Jesus to the chief priests for 30 pieces of silver, as recorded in Matthew 26:14-16.',
      category: 'Jesus & Disciples',
      difficulty: 'medium',
      testament: 'new',
      book_reference: 'Matthew',
      verse_reference: 'Matthew 26:14-16',
    },
    {
      id: '5',
      question: 'What is the shortest verse in the Bible?',
      options: [
        { id: 0, text: 'God is love.', isCorrect: false },
        { id: 1, text: 'Jesus wept.', isCorrect: true },
        { id: 2, text: 'Be still.', isCorrect: false },
        { id: 3, text: 'Pray always.', isCorrect: false },
      ],
      explanation: 'John 11:35 "Jesus wept" is the shortest verse in the Bible, showing Jesus\' humanity and compassion.',
      category: 'Bible Facts',
      difficulty: 'medium',
      testament: 'new',
      book_reference: 'John',
      verse_reference: 'John 11:35',
    },
  ];

  const [questions] = useState<QuizQuestion[]>(sampleQuestions);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(questions[0]);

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

    // Start timer
    startTimer();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Animate progress bar
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();

    // Animate question entrance
    Animated.sequence([
      Animated.timing(questionSlideAnim, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(questionSlideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate options entrance
    optionAnimations.forEach((anim, index) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    });
  }, [currentQuestionIndex]);

  // Pulse animation for active elements
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const startTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeUp = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    if (!isAnswered) {
      Alert.alert('Time\'s Up!', 'Moving to the next question...');
      handleNextQuestion();
    }
  };

  const handleAnswerSelect = async (optionId: number) => {
    if (isAnswered) return;

    setSelectedAnswer(optionId);
    setIsAnswered(true);

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Animate selected option
    Animated.spring(optionAnimations[optionId], {
      toValue: 1.1,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start();

    const isCorrect = currentQuestion?.options[optionId]?.isCorrect || false;
    
    if (isCorrect) {
      setScore(prev => prev + 100);
      setCorrectAnswers(prev => prev + 1);
    }

    // Show explanation after a delay
    setTimeout(() => {
      setShowExplanation(true);
    }, 1000);

    // Auto-advance after showing explanation
    setTimeout(() => {
      handleNextQuestion();
    }, 3000);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      // Reset animations
      optionAnimations.forEach(anim => anim.setValue(0));
      
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentQuestion(questions[currentQuestionIndex + 1]);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowExplanation(false);
      setTimeLeft(45);
      startTimer();
    } else {
      // Quiz completed
      setShowResults(true);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setCurrentQuestion(questions[0]);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setShowExplanation(false);
    setShowResults(false);
    setScore(0);
    setCorrectAnswers(0);
    setTimeLeft(45);
    
    // Reset animations
    optionAnimations.forEach(anim => anim.setValue(0));
    progressAnim.setValue(0);
    
    startTimer();
  };

  const handleUsePowerUp = (type: 'hints' | 'fifty_fifty' | 'extra_time') => {
    setSelectedPowerUp(type);
    setShowPowerUpModal(true);
  };

  const confirmPowerUp = () => {
    if (!selectedPowerUp) return;

    switch (selectedPowerUp) {
      case 'hints':
        Alert.alert('Hint', currentQuestion?.explanation || 'No hint available');
        break;
      case 'fifty_fifty':
        // Remove two wrong answers
        Alert.alert('50/50', 'Two incorrect answers have been removed!');
        break;
      case 'extra_time':
        setTimeLeft(prev => prev + 30);
        Alert.alert('Extra Time', '+30 seconds added!');
        break;
    }

    setShowPowerUpModal(false);
    setSelectedPowerUp(null);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getTimerColor = () => {
    if (timeLeft > 30) return '#10B981';
    if (timeLeft > 15) return '#F59E0B';
    return '#EF4444';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreGrade = () => {
    const percentage = (correctAnswers / questions.length) * 100;
    if (percentage >= 90) return { grade: 'A+', color: '#10B981', message: 'Excellent!' };
    if (percentage >= 80) return { grade: 'A', color: '#22C55E', message: 'Great job!' };
    if (percentage >= 70) return { grade: 'B', color: '#F59E0B', message: 'Good work!' };
    if (percentage >= 60) return { grade: 'C', color: '#F97316', message: 'Keep studying!' };
    return { grade: 'D', color: '#EF4444', message: 'Try again!' };
  };

  if (showResults) {
    const grade = getScoreGrade();
    
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={Colors.gradients.etherealSunset as any}
          style={styles.gradient}
        >
          <Animated.View style={[styles.resultsContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.resultsHeader}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <ArrowLeft size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.resultsTitle}>Quiz Complete!</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.resultsCard}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
                style={styles.resultsCardGradient}
              >
                <Animated.View style={[styles.gradeContainer, { transform: [{ scale: pulseAnim }] }]}>
                  <LinearGradient
                    colors={[grade.color, `${grade.color}CC`]}
                    style={styles.gradeCircle}
                  >
                    <Text style={styles.gradeText}>{grade.grade}</Text>
                  </LinearGradient>
                  <Text style={styles.gradeMessage}>{grade.message}</Text>
                </Animated.View>

                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Trophy size={24} color="#FFD700" />
                    <Text style={styles.statNumber}>{score}</Text>
                    <Text style={styles.statLabel}>Score</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Target size={24} color="#10B981" />
                    <Text style={styles.statNumber}>{correctAnswers}/{questions.length}</Text>
                    <Text style={styles.statLabel}>Correct</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Clock size={24} color="#3B82F6" />
                    <Text style={styles.statNumber}>{Math.round(((correctAnswers / questions.length) * 100))}%</Text>
                    <Text style={styles.statLabel}>Accuracy</Text>
                  </View>
                </View>

                <View style={styles.resultsActions}>
                  <TouchableOpacity style={styles.restartButton} onPress={handleRestartQuiz}>
                    <LinearGradient
                      colors={['#8B5CF6', '#7C3AED']}
                      style={styles.restartGradient}
                    >
                      <RotateCcw size={20} color="white" />
                      <Text style={styles.restartText}>Try Again</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.homeButton} onPress={() => router.back()}>
                    <Text style={styles.homeText}>Back to Home</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          </Animated.View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={Colors.gradients.etherealSunset as any}
          style={styles.gradient}
        >
          <Animated.View style={[styles.startScreen, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.startHeader}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <ArrowLeft size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.startTitle}>Bible Quiz</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.startCard}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
                style={styles.startCardGradient}
              >
                <Animated.View style={[styles.quizIcon, { transform: [{ scale: pulseAnim }] }]}>
                  <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.quizIconGradient}
                  >
                    <Brain size={48} color="white" />
                  </LinearGradient>
                </Animated.View>

                <Text style={styles.startCardTitle}>Test Your Bible Knowledge</Text>
                <Text style={styles.startCardSubtitle}>
                  Challenge yourself with questions from both Old and New Testament
                </Text>

                <View style={styles.quizFeatures}>
                  <View style={styles.featureItem}>
                    <BookOpen size={20} color="#667eea" />
                    <Text style={styles.featureText}>{questions.length} Questions</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Timer size={20} color="#667eea" />
                    <Text style={styles.featureText}>45 seconds per question</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Zap size={20} color="#667eea" />
                    <Text style={styles.featureText}>Power-ups available</Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.startQuizButton} onPress={handleRestartQuiz}>
                  <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.startQuizGradient}
                  >
                    <Play size={24} color="white" />
                    <Text style={styles.startQuizText}>Start Quiz</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </Animated.View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={Colors.gradients.etherealSunset as any}
        style={styles.gradient}
      >
        <Animated.ScrollView 
          style={[styles.scrollView, { opacity: fadeAnim }]} 
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View style={[styles.header, { transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Bible Quiz</Text>
              <Text style={styles.headerSubtitle}>Question {currentQuestionIndex + 1} of {questions.length}</Text>
            </View>
            <TouchableOpacity style={styles.pauseButton}>
              <Pause size={24} color="white" />
            </TouchableOpacity>
          </Animated.View>

          {/* Progress Bar */}
          <Animated.View style={[styles.progressContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                    })
                  }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {currentQuestionIndex + 1}/{questions.length}
            </Text>
          </Animated.View>

          {/* Timer & Score */}
          <Animated.View style={[styles.gameStats, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.timerContainer}>
              <LinearGradient
                colors={[getTimerColor(), `${getTimerColor()}CC`]}
                style={styles.timerGradient}
              >
                <Clock size={20} color="white" />
                <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              </LinearGradient>
            </View>
            
            <View style={styles.scoreContainer}>
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                style={styles.scoreGradient}
              >
                <Star size={20} color="white" />
                <Text style={styles.scoreText}>{score}</Text>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Power-ups */}
          <Animated.View style={[styles.powerUpsContainer, { transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity 
              style={styles.powerUpButton}
              onPress={() => handleUsePowerUp('hints')}
            >
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                style={styles.powerUpGradient}
              >
                <Lightbulb size={16} color="white" />
                <Text style={styles.powerUpText}>Hint (2)</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.powerUpButton}
              onPress={() => handleUsePowerUp('fifty_fifty')}
            >
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                style={styles.powerUpGradient}
              >
                <Target size={16} color="white" />
                <Text style={styles.powerUpText}>50/50 (1)</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.powerUpButton}
              onPress={() => handleUsePowerUp('extra_time')}
            >
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
                style={styles.powerUpGradient}
              >
                <Clock size={16} color="white" />
                <Text style={styles.powerUpText}>+Time (3)</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Question Card */}
          <Animated.View style={[
            styles.questionCard, 
            { 
              transform: [{ scale: scaleAnim }, { translateY: questionSlideAnim }] 
            }
          ]}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
              style={styles.questionCardGradient}
            >
              <View style={styles.questionHeader}>
                <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(currentQuestion.difficulty) }]}>
                  <Text style={styles.difficultyText}>{currentQuestion.difficulty.toUpperCase()}</Text>
                </View>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{currentQuestion.category}</Text>
                </View>
              </View>
              
              <Text style={styles.questionText}>{currentQuestion.question}</Text>
              
              <View style={styles.questionMeta}>
                <Text style={styles.questionReference}>
                  📖 {currentQuestion.book_reference} • {currentQuestion.verse_reference}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === option.id;
              const isCorrect = option.isCorrect;
              const showResult = isAnswered && isSelected;
              
              return (
                <Animated.View
                  key={option.id}
                  style={[
                    styles.optionWrapper,
                    {
                      opacity: optionAnimations[index],
                      transform: [{ scale: optionAnimations[index] }]
                    }
                  ]}
                >
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      isSelected && styles.selectedOption,
                      showResult && isCorrect && styles.correctOption,
                      showResult && !isCorrect && styles.incorrectOption,
                    ]}
                    onPress={() => handleAnswerSelect(option.id)}
                    disabled={isAnswered}
                  >
                    <LinearGradient
                      colors={
                        showResult && isCorrect 
                          ? ['#10B981', '#059669']
                          : showResult && !isCorrect
                          ? ['#EF4444', '#DC2626']
                          : isSelected
                          ? ['#667eea', '#764ba2']
                          : ['rgba(255, 255, 255, 0.9)', 'rgba(255, 255, 255, 0.8)']
                      }
                      style={styles.optionGradient}
                    >
                      <View style={styles.optionContent}>
                        <View style={styles.optionLeft}>
                          <View style={[
                            styles.optionNumber,
                            { backgroundColor: showResult ? 'rgba(255, 255, 255, 0.3)' : '#667eea' }
                          ]}>
                            <Text style={[
                              styles.optionNumberText,
                              { color: showResult ? 'white' : 'white' }
                            ]}>
                              {String.fromCharCode(65 + index)}
                            </Text>
                          </View>
                          <Text style={[
                            styles.optionText,
                            { color: showResult ? 'white' : '#1F2937' }
                          ]}>
                            {option.text}
                          </Text>
                        </View>
                        
                        {showResult && (
                          <View style={styles.resultIcon}>
                            {isCorrect ? (
                              <CheckCircle size={24} color="white" />
                            ) : (
                              <XCircle size={24} color="white" />
                            )}
                          </View>
                        )}
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          {/* Explanation */}
          {showExplanation && (
            <Animated.View style={[styles.explanationCard, { opacity: fadeAnim }]}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
                style={styles.explanationGradient}
              >
                <View style={styles.explanationHeader}>
                  <HelpCircle size={20} color="#667eea" />
                  <Text style={styles.explanationTitle}>Explanation</Text>
                </View>
                <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
              </LinearGradient>
            </Animated.View>
          )}

          <View style={styles.bottomSpacing} />
        </Animated.ScrollView>

        {/* Power-up Modal */}
        <Modal
          visible={showPowerUpModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPowerUpModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.powerUpModal}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
                style={styles.powerUpModalGradient}
              >
                <Text style={styles.powerUpModalTitle}>Use Power-up?</Text>
                <Text style={styles.powerUpModalText}>
                  {selectedPowerUp === 'hints' && 'Get a helpful hint for this question'}
                  {selectedPowerUp === 'fifty_fifty' && 'Remove two incorrect answers'}
                  {selectedPowerUp === 'extra_time' && 'Add 30 seconds to the timer'}
                </Text>
                
                <View style={styles.powerUpModalActions}>
                  <TouchableOpacity 
                    style={styles.cancelPowerUpButton}
                    onPress={() => setShowPowerUpModal(false)}
                  >
                    <Text style={styles.cancelPowerUpText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.confirmPowerUpButton}
                    onPress={confirmPowerUp}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.confirmPowerUpGradient}
                    >
                      <Text style={styles.confirmPowerUpText}>Use It!</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          </View>
        </Modal>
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 44,
  },

  // Progress Bar
  progressContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },

  // Game Stats
  gameStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  timerContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  timerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  scoreContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  scoreGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },

  // Power-ups
  powerUpsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  powerUpButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  powerUpGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 4,
  },
  powerUpText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },

  // Question Card
  questionCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  questionCardGradient: {
    padding: 24,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
  },
  categoryBadge: {
    backgroundColor: 'rgba(103, 126, 234, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667eea',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 28,
    marginBottom: 16,
    textAlign: 'center',
  },
  questionMeta: {
    alignItems: 'center',
  },
  questionReference: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },

  // Options
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  optionWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  selectedOption: {
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  correctOption: {
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
  },
  incorrectOption: {
    shadowColor: '#EF4444',
    shadowOpacity: 0.3,
  },
  optionGradient: {
    padding: 16,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  optionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionNumberText: {
    fontSize: 16,
    fontWeight: '700',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  resultIcon: {
    marginLeft: 12,
  },

  // Explanation
  explanationCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  explanationGradient: {
    padding: 20,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  explanationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  explanationText: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
  },

  // Start Screen
  startScreen: {
    flex: 1,
    paddingHorizontal: 20,
  },
  startHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 24,
    gap: 16,
  },
  startTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    flex: 1,
    textAlign: 'center',
  },
  startCard: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
    marginTop: 40,
  },
  startCardGradient: {
    padding: 32,
    alignItems: 'center',
  },
  quizIcon: {
    marginBottom: 24,
  },
  quizIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  startCardTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  startCardSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  quizFeatures: {
    gap: 16,
    marginBottom: 32,
    alignSelf: 'stretch',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 16,
    color: '#4B5563',
    fontWeight: '500',
  },
  startQuizButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  startQuizGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 12,
  },
  startQuizText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },

  // Results Screen
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 24,
    gap: 16,
  },
  resultsTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    flex: 1,
    textAlign: 'center',
  },
  resultsCard: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
    marginTop: 40,
  },
  resultsCardGradient: {
    padding: 32,
    alignItems: 'center',
  },
  gradeContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  gradeCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  gradeText: {
    fontSize: 48,
    fontWeight: '900',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  gradeMessage: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 32,
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  resultsActions: {
    gap: 16,
    width: '100%',
  },
  restartButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  restartGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  restartText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  homeButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  homeText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },

  // Power-up Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  powerUpModal: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    overflow: 'hidden',
  },
  powerUpModalGradient: {
    padding: 24,
    alignItems: 'center',
  },
  powerUpModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  powerUpModalText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  powerUpModalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelPowerUpButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  cancelPowerUpText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmPowerUpButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmPowerUpGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmPowerUpText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },

  bottomSpacing: {
    height: 100,
  },
});