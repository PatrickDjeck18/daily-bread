import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  FlatList,
  Animated,
  Dimensions,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import * as Speech from 'expo-speech';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors as DesignColors, Typography, Spacing, Shadows, BorderRadius } from '@/constants/DesignTokens';

const { width, height } = Dimensions.get('window');
const isTablet = width >= 768;

// Responsive utility functions
const getResponsiveValue = (mobile: number, tablet: number, desktop?: number) => {
  if (width >= 1024) return desktop || tablet;
  if (width >= 768) return tablet;
  return mobile;
};

const getResponsiveFontSize = (mobile: number, tablet: number, desktop?: number) => {
  return getResponsiveValue(mobile, tablet, desktop);
};

// Safe color access with fallbacks
const Colors = {
  primary: DesignColors?.primary || {
    50: '#F8F7FF', 100: '#EDEAFF', 200: '#DDD7FF', 300: '#C4B8FF', 400: '#A792FF',
    500: '#8B5CF6', 600: '#7C3AED', 700: '#6D28D9', 800: '#5B21B6', 900: '#4C1D95', 950: '#2E1065'
  },
  secondary: DesignColors?.secondary || {
    50: '#F0FDFA', 100: '#CCFBF1', 200: '#99F6E4', 300: '#5EEAD4', 400: '#2DD4BF',
    500: '#14B8A6', 600: '#0D9488', 700: '#0F766E', 800: '#115E59', 900: '#134E4A', 950: '#042F2E'
  },
  neutral: DesignColors?.neutral || {
    50: '#FAFAF9', 100: '#F5F5F4', 200: '#E7E5E4', 300: '#D6D3D1', 400: '#A8A29E',
    500: '#78716C', 600: '#57534E', 700: '#44403C', 800: '#292524', 900: '#1C1917', 950: '#0C0A09'
  },
  error: DesignColors?.error || {
    50: '#FEF2F2', 100: '#FEE2E2', 200: '#FECACA', 300: '#FCA5A5', 400: '#F87171',
    500: '#EF4444', 600: '#DC2626', 700: '#B91C1C', 800: '#991B1B', 900: '#7F1D1D', 950: '#450A0A'
  },
  success: DesignColors?.success || {
    50: '#F0FDF4', 100: '#DCFCE7', 200: '#BBF7D0', 300: '#86EFAC', 400: '#4ADE80',
    500: '#22C55E', 600: '#16A34A', 700: '#15803D', 800: '#166534', 900: '#14532D', 950: '#052E16'
  },
  warning: DesignColors?.warning || {
    50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D', 400: '#FBBF24',
    500: '#F59E0B', 600: '#D97706', 700: '#B45309', 800: '#92400E', 900: '#78350F'
  },
  gradients: DesignColors?.gradients || {},
  glass: DesignColors?.glass || {}
};
import { 
  Search, 
  ChevronDown, 
  Book, 
  Star, 
  ChevronRight, 
  Clock, 
  Bookmark, 
  Settings, 
  Play, 
  Pause, 
  Volume2, 
  Share, 
  Heart, 
  Filter, 
  Grid2x2 as Grid, 
  Sparkles,
  Eye,
  Headphones,
  Moon,
  Sun,
  Type,
  Palette,
  ArrowLeft,
  Plus,
  Minus,
  RotateCcw,
  ChevronLeft,
  Info,
  X,
  BookOpen,

} from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { BIBLE_BOOKS, OLD_TESTAMENT_BOOKS, NEW_TESTAMENT_BOOKS, BOOK_CATEGORIES, BibleBookInfo, getBookById } from '@/constants/BibleBooks';
import { useBibleAPI } from '../../hooks/useBibleAPI';

interface APIBook {
  id: string;
  translationId: string;
  name: string;
  commonName: string;
  title: string | null;
  order: number;
  numberOfChapters: number;
  firstChapterApiLink: string;
  lastChapterApiLink: string;
  totalNumberOfVerses: number;
  isApocryphal?: boolean;
}

interface MappedBook extends APIBook {
  testament: 'old' | 'new';
  category: string;
  order: number;
  chapters: number;
}

interface APIChapter {
  id: string;
  translationId: string;
  bookId: string;
  chapterNumber: number;
  numberOfVerses: number;
  verses: any[];
}

interface Verse {
  id: string;
  orgId: string;
  bibleId: string;
  bookId: string;
  chapterId: string;
  verse: string;
  text: string;
}

export default function BibleScreen() {
  const { 
    bibles, 
    books, 
    chapters: apiChapters,
    currentPassage, 
    loading, 
    error,
    isOnline,
    rateLimitInfo,
    fetchBibles, 
    fetchBooks, 
    fetchChapters,
    fetchPassage,
    searchVerses,
    comparePassages,
    getBibleStats,
    clearError,
    bookmarks,
    addBookmark,
    removeBookmark,
    isBookmarked,
    toggleBookmark,
    getReadingProgress,
    getOverallReadingProgress,
    getRecentChapters,
    clearOldCache
  } = useBibleAPI();
  
  // State Management
  const [selectedBible, setSelectedBible] = useState('de4e12af7f28f599-02'); // Default to KJV (King James Version)
  const [selectedBook, setSelectedBook] = useState<APIBook | null>(null);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'books' | 'chapters' | 'read' | 'search' | 'bookmarks'>('books');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0); // Normal speed
  const [autoAdvance, setAutoAdvance] = useState(true); // Auto-advance to next chapter
  // bookmarks now comes from useBibleAPI hook
  const [fontSize, setFontSize] = useState(18);
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedTestament, setSelectedTestament] = useState<'all' | 'old' | 'new'>('all');
  const [useStaticBooks, setUseStaticBooks] = useState(true); // Use static Bible books by default
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [bibleStats, setBibleStats] = useState<any>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    // Initialize animations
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

    // Fetch initial data
    initializeBibleData();
  }, []);

  // Monitor error changes and show error modal
  useEffect(() => {
    if (error) {
      setShowErrorModal(true);
    }
  }, [error]);

  useEffect(() => {
    if (bibles.length > 0) {
      console.log('📖 Bibles loaded:', bibles.length, 'bibles');
      console.log('📖 Available bibles:', bibles.map(b => ({ id: b.id, name: b.name, shortName: b.shortName })));
      // setBibleVersions(bibles); // This state is no longer needed for translations
      // Auto-select one of our preferred versions if available, otherwise use first Bible
      const preferredVersions = ['de4e12af7f28f599-02', '65eec8e0b60e121b-01', 'f421fe261da7624f-01'];
      const preferredBible = bibles.find(bible => 
        preferredVersions.includes(bible.id) || 
        preferredVersions.includes(bible.shortName) ||
        preferredVersions.some(v => bible.englishName?.includes(v))
      );
      if (preferredBible) {
        console.log('✅ Preferred Bible found, selecting:', preferredBible.id);
        setSelectedBible(preferredBible.id);
        fetchBooks(preferredBible.id);
        // Fetch Bible statistics
        getBibleStats(preferredBible.id).then(stats => setBibleStats(stats));
      } else if (bibles[0]) {
        console.log('⚠️ Preferred Bible not found, using first available:', bibles[0].id);
        setSelectedBible(bibles[0].id);
        fetchBooks(bibles[0].id);
        // Fetch Bible statistics
        getBibleStats(bibles[0].id).then(stats => setBibleStats(stats));
      }
    }
  }, [bibles]);

  useEffect(() => {
    if (books.length > 0) {
      console.log('📚 Books loaded:', books.length, 'books');
      console.log('📚 First few books:', books.slice(0, 3).map(b => ({ id: b.id, name: b.name, chapters: b.numberOfChapters })));
      // Transform the books to match our APIBook interface
      const transformedBooks: APIBook[] = books.map(book => ({
        id: book.id,
        translationId: book.translationId,
        name: book.name,
        commonName: book.commonName,
        title: book.title,
        order: book.order,
        numberOfChapters: book.numberOfChapters,
        firstChapterApiLink: book.firstChapterApiLink,
        lastChapterApiLink: book.lastChapterApiLink,
        totalNumberOfVerses: book.totalNumberOfVerses,
        isApocryphal: book.isApocryphal
      }));
      
      // Commented out setDisplayBooks(transformedBooks);
      
      // Automatically load chapters for the first book (Genesis) to show content
      if (books.length > 0 && selectedBible) {
        const firstBook = books[0]; // Genesis is typically the first book
        console.log('📖 Auto-loading chapters for first book:', firstBook.name, 'ID:', firstBook.id);
        

        
        fetchChapters(selectedBible, firstBook.id);
        setSelectedBook(firstBook);
      }
    }
  }, [books, selectedBible]);

  // Monitor apiChapters changes
  useEffect(() => {
    console.log('🔄 apiChapters changed:', apiChapters.length, 'chapters');
    if (apiChapters.length > 0) {
      console.log('📖 First few chapters:', apiChapters.slice(0, 3).map(ch => ({
        id: ch.id,
        chapterNumber: ch.chapterNumber,
        bookId: ch.bookId,
        type: typeof ch.chapterNumber
      })));
      
      // Check for duplicates
      const chapterNumbers = apiChapters.map(ch => ch.chapterNumber);
      const uniqueNumbers = [...new Set(chapterNumbers)];
      if (chapterNumbers.length !== uniqueNumbers.length) {
        console.warn('⚠️ Duplicate chapter numbers detected in apiChapters:', {
          total: chapterNumbers.length,
          unique: uniqueNumbers.length,
          duplicates: chapterNumbers.length - uniqueNumbers.length,
          chapterNumbers: chapterNumbers.sort((a, b) => a - b)
        });
      }
    }
  }, [apiChapters]);

  // Memoized valid chapters
  const validChapters = useMemo(() => {
    // Filter out invalid chapters
    const filteredChapters = apiChapters.filter(chapter => 
      chapter && 
      typeof chapter.chapterNumber === 'number' && 
      !isNaN(chapter.chapterNumber) &&
      chapter.chapterNumber > 0
    );
    
    // Remove duplicate chapters by chapter number
    const uniqueChapters = filteredChapters.filter((chapter, index, self) => 
      index === self.findIndex(c => c.chapterNumber === chapter.chapterNumber)
    );
    
    // Log if duplicates were found and removed
    if (filteredChapters.length !== uniqueChapters.length) {
      console.warn('⚠️ Duplicate chapters detected and removed:', {
        original: filteredChapters.length,
        unique: uniqueChapters.length,
        removed: filteredChapters.length - uniqueChapters.length
      });
    }
    
    return uniqueChapters;
  }, [apiChapters]);



  // Monitor viewMode changes
  useEffect(() => {
    if (viewMode === 'chapters') {
      console.log('📚 ViewMode is chapters, apiChapters length:', apiChapters.length);
      console.log('📚 selectedBook:', selectedBook?.name);
    }
  }, [viewMode, apiChapters.length, selectedBook]);

  // Cleanup effect to stop speech when component unmounts
  useEffect(() => {
    return () => {
      if (isPlaying) {
        Speech.stop();
      }
    };
  }, []);

  // Stop speech when leaving read mode
  useEffect(() => {
    if (viewMode !== 'read' && isPlaying) {
      Speech.stop();
      setIsPlaying(false);
    }
  }, [viewMode, isPlaying]);

  const initializeBibleData = async () => {
    try {
      console.log('🔍 Initializing Bible data...');
      console.log('📖 Selected Bible ID:', selectedBible);
      await fetchBibles();
    } catch (error) {
      console.error('❌ Failed to initialize Bible data:', error);
    }
  };

  // Handle book selection
  const handleBookSelect = async (book: APIBook) => {
    console.log('📚 Book selected:', book.name, 'ID:', book.id);
    console.log('📚 Current selectedBible:', selectedBible);
    setSelectedBook(book);
    setViewMode('chapters');
    
    // Use the current selectedBible value
    const currentBible = selectedBible;
    console.log('🔍 Using Bible ID for chapters:', currentBible);
    
    try {
      console.log('🔍 Fetching chapters for book:', book.id, 'Bible:', currentBible);
      await fetchChapters(currentBible, book.id);
      console.log('✅ Chapters fetched successfully');
    } catch (error) {
      console.error('❌ Failed to fetch chapters:', error);
      Alert.alert('Error', 'Failed to load chapters. Please try again.');
    }
  };

  // Handle chapter selection
  const handleChapterSelect = async (chapter: APIChapter) => {
    console.log('🎯 handleChapterSelect called with chapter:', {
      id: chapter.id,
      chapterNumber: chapter.chapterNumber,
      bookId: chapter.bookId,
      selectedBook: selectedBook?.id,
      chapterType: typeof chapter.chapterNumber,
      chapterKeys: Object.keys(chapter)
    });
    
    if (!chapter.chapterNumber || typeof chapter.chapterNumber !== 'number' || isNaN(chapter.chapterNumber)) {
      console.error('❌ Chapter number is invalid!', {
        chapterNumber: chapter.chapterNumber,
        type: typeof chapter.chapterNumber,
        isNaN: isNaN(chapter.chapterNumber)
      });
      Alert.alert('Error', 'Invalid chapter data. Please try again.');
      return;
    }
    
    setSelectedChapter(chapter.chapterNumber);
    setViewMode('read');
    if (selectedBook) {
      try {
        const passageId = `${selectedBook.id}-${chapter.chapterNumber}`;
        console.log('📖 Creating passage ID:', passageId);
        await fetchPassage(selectedBible, passageId);
      } catch (error) {
        console.error('Failed to fetch passage:', error);
        Alert.alert('Error', 'Failed to load chapter content. Please try again.');
      }
    }
  };

  // Navigate back
  const handleBack = () => {
    if (viewMode === 'read') {
      setViewMode('chapters');
    } else if (viewMode === 'chapters') {
      setViewMode('books');
    } else if (viewMode === 'search') {
      setViewMode('books');
      setSearchResults([]);
      setSearchText(''); // Clear search text when going back
    } else if (viewMode === 'bookmarks') {
      setViewMode('books');
    }
  };

  // Handle sharing
  const handleShare = () => {
    console.log('Share button pressed!', { viewMode, currentPassage: !!currentPassage, selectedBook, selectedChapter });
    
    // Simple test alert first
    Alert.alert('Share Test', 'Share function is working!', [
      { text: 'OK', onPress: () => console.log('OK pressed') }
    ]);
    
    if (viewMode === 'read' && currentPassage) {
      const reference = `${selectedBook?.name} ${selectedChapter}`;
      const content = formatVerseText(currentPassage.content);
      const shareText = `${reference}\n\n${content}`;
      
      console.log('Sharing passage:', { reference, contentLength: content.length });
      
      // For now, we'll use Alert to show the content
      // In a real app, you'd use Expo Sharing API or similar
      Alert.alert(
        'Share Passage',
        shareText,
        [
          { text: 'Copy', onPress: () => {
            // Copy to clipboard functionality would go here
            Alert.alert('Copied!', 'Passage copied to clipboard');
          }},
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } else {
      // Share the current view
      const shareText = viewMode === 'books' ? 'Holy Bible - Browse Books' :
                       viewMode === 'chapters' ? `${selectedBook?.name} - Browse Chapters` :
                       viewMode === 'bookmarks' ? 'My Bible Bookmarks' :
                       'Bible Search Results';
      
      console.log('Sharing view:', { viewMode, shareText });
      
      Alert.alert(
        'Share',
        shareText,
        [
          { text: 'Copy', onPress: () => {
            Alert.alert('Copied!', 'Content copied to clipboard');
          }},
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };



  // Handle search with enhanced filters
  const handleSearch = async () => {
    if (searchText.trim()) {
      try {
        // Check if this looks like a book search (shorter text, no special characters)
        const isBookSearch = searchText.length <= 20 && !/[^\w\s]/.test(searchText);
        
        if (isBookSearch) {
          // For book searches, just filter the books list and stay in books mode
          setViewMode('books');
          // The getFilteredBooks function will handle the filtering based on searchText
        } else {
          // For longer searches, search verses
          const filters: any = {};
          
          if (selectedBook) {
            filters.bookIds = [selectedBook.id];
          }
          
          const results = await searchVerses(selectedBible, searchText, 20, filters);
          setSearchResults(results);
          setViewMode('search');
        }
      } catch (error) {
        Alert.alert('Search Error', 'Failed to search. Please try again.');
      }
    }
  };

  // Get filtered books based on search text
  const getFilteredBooks = () => {
    // Use static books data to ensure all 66 books are available
    const booksToUse = useStaticBooks ? BIBLE_BOOKS : books; // Use 'books' from useBibleAPI
    
    if (!booksToUse.length) return [];
    
    // Map static books to API format for consistency
    const mappedBooks: MappedBook[] = booksToUse.map(book => {
      if ('testament' in book) {
        // This is a BibleBookInfo (static book)
        return {
          id: book.id,
          translationId: selectedBible,
          name: book.name,
          commonName: book.name,
          title: book.name,
          testament: book.testament,
          category: book.category,
          order: book.order,
          numberOfChapters: book.chapters,
          chapters: book.chapters,
          firstChapterApiLink: '',
          lastChapterApiLink: '',
          totalNumberOfVerses: 0,
          isApocryphal: false
        };
      } else {
        // This is an APIBook, try to find matching static info
        const staticBook = BIBLE_BOOKS.find(sb => 
          sb.id === book.id || 
          sb.name === book.name
        );
        return {
          ...book,
          testament: staticBook?.testament || 'old',
          category: staticBook?.category || 'Unknown',
          order: staticBook?.order || book.order,
          chapters: staticBook?.chapters || book.numberOfChapters
        };
      }
    });

    // Filter by search text if provided
    let filteredBooks = mappedBooks;
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filteredBooks = mappedBooks.filter(book => 
        book.name.toLowerCase().includes(searchLower) ||
        book.commonName?.toLowerCase().includes(searchLower) ||
        book.category?.toLowerCase().includes(searchLower) ||
        book.testament.toLowerCase().includes(searchLower)
      );
    }
    
    // Filter by testament
    switch (selectedTestament) {
      case 'old':
        return filteredBooks.filter(book => book.testament === 'old').sort((a, b) => a.order - b.order);
      case 'new':
        return filteredBooks.filter(book => book.testament === 'new').sort((a, b) => a.order - b.order);
      default:
        return filteredBooks.sort((a, b) => a.order - b.order);
    }
  };

  // Format verse text for better readability
  const formatVerseText = (text: string) => {
    // Remove HTML tags and format properly
    return text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&lt;/g, '<') // Decode HTML entities
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  };

  // Modern Bible text formatting with verse numbering and paragraph breaks
  const formatBibleTextModern = (text: string) => {
    if (!text) return null;
    
    const cleanedText = formatVerseText(text);
    
    // Check if this is a single verse (no verse numbers)
    if (!cleanedText.match(/\d+/)) {
      return (
        <Text style={[styles.verseText, { fontSize: fontSize, lineHeight: fontSize * 1.6 }]}>
          {cleanedText}
        </Text>
      );
    }
    
    // Split text into verses and paragraphs
    const verses = cleanedText.split(/(\d+)/);
    const formattedVerses: React.JSX.Element[] = [];
    let currentParagraph: React.JSX.Element[] = [];
    let paragraphCount = 0;
    
    for (let i = 1; i < verses.length; i += 2) {
      const verseNumber = verses[i];
      const verseText = verses[i + 1] || '';
      
      if (verseNumber && verseText) {
        // Check if this verse starts a new paragraph (common patterns)
        const isNewParagraph = verseNumber === '1' || 
                              (parseInt(verseNumber) % 5 === 0) || // Every 5th verse
                              verseText.includes('¶') || // Paragraph markers
                              verseText.includes('And God said') || // Common phrase starts
                              verseText.includes('And the evening'); // Day markers
        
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
            <Text style={[styles.verseNumber, { fontSize: fontSize * 0.8 }]}>
              {verseNumber}
            </Text>
            <Text style={[styles.verseContent, { fontSize: fontSize, lineHeight: fontSize * 1.6 }]}>
              {verseText.trim()}
            </Text>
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

  // Audio functions
  const handlePlayAudio = async () => {
    if (isPlaying) {
      // Stop the current speech
      Speech.stop();
      setIsPlaying(false);
    } else {
      // Start speech
      if (viewMode === 'read' && currentPassage) {
        try {
          const textToSpeak = getChapterText();
          if (textToSpeak && textToSpeak.length > 10) { // Make sure we have actual content
            setIsPlaying(true);
            
            // Add a brief introduction
            const introduction = `Reading ${selectedBook?.name || 'Bible'} Chapter ${selectedChapter}. `;
            const fullText = introduction + textToSpeak;
            
            await Speech.speak(fullText, {
              rate: speechRate,
              pitch: 1.0,
              volume: 1.0,
              language: 'en-US', // You could make this configurable
              onDone: () => {
                setIsPlaying(false);
                // Auto-advance to next chapter when listening mode finishes
                handleAutoAdvance();
              },
              onStopped: () => {
                setIsPlaying(false);
              },
              onError: (error) => {
                setIsPlaying(false);
                console.error('Speech error:', error);
                Alert.alert('Audio Error', 'Failed to play audio. Please try again.');
              }
            });
          } else {
            Alert.alert('No Content', 'No text content available to read. Please select a chapter first.');
          }
        } catch (error) {
          setIsPlaying(false);
          console.error('Audio playback error:', error);
          Alert.alert('Audio Error', 'Failed to start audio playback.');
        }
      } else {
        Alert.alert('No Content', 'Please select and load a chapter to read before using audio.');
      }
    }
  };

  // Auto-advance to next chapter when listening mode finishes
  const handleAutoAdvance = async () => {
    // Only auto-advance if the user has enabled this feature
    if (!autoAdvance) return;
    
    if (selectedBook) {
      // Get the total number of chapters for the selected book
      let totalChapters = 0;
      
      if (useStaticBooks) {
        // Use static book data
        const staticBook = BIBLE_BOOKS.find(book => book.id === selectedBook.id);
        totalChapters = staticBook?.chapters || 0;
      } else {
        // Use API chapters data
        totalChapters = apiChapters.length;
      }
      
      if (totalChapters > 0 && selectedChapter < totalChapters) {
        // Auto-advance to next chapter
        const nextChapterNumber = selectedChapter + 1;
        setSelectedChapter(nextChapterNumber);
        
        // Try to fetch the next chapter content
        try {
          if (!useStaticBooks && apiChapters.length > 0) {
            // Use API to fetch next chapter
            const nextChapter = apiChapters.find(ch => ch.chapterNumber === nextChapterNumber);
            if (nextChapter) {
              await handleChapterSelect(nextChapter);
            }
          }
          // For static books, we'll just update the chapter number
          // The user can manually load the chapter content
        } catch (error) {
          console.error('Failed to auto-advance to next chapter:', error);
        }
        
        // Auto-start reading the next chapter after a delay
        setTimeout(() => {
          if (isPlaying) {
            handlePlayAudio();
          }
        }, 1000); // Small delay to ensure chapter loads
      } else {
        // Reached the end of the book
        Alert.alert(
          'End of Book', 
          `You've reached the end of ${selectedBook.name}. Would you like to continue to the next book?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Next Book', onPress: () => handleNextBook() }
          ]
        );
      }
    }
  };

  // Handle next chapter
  const handleNextChapter = async () => {
    if (!selectedBook || !selectedChapter) return;
    
    // Get the total number of chapters for the selected book
    let totalChapters = 0;
    if (useStaticBooks) {
      const staticBook = BIBLE_BOOKS.find(book => book.id === selectedBook.id);
      totalChapters = staticBook?.chapters || 0;
    } else {
      // Use API chapters data
      totalChapters = validChapters.length;
    }
    
    const nextChapterNumber = selectedChapter + 1;
    if (totalChapters > 0 && selectedChapter < totalChapters) {
      if (!useStaticBooks && validChapters.length > 0) {
        const nextChapter = validChapters.find(ch => ch.chapterNumber === nextChapterNumber);
        if (nextChapter) {
          await handleChapterSelect(nextChapter);
        }
      } else {
        setSelectedChapter(nextChapterNumber);
        const passageId = `${selectedBook.id}-${nextChapterNumber}`;
        await fetchPassage(selectedBible, passageId);
      }
    }
  };

  // Handle previous chapter
  const handlePrevChapter = async () => {
    if (!selectedBook || !selectedChapter || selectedChapter <= 1) return;
    
    // Get the total number of chapters for the selected book
    let totalChapters = 0;
    if (useStaticBooks) {
      const staticBook = BIBLE_BOOKS.find(book => book.id === selectedBook.id);
      totalChapters = staticBook?.chapters || 0;
    } else {
      // Use API chapters data
      totalChapters = validChapters.length;
    }
    
    const prevChapterNumber = selectedChapter - 1;
    if (totalChapters > 0 && prevChapterNumber > 0) {
      if (!useStaticBooks && validChapters.length > 0) {
        const prevChapter = validChapters.find(ch => ch.chapterNumber === prevChapterNumber);
        if (prevChapter) {
          await handleChapterSelect(prevChapter);
        }
      } else {
        setSelectedChapter(prevChapterNumber);
        const passageId = `${selectedBook.id}-${prevChapterNumber}`;
        await fetchPassage(selectedBible, passageId);
      }
    }
  };

  // Navigate to next book
  const handleNextBook = async () => {
    if (books.length > 0) {
      const currentBookIndex = books.findIndex(book => book.id === selectedBook?.id);
      if (currentBookIndex >= 0 && currentBookIndex < books.length - 1) {
        const nextBook = books[currentBookIndex + 1];
        setSelectedBook(nextBook);
        setViewMode('chapters');
        try {
          await fetchChapters(selectedBible, nextBook.id);
        } catch (error) {
          console.error('Failed to fetch chapters for next book:', error);
        }
      }
    }
  };

  // Navigate to previous book
  const handlePrevBook = async () => {
    if (books.length > 0) {
      const currentBookIndex = books.findIndex(book => book.id === selectedBook?.id);
      if (currentBookIndex > 0) {
        const prevBook = books[currentBookIndex - 1];
        setSelectedBook(prevBook);
        setViewMode('chapters');
        try {
          await fetchChapters(selectedBible, prevBook.id);
        } catch (error) {
          console.error('Failed to fetch chapters for previous book:', error);
        }
      }
    }
  };



  const getChapterText = () => {
    if (!currentPassage || !currentPassage.content) {
      return `Please select a chapter to read first. Current selection: ${selectedBook?.name || 'No book selected'} Chapter ${selectedChapter || 'None'}`;
    }
    
    // Get the actual chapter content from the current passage
    return formatVerseText(currentPassage.content);
  };

  const adjustSpeechRate = (newRate: number) => {
    setSpeechRate(Math.max(0.1, Math.min(2.0, newRate))); // Clamp between 0.1x and 2.0x speed
  };

  // Handle error modal close
  const handleErrorModalClose = () => {
    setShowErrorModal(false);
    clearError();
  };

  // Render error modal
  const renderErrorModal = () => {
    if (!showErrorModal || !error) return null;

    return (
      <Modal
        visible={showErrorModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleErrorModalClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.errorModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>⚠️ Error</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={handleErrorModalClose}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.errorContent}>
              <Text style={styles.errorMessage}>{error}</Text>
              
              {!isOnline && (
                <View style={styles.offlineWarning}>
                  <Text style={styles.offlineWarningText}>
                    📡 You appear to be offline. Please check your internet connection.
                  </Text>
                </View>
              )}
              
              {rateLimitInfo.remaining <= 10 && (
                <View style={styles.rateLimitWarning}>
                  <Text style={styles.rateLimitWarningText}>
                    ⏱️ API rate limit: {rateLimitInfo.remaining} requests remaining
                  </Text>
                </View>
              )}
            </View>
            
            <TouchableOpacity 
              style={styles.errorButton}
              onPress={handleErrorModalClose}
            >
              <Text style={styles.errorButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // Render header
  const renderHeader = () => (
    <LinearGradient
      colors={[Colors.glass.cardDark, Colors.glass.card]}
      style={styles.header}
    >
      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          {viewMode !== 'books' && (
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <ArrowLeft size={24} color={Colors.neutral[800]} />
            </TouchableOpacity>
          )}
          <View style={styles.titleContainer}>
            <Text style={styles.title}>
              {viewMode === 'books' ? 'Holy Bible' : 
               viewMode === 'chapters' ? selectedBook?.name :
               viewMode === 'read' ? `${selectedBook?.name} ${selectedChapter}` :
               'Search Results'}
            </Text>
            <Sparkles size={20} color={Colors.primary[500]} style={styles.sparkleIcon} />
            {viewMode === 'read' && autoAdvance && (
              <View style={styles.autoAdvanceBadge}>
                <Headphones size={16} color={Colors.primary[600]} />
                <Text style={styles.autoAdvanceBadgeText}>Auto</Text>
              </View>
            )}

          </View>
          {viewMode === 'books' && (
            <Text style={styles.subtitle}>
              {books.length} Books • {bibles.find(b => b.id === selectedBible)?.name || 'Holy Bible'}
            </Text>
          )}
        </View>
        {/* Header Actions */}
        <View style={styles.headerActions}>

          <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
            <Share size={24} color={Colors.neutral[600]} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setViewMode('bookmarks')}
          >
            <Bookmark size={20} color={Colors.primary[600]} />
          </TouchableOpacity>

        </View>
      </View>
      

    </LinearGradient>
  );

  // Render search bar
  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <LinearGradient
        colors={[Colors.glass.cardDark, Colors.glass.card]}
        style={styles.searchBar}
      >
        <Search size={20} color={Colors.neutral[600]} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search verses, books, or topics..."
          value={searchText}
          onChangeText={(text) => {
            setSearchText(text);
            // If search is cleared, reset to books view
            if (!text.trim()) {
              setViewMode('books');
              setSearchResults([]);
            }
          }}
          placeholderTextColor={Colors.neutral[500]}
          onSubmitEditing={handleSearch}
        />
        {searchText.trim() ? (
          <TouchableOpacity 
            style={styles.clearButton} 
            onPress={() => {
              setSearchText('');
              setViewMode('books');
              setSearchResults([]);
            }}
          >
            <X size={20} color={Colors.neutral[500]} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.filterButton} onPress={handleSearch}>
            <Filter size={20} color={Colors.primary[500]} />
          </TouchableOpacity>
        )}
      </LinearGradient>
    </View>
  );

  // Render testament selector
  const renderTestamentSelector = () => {
    if (viewMode !== 'books') return null;

    return (
      <View style={styles.testamentContainer}>
        <LinearGradient
          colors={[Colors.glass.cardDark, Colors.glass.card]}
          style={styles.testamentSelector}
        >
          {['all', 'old', 'new'].map((testament) => (
            <TouchableOpacity
              key={testament}
              style={[
                styles.testamentButton,
                selectedTestament === testament && styles.activeTestamentButton
              ]}
              onPress={() => setSelectedTestament(testament as 'all' | 'old' | 'new')}
            >
              <LinearGradient
                colors={selectedTestament === testament ? 
                  [Colors.primary[500], Colors.primary[600]] : 
                  [Colors.glass.cardDark, Colors.glass.card]
                }
                style={styles.testamentButtonGradient}
              >
                <Text style={[
                  styles.testamentText,
                  selectedTestament === testament && styles.activeTestamentText
                ]}>
                  {testament === 'all' ? 'All Books' :
                   testament === 'old' ? 'Old Testament' : 'New Testament'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </LinearGradient>
      </View>
    );
  };

  // Render book item
  const renderBookItem = ({ item: book }: { item: any }) => (
    <TouchableOpacity 
      style={styles.bookItem}
      onPress={() => handleBookSelect(book)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={[Colors.glass.cardDark, Colors.glass.card]}
        style={styles.bookCard}
      >
        <View style={styles.bookIconContainer}>
          <LinearGradient
            colors={book.testament === 'old' ? 
              ['#4F46E5', '#7C3AED'] : 
              ['#059669', '#0D9488']
            }
            style={styles.bookIcon}
          >
            <Book size={24} color="white" />
          </LinearGradient>
        </View>
        <View style={styles.bookInfo}>
          <Text style={styles.bookName}>{book.name || book.nameLong}</Text>
          <Text style={styles.bookDetails}>
            {book.abbreviation} • {book.category || 'Scripture'}
          </Text>
          <View style={styles.testamentBadge}>
            <Text style={styles.testamentBadgeText}>
              {book.testament === 'old' ? 'OT' : book.testament === 'new' ? 'NT' : 'Bible'}
            </Text>
          </View>
        </View>
        <ChevronRight size={20} color={Colors.neutral[400]} />
      </LinearGradient>
    </TouchableOpacity>
  );

  // Render chapter item
  const renderChapterItem = ({ item: chapter }: { item: APIChapter }) => {
    console.log('🎯 renderChapterItem called with:', {
      id: chapter.id,
      chapterNumber: chapter.chapterNumber,
      bookId: chapter.bookId,
      fullChapter: chapter,
      chapterKeys: Object.keys(chapter),
      chapterType: typeof chapter.chapterNumber
    });
    
    // Safety check: ensure chapter has valid data
    if (!chapter || typeof chapter.chapterNumber !== 'number' || isNaN(chapter.chapterNumber)) {
      console.error('❌ Invalid chapter data in renderChapterItem:', chapter);
      return null; // Don't render invalid chapters
    }
    
    return (
      <TouchableOpacity 
        style={styles.chapterItem}
        onPress={() => handleChapterSelect(chapter)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[Colors.glass.cardDark, Colors.glass.card]}
          style={styles.chapterCard}
        >
          <View style={styles.chapterNumber}>
            <Text style={styles.chapterNumberText}>{chapter.chapterNumber}</Text>
          </View>
          <Text style={styles.chapterReference}>{chapter.chapterNumber}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // Render verse content
  const renderVerseContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <Text style={styles.loadingText}>Loading passage...</Text>
        </View>
      );
    }

    if (!currentPassage) {
      return (
        <View style={styles.emptyContainer}>
          <LinearGradient
            colors={[Colors.glass.cardDark, Colors.glass.card]}
            style={styles.emptyCard}
          >
            <BookOpen size={48} color={Colors.neutral[400]} />
            <Text style={styles.emptyTitle}>Select a Chapter</Text>
            <Text style={styles.emptySubtitle}>Choose a chapter to start reading</Text>
          </LinearGradient>
        </View>
      );
    }

    return (
      <>
        {/* Reading Controls - Positioned where search bar was */}
        <LinearGradient
          colors={[Colors.glass.cardDark, Colors.glass.card]}
          style={styles.readingControlsTop}
        >
          {/* Compact Mobile Controls */}
          <View style={styles.mobileControlsRow}>
            {/* Font Size Controls */}
            <View style={styles.mobileControlSection}>
              <Text style={styles.mobileControlTitle}>Font Size</Text>
              <View style={styles.mobileFontControls}>
                <TouchableOpacity 
                  style={styles.mobileControlButton}
                  onPress={() => setFontSize(Math.max(14, fontSize - 2))}
                >
                  <Minus size={16} color={Colors.neutral[600]} />
                </TouchableOpacity>
                <Text style={styles.mobileFontSizeText}>{fontSize}px</Text>
                <TouchableOpacity 
                  style={styles.mobileControlButton}
                  onPress={() => setFontSize(Math.min(32, fontSize + 2))}
                >
                  <Plus size={16} color={Colors.neutral[600]} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Audio Controls */}
            <View style={styles.mobileControlSection}>
              <Text style={styles.mobileControlTitle}>Audio</Text>
              <View style={styles.mobileAudioControls}>
                <TouchableOpacity 
                  style={[styles.mobileAudioButton, isPlaying && styles.mobileAudioButtonActive]}
                  onPress={handlePlayAudio}
                >
                  {isPlaying ? (
                    <Pause size={20} color="white" />
                  ) : (
                    <Play size={20} color="white" />
                  )}
                </TouchableOpacity>
                <View style={styles.mobileRateControls}>
                  <TouchableOpacity 
                    style={styles.mobileRateButton}
                    onPress={() => adjustSpeechRate(speechRate - 0.1)}
                  >
                    <Text style={styles.mobileRateText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.mobileRateText}>{speechRate}x</Text>
                  <TouchableOpacity 
                    style={styles.mobileRateButton}
                    onPress={() => adjustSpeechRate(speechRate + 0.1)}
                  >
                    <Text style={styles.mobileRateText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        <ScrollView style={styles.verseContainer} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[Colors.glass.cardDark, Colors.glass.card]}
          style={styles.verseCard}
        >
          <View style={styles.verseHeader}>
            <Text style={styles.verseTitle}>
              {selectedBook?.name} Chapter {selectedChapter}
            </Text>
            <View style={styles.verseActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => {
                  if (currentPassage) {
                    const reference = `${selectedBook?.name} ${selectedChapter}`;
                    toggleBookmark(reference, currentPassage.content, selectedBible);
                  }
                }}
              >
                {currentPassage && isBookmarked(`${selectedBook?.name} ${selectedChapter}`) ? (
                  <Heart size={20} color={Colors.primary[600]} fill={Colors.primary[600]} />
                ) : (
                  <Bookmark size={20} color={Colors.neutral[600]} />
                )}
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.verseContent}>
            {formatBibleTextModern(currentPassage.content)}
          </View>

          {/* Chapter Navigation Controls */}
          <View style={styles.chapterNavigation}>
            <TouchableOpacity 
              style={[styles.navButton, selectedChapter <= 1 && styles.navButtonDisabled]}
              onPress={handlePrevChapter}
              disabled={selectedChapter <= 1}
            >
              <ChevronLeft size={20} color={selectedChapter <= 1 ? Colors.neutral[400] : Colors.primary[600]} />
              <Text style={[styles.navButtonText, selectedChapter <= 1 && styles.navButtonTextDisabled]}>
                Previous
              </Text>
            </TouchableOpacity>
            
            <View style={styles.chapterInfo}>
              <Text style={styles.chapterInfoText}>
                Chapter {selectedChapter} of {useStaticBooks ? 
                  (BIBLE_BOOKS.find(book => book.id === selectedBook?.id)?.chapters || '?') : 
                  apiChapters.length
                }
              </Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.navButton, selectedChapter >= (useStaticBooks ? 
                (BIBLE_BOOKS.find(book => book.id === selectedBook?.id)?.chapters || 0) : 
                apiChapters.length
              ) && styles.navButtonDisabled]}
              onPress={handleNextChapter}
              disabled={selectedChapter >= (useStaticBooks ? 
                (BIBLE_BOOKS.find(book => book.id === selectedBook?.id)?.chapters || 0) : 
                apiChapters.length
              )}
            >
              <Text style={[styles.navButtonText, selectedChapter >= (useStaticBooks ? 
                (BIBLE_BOOKS.find(book => book.id === selectedBook?.id)?.chapters || 0) : 
                apiChapters.length
              ) && styles.navButtonTextDisabled]}>
                Next
              </Text>
              <ChevronRight size={20} color={selectedChapter >= (useStaticBooks ? 
                (BIBLE_BOOKS.find(book => book.id === selectedBook?.id)?.chapters || 0) : 
                apiChapters.length
              ) ? Colors.neutral[400] : Colors.primary[600]} />
            </TouchableOpacity>
          </View>

          {/* Copyright information removed as it's not available in the current API */}
        </LinearGradient>


        </ScrollView>
      </>
    );
  };

  // Render search results
  const renderSearchResults = () => (
    <FlatList
      data={searchResults}
      keyExtractor={(item, index) => `search-${index}`}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.searchResultItem}>
          <LinearGradient
            colors={[Colors.glass.cardDark, Colors.glass.card]}
            style={styles.searchResultCard}
          >
            <Text style={styles.searchResultReference}>{item.reference}</Text>
            <Text style={styles.searchResultText}>{formatVerseText(item.content)}</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.searchResultsList}
    />
  );

  // Render translation selector modal


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={Colors.gradients.etherealSunset}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {renderHeader()}
        {viewMode === 'books' && renderSearchBar()}
        {viewMode === 'books' && renderTestamentSelector()}
        








        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
          ]}
        >
          {viewMode === 'books' && (
            <>
              {/* Search Results Counter */}
              {searchText.trim() && (
                <View style={styles.searchResultsCounter}>
                  <Text style={styles.searchResultsText}>
                    {getFilteredBooks().length} book{getFilteredBooks().length !== 1 ? 's' : ''} found
                    {searchText.trim() && ` for "${searchText}"`}
                  </Text>
                </View>
              )}
              
              {/* No Results Message */}
              {searchText.trim() && getFilteredBooks().length === 0 && (
                <View style={styles.noResultsContainer}>
                  <Search size={48} color={Colors.neutral[400]} />
                  <Text style={styles.noResultsTitle}>No books found</Text>
                  <Text style={styles.noResultsSubtext}>
                    Try searching for a different term or check your spelling
                  </Text>
                </View>
              )}
              
              <FlatList
                data={getFilteredBooks()}
                keyExtractor={(item) => item.id}
                renderItem={renderBookItem}
                contentContainerStyle={styles.booksList}
                numColumns={1}
              />
            </>
          )}

          {viewMode === 'chapters' && (
            <>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.primary[500]} />
                  <Text style={styles.loadingText}>Loading chapters...</Text>
                </View>
              ) : (
                <FlatList
                  data={validChapters}
                  keyExtractor={(item) => item.id}
                  renderItem={renderChapterItem}
                  contentContainerStyle={styles.chaptersList}
                  numColumns={isTablet ? 4 : 3}
                  ListEmptyComponent={() => (
                    <View style={styles.emptyContainer}>
                      <Text style={styles.emptyTitle}>No chapters available</Text>
                      <Text style={styles.emptySubtitle}>
                        Please try selecting a different book
                      </Text>
                    </View>
                  )}
                />
              )}
            </>
          )}

          {viewMode === 'read' && renderVerseContent()}
          {viewMode === 'search' && renderSearchResults()}

          {/* Bookmarks View */}
          {viewMode === 'bookmarks' && (
            <View style={styles.bookmarksContainer}>
              <Text style={styles.sectionTitle}>📖 My Bookmarks</Text>
              {bookmarks.length === 0 ? (
                <View style={styles.emptyState}>
                  <Heart size={48} color={Colors.neutral[400]} />
                  <Text style={styles.emptyStateText}>No bookmarks yet</Text>
                  <Text style={styles.emptyStateSubtext}>
                    Tap the heart icon while reading to bookmark passages
                  </Text>
                </View>
              ) : (
                <ScrollView style={styles.bookmarksList}>
                  {bookmarks.map((bookmark) => (
                    <TouchableOpacity
                      key={bookmark.id}
                      style={styles.bookmarkItem}
                      onPress={async () => {
                        // Navigate to the bookmarked passage
                        const [bookName, chapterStr] = bookmark.reference.split(' ');
                        const chapter = parseInt(chapterStr);
                        const book = BIBLE_BOOKS.find(b => b.name === bookName);
                        if (book) {
                          setSelectedBook(book);
                          setSelectedChapter(chapter);
                          
                          try {
                            // Fetch the specific chapter content directly
                            const passageId = `${book.id}-${chapter}`;
                            await fetchPassage(selectedBible, passageId);
                            setViewMode('read'); // Go directly to reading mode
                          } catch (error) {
                            console.error('Failed to fetch bookmarked chapter:', error);
                            // Fallback: fetch chapters list if direct passage fetch fails
                            setViewMode('chapters');
                            fetchChapters(selectedBible, book.id);
                          }
                        }
                      }}
                    >
                      <View style={styles.bookmarkHeader}>
                        <View style={styles.bookmarkReferenceContainer}>
                          <Text style={styles.bookmarkReference}>{bookmark.reference}</Text>
                          <Text style={styles.bookmarkVerse}>
                            {formatVerseText(bookmark.content).split(' ').slice(0, 3).join(' ')}...
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => removeBookmark(bookmark.id)}
                          style={styles.removeBookmarkButton}
                        >
                          <X size={20} color={Colors.error[600]} />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.bookmarkContent}>
                        {formatVerseText(bookmark.content)}
                      </Text>
                      <View style={styles.bookmarkFooter}>
                        <Text style={styles.bookmarkTimestamp}>
                          {new Date(bookmark.timestamp).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          )}
        </Animated.View>
        {renderErrorModal()}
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
    backgroundColor: 'white',
  },
  
  // Header Styles
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.md,
    ...Shadows.md,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.glass.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: isTablet ? 32 : 28,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
  },
  sparkleIcon: {
    marginLeft: Spacing.sm,
  },
  subtitle: {
    fontSize: isTablet ? 18 : 16,
    color: Colors.neutral[600],
    fontWeight: Typography.weights.medium,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.glass.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },

  // Status Indicators
  statusIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },

  // Search Styles
  searchContainer: {
    paddingHorizontal: Spacing.md,
    marginVertical: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    gap: Spacing.sm,
    ...Shadows.small,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.neutral[800],
    fontWeight: Typography.weights.medium,
  },
  filterButton: {
    padding: Spacing.xs,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  searchButton: {
    padding: Spacing.xs,
  },

  // Testament Selector
  testamentContainer: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  testamentSelector: {
    flexDirection: 'row',
    padding: Spacing.xs,
    borderRadius: BorderRadius.xl,
    ...Shadows.small,
  },
  testamentButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  testamentButtonGradient: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testamentText: {
    fontSize: 14,
    fontWeight: Typography.weights.semibold,
    color: Colors.neutral[600],
  },
  activeTestamentButton: {
    // Handled by gradient
  },
  activeTestamentText: {
    color: Colors.neutral[800],
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },

  // Books List
  booksList: {
    paddingBottom: 140, // Space for bottom tab bar (80px height + 32px bottom + 28px extra)
  },
  bookItem: {
    marginBottom: Spacing.md,
  },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.small,
  },
  bookIconContainer: {
    marginRight: Spacing.md,
  },
  bookIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookInfo: {
    flex: 1,
  },
  bookName: {
    fontSize: 18,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginBottom: Spacing.xs,
  },
  bookDetails: {
    fontSize: 14,
    color: Colors.neutral[600],
    marginBottom: Spacing.xs,
  },
  testamentBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  testamentBadgeText: {
    fontSize: 12,
    fontWeight: Typography.weights.bold,
    color: Colors.primary[700],
  },

  // Chapters List
  chaptersList: {
    paddingBottom: 140, // Space for bottom tab bar (80px height + 32px bottom + 28px extra)
  },
  chapterItem: {
    flex: 1,
    margin: Spacing.xs,
  },
  chapterCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    minHeight: 80,
    justifyContent: 'center',
    ...Shadows.small,
  },
  chapterNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  chapterNumberText: {
    fontSize: 16,
    fontWeight: Typography.weights.bold,
    color: 'white',
  },
  chapterReference: {
    fontSize: 12,
    color: Colors.neutral[600],
    textAlign: 'center',
  },

  // Verse Content
  verseContainer: {
    flex: 1,
    paddingBottom: 140, // Space for bottom tab bar (80px height + 32px bottom + 28px extra)
  },
  verseCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  verseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  verseTitle: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
  },
  verseActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.glass.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContent: {
    marginBottom: Spacing.lg,
  },
  verseText: {
    color: Colors.neutral[800],
    lineHeight: 24,
    fontWeight: Typography.weights.medium,
  },
  copyright: {
    fontSize: 12,
    color: Colors.neutral[500],
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: Spacing.md,
  },

  // Reading Controls
  readingControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
    ...Shadows.small,
  },
  // Reading Controls at Top (where search bar was)
  readingControlsTop: {
    flexDirection: 'column',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    marginHorizontal: Spacing.md,
    ...Shadows.small,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  // Mobile-friendly control styles
  mobileControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  mobileControlSection: {
    flex: 1,
    alignItems: 'center',
  },
  mobileControlTitle: {
    fontSize: 12,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  mobileFontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  mobileControlButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  mobileFontSizeText: {
    fontSize: 14,
    fontWeight: Typography.weights.semibold,
    color: Colors.neutral[700],
    minWidth: 35,
    textAlign: 'center',
  },
  mobileAudioControls: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  mobileAudioButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  mobileAudioButtonActive: {
    backgroundColor: Colors.success[500],
  },
  mobileRateControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mobileRateButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileRateText: {
    fontSize: 12,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[700],
  },
  fontControls: {
    alignItems: 'center',
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
    marginBottom: Spacing.xs,
  },
  fontButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  fontButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.glass.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeText: {
    fontSize: 14,
    fontWeight: Typography.weights.semibold,
    color: Colors.neutral[700],
    minWidth: 40,
    textAlign: 'center',
  },
  audioControls: {
    alignItems: 'center',
    gap: 8,
  },
  audioButton: {
    width: getResponsiveValue(56, 64, 72),
    height: getResponsiveValue(56, 64, 72),
    borderRadius: getResponsiveValue(28, 32, 36),
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0,
    ...Shadows.md,
    overflow: 'visible',
  },
  audioButtonActive: {
    backgroundColor: Colors.success[500],
    shadowColor: Colors.success[500],
  },
  audioLabel: {
    fontSize: 12,
    fontWeight: Typography.weights.medium as any,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
  speechRateControls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  rateButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  rateButtonText: {
    fontSize: 14,
    fontWeight: Typography.weights.semiBold as any,
    color: Colors.neutral[700],
  },

  // Auto-advance Toggle
  modernToggle: {
    width: getResponsiveValue(48, 56, 64),
    height: getResponsiveValue(24, 28, 32),
    borderRadius: getResponsiveValue(12, 14, 16),
    backgroundColor: Colors.neutral[300],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: getResponsiveValue(2, 3, 4),
  } as const,
  modernToggleActive: {
    backgroundColor: Colors.primary[500],
  } as const,
  toggleHandle: {
    width: getResponsiveValue(20, 24, 28),
    height: getResponsiveValue(20, 24, 28),
    borderRadius: getResponsiveValue(10, 12, 14),
    backgroundColor: 'white',
    transform: [{ translateX: 0 }],
  } as const,
  toggleHandleActive: {
    transform: [{ translateX: getResponsiveValue(12, 16, 20) }],
  } as const,
  autoAdvanceDescription: {
    fontSize: getResponsiveFontSize(12, 13, 14),
    color: Colors.neutral[600],
    marginTop: getResponsiveValue(Spacing.xs, Spacing.sm, Spacing.md),
  } as const,

  // Loading and Empty States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.neutral[600],
    marginTop: Spacing.md,
    fontWeight: Typography.weights.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    ...Shadows.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginTop: Spacing.sm,
  },

  // Search Results Styles
  searchResultsCounter: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.glass.card,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.small,
  },
  searchResultsText: {
    fontSize: 14,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[700],
    textAlign: 'center',
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    marginTop: Spacing.xl,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: Colors.neutral[600],
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },

  // Search Results
  searchResultsList: {
    paddingBottom: 140, // Space for bottom tab bar (80px height + 32px bottom + 28px extra)
  },
  searchResultItem: {
    marginBottom: Spacing.md,
  },
  searchResultCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadows.small,
  },
  searchResultReference: {
    fontSize: 14,
    fontWeight: Typography.weights.bold,
    color: Colors.primary[600],
    marginBottom: Spacing.xs,
  },
  searchResultText: {
    fontSize: 16,
    color: Colors.neutral[700],
    lineHeight: 24,
  },

  // Chapter Navigation
  chapterNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.glass.card,
    ...Shadows.sm,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
  },
  navButtonTextDisabled: {
    color: Colors.neutral[400],
  },
  chapterInfo: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.glass.card,
    borderRadius: BorderRadius.lg,
    ...Shadows.sm,
  },
  chapterInfoText: {
    fontSize: 14,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
  },

  // Auto-advance Badge
  autoAdvanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginLeft: Spacing.sm,
  },
  autoAdvanceBadgeText: {
    fontSize: 12,
    fontWeight: Typography.weights.bold,
    color: Colors.primary[700],
    marginLeft: Spacing.xs,
  },

  // Data Source Toggle
  dataSourceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.glass.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginLeft: Spacing.sm,
  },
  dataSourceToggleText: {
    fontSize: 12,
    fontWeight: Typography.weights.medium,
    color: Colors.primary[600],
    marginRight: Spacing.xs,
  },

  // Data Source Info
  dataSourceInfo: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.glass.card,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  dataSourceInfoText: {
    fontSize: 14,
    color: Colors.neutral[600],
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginBottom: Spacing.sm,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  translationModal: {
    width: '90%',
    backgroundColor: Colors.glass.card,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.large,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
  },
  closeButton: {
    padding: Spacing.xs,
  },
  closeButtonText: {
    fontSize: 24,
    color: Colors.neutral[600],
  },
  translationList: {
    padding: Spacing.md,
  },
  translationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  translationInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  translationName: {
    fontSize: 16,
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[800],
  },
  translationDetails: {
    fontSize: 12,
    color: Colors.neutral[600],
    marginTop: Spacing.xs,
  },
  translationStats: {
    fontSize: 12,
    color: Colors.neutral[500],
    marginTop: Spacing.xs,
  },
  selectedTranslationItem: {
    backgroundColor: Colors.primary[50],
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary[500],
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  selectedIndicatorText: {
    fontSize: 14,
    color: 'white',
    fontWeight: Typography.weights.bold,
  },
  debugText: {
    fontSize: 14,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginBottom: Spacing.md,
  },

  offlineIndicator: {
    backgroundColor: Colors.error[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  offlineIndicatorText: {
    fontSize: 12,
    color: Colors.error[700],
    fontWeight: Typography.weights.medium,
  },
  rateLimitIndicator: {
    backgroundColor: Colors.warning[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  rateLimitIndicatorText: {
    fontSize: 12,
    color: Colors.warning[700],
    fontWeight: Typography.weights.medium,
  },
  statsIndicator: {
    backgroundColor: Colors.success[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statsIndicatorText: {
    fontSize: 12,
    color: Colors.success[700],
    fontWeight: Typography.weights.medium,
  },

  // Error Modal
  errorModal: {
    width: '90%',
    backgroundColor: Colors.glass.card,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.large,
  },
  errorContent: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  errorMessage: {
    fontSize: 16,
    color: Colors.error[700],
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
  },
  offlineWarning: {
    backgroundColor: Colors.error[50],
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.sm,
  },
  offlineWarningText: {
    fontSize: 13,
    color: Colors.error[700],
    fontWeight: Typography.weights.medium,
  },
  rateLimitWarning: {
    backgroundColor: Colors.warning[50],
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.sm,
  },
  rateLimitWarningText: {
    fontSize: 13,
    color: Colors.warning[700],
    fontWeight: Typography.weights.medium,
  },
  errorButton: {
    padding: Spacing.lg,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: Typography.weights.bold,
    color: 'white',
  },

  // Bookmarks View
  bookmarksContainer: {
    flex: 1,
    paddingBottom: 140, // Space for bottom tab bar (80px height + 32px bottom + 28px extra)
  },
  bookmarksList: {
    flex: 1,
  },
  bookmarkItem: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.glass.card,
    ...Shadows.small,
  },
  bookmarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  bookmarkReferenceContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  bookmarkReference: {
    fontSize: 16,
    fontWeight: Typography.weights.bold,
    color: Colors.primary[600],
    marginBottom: Spacing.xs,
  },
  bookmarkVerse: {
    fontSize: 12,
    color: Colors.neutral[600],
    fontStyle: 'italic',
  },
  removeBookmarkButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.error[100],
  },
  bookmarkContent: {
    fontSize: 16,
    color: Colors.neutral[700],
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  bookmarkFooter: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    alignItems: 'flex-end',
  },
  bookmarkTimestamp: {
    fontSize: 12,
    color: Colors.neutral[500],
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
  },

  // Progress Section
  progressSection: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.neutral[200],
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary[500],
    borderRadius: 8,
  },
  progressText: {
    fontSize: 14,
    color: Colors.neutral[600],
    fontWeight: Typography.weights.medium,
  },
  progressPercentage: {
    fontSize: 12,
    color: Colors.neutral[500],
    fontWeight: Typography.weights.medium,
  },
  bibleParagraph: {
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  bibleVerse: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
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
  },
  verseContent: {
    flex: 1,
    color: Colors.neutral[800],
    lineHeight: 24,
    fontWeight: Typography.weights.medium as any,
    letterSpacing: 0.3,
  } as const,

  // Modern Control Card Header
  controlHeader: {
    padding: getResponsiveValue(Spacing.lg, Spacing.xl, Spacing.xxl),
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  controlHeaderTitle: {
    fontSize: getResponsiveFontSize(18, 20, 22),
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
  },
  controlHeaderSubtitle: {
    fontSize: getResponsiveFontSize(14, 15, 16),
    color: Colors.neutral[600],
    marginTop: getResponsiveValue(Spacing.xs, Spacing.sm, Spacing.md),
  },

  // Font Size Controls
  controlSection: {
    padding: getResponsiveValue(Spacing.lg, Spacing.xl, Spacing.xxl),
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  controlSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: getResponsiveValue(Spacing.xs, Spacing.sm, Spacing.md),
  },
  controlSectionTitle: {
    fontSize: getResponsiveFontSize(16, 17, 18),
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[800],
  },
  controlSectionValue: {
    fontSize: getResponsiveFontSize(14, 15, 16),
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
  },
  fontSizeSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveValue(Spacing.md, Spacing.lg, Spacing.xl),
  },
  fontSizeTrack: {
    flex: 1,
    height: getResponsiveValue(8, 10, 12),
    backgroundColor: Colors.neutral[200],
    borderRadius: getResponsiveValue(4, 5, 6),
  },
  fontSizeButton: {
    width: getResponsiveValue(32, 36, 40),
    height: getResponsiveValue(32, 36, 40),
    borderRadius: getResponsiveValue(16, 18, 20),
    backgroundColor: Colors.glass.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeProgress: {
    height: '100%',
    backgroundColor: Colors.primary[500],
    borderRadius: getResponsiveValue(4, 5, 6),
  },

  // Audio Controls
  audioControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getResponsiveValue(Spacing.md, Spacing.lg, Spacing.xl),
  },
  rateDisplay: {
    fontSize: getResponsiveFontSize(16, 17, 18),
    fontWeight: Typography.weights.medium,
    color: Colors.neutral[600],
  },
});