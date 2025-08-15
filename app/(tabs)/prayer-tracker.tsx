import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  TextInput,
} from 'react-native';
import { Plus, Trash2, Heart, CircleCheck as CheckCircle, Clock } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

const { width: screenWidth } = Dimensions.get('window');

interface Prayer {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: string;
  status: 'active' | 'answered' | 'paused';
  created_at: string;
  answered_at?: string;
}

const categories = [
  { id: 'personal', label: 'Personal', icon: '🙏', color: '#8B5CF6' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦', color: '#EF4444' },
  { id: 'health', label: 'Health', icon: '🏥', color: '#10B981' },
  { id: 'work', label: 'Work', icon: '💼', color: '#F59E0B' },
  { id: 'financial', label: 'Financial', icon: '💰', color: '#06B6D4' },
  { id: 'spiritual', label: 'Spiritual', icon: '✝️', color: '#8B5CF6' },
];

const priorities = [
  { id: 'low', label: 'Low', color: '#6B7280' },
  { id: 'medium', label: 'Medium', color: '#F59E0B' },
  { id: 'high', label: 'High', color: '#EF4444' },
  { id: 'urgent', label: 'Urgent', color: '#DC2626' },
];

export default function PrayerTrackerScreen() {
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formCategory, setFormCategory] = useState('personal');
  const [formPriority, setFormPriority] = useState('medium');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => ({
    total: prayers.length,
    active: prayers.filter(p => p.status === 'active').length,
    answered: prayers.filter(p => p.status === 'answered').length,
    paused: prayers.filter(p => p.status === 'paused').length,
  }), [prayers]);

  useEffect(() => {
    fetchPrayers();
  }, []);

  const fetchPrayers = async () => {
    try {
      console.log('Attempting to fetch prayers...');
      const { data, error } = await supabase
        .from('prayers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching prayers:', error);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        throw error;
      }
      
      console.log('Prayers fetched successfully:', data);
      setPrayers(data || []);
    } catch (error: any) {
      console.error('Error fetching prayers:', error);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
    }
  };

  const addPrayer = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a prayer title');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting to add prayer with data:', {
        title: title.trim(),
        description: description.trim() || null,
        category: formCategory,
        priority: formPriority,
        status: 'active',
      });

      const { data, error } = await supabase
        .from('prayers')
        .insert([
          {
            title: title.trim(),
            description: description.trim() || null,
            category: formCategory,
            priority: formPriority,
            status: 'active',
          }
        ])
        .select();

      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }

      console.log('Prayer added successfully:', data);

      Alert.alert('Success', 'Prayer added successfully!');
      setTitle('');
      setDescription('');
      setFormCategory('personal');
      setFormPriority('medium');
      setShowAddForm(false);
      fetchPrayers();
    } catch (error: any) {
      console.error('Error adding prayer:', error);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
      Alert.alert('Error', `Failed to add prayer: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const updatePrayerStatus = async (id: string, status: 'active' | 'answered' | 'paused') => {
    try {
      const updateData: any = { status };
      if (status === 'answered') {
        updateData.answered_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('prayers')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      fetchPrayers();
    } catch (error: any) {
      console.error('Error updating prayer:', error);
      Alert.alert('Error', 'Failed to update prayer status');
    }
  };

  const deletePrayer = async (id: string) => {
    try {
      const { error } = await supabase
        .from('prayers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchPrayers();
    } catch (error: any) {
      console.error('Error deleting prayer:', error);
      Alert.alert('Error', 'Failed to delete prayer');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'answered': return <CheckCircle size={20} color="#10B981" />;
      case 'paused': return <Clock size={20} color="#F59E0B" />;
      default: return <Heart size={20} color="#EF4444" />;
    }
  };

  const getCategoryColor = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId)?.color || '#6B7280';
  };

  const getPriorityColor = (priorityId: string) => {
    return priorities.find(pri => pri.id === priorityId)?.color || '#6B7280';
  };

  const filteredPrayers = useMemo(() => {
    let filtered = prayers;

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(p => p.status === selectedStatus);
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (selectedPriority !== 'all') {
      filtered = filtered.filter(p => p.priority === selectedPriority);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [prayers, selectedStatus, selectedCategory, selectedPriority, searchQuery]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Prayer Tracker</Text>
            <Text style={styles.headerSubtitle}>Track your prayer requests</Text>
          </View>
          <TouchableOpacity
            style={styles.headerAddButton}
            onPress={() => setShowAddForm(true)}
          >
            <Text style={styles.headerAddButtonText}>+ Add Prayer</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Scrollable Content */}
      <ScrollView 
        style={styles.mainScrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
        bounces={true}
      >
        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search prayers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {[
              { value: 'all', label: 'All', count: prayers.length },
              { value: 'active', label: 'Active', count: prayers.filter(p => p.status === 'active').length },
              { value: 'answered', label: 'Answered', count: prayers.filter(p => p.status === 'answered').length },
              { value: 'paused', label: 'Paused', count: prayers.filter(p => p.status === 'paused').length },
            ].map((filter) => (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterOption,
                  selectedStatus === filter.value && styles.selectedFilter
                ]}
                onPress={() => setSelectedStatus(filter.value as any)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedStatus === filter.value && styles.selectedFilterText
                ]}>
                  {filter.label} ({filter.count})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Add Prayer Form */}
        {showAddForm && (
          <View style={styles.addFormContainer}>
            <View style={styles.formGradient}>
              <Text style={styles.formTitle}>Add New Prayer</Text>
              
              <TextInput
                style={styles.input}
                placeholder="Prayer title"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#9CA3AF"
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description (optional)"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                placeholderTextColor="#9CA3AF"
              />
              
              <Text style={styles.sectionLabel}>Category</Text>
              <View style={styles.categoryGrid}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      formCategory === category.id && styles.categoryButtonSelected
                    ]}
                    onPress={() => setFormCategory(category.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text style={[
                      styles.categoryLabel,
                      formCategory === category.id && styles.categoryLabelSelected
                    ]}>
                      {category.label}
                    </Text>
                    {formCategory === category.id && (
                      <View style={styles.selectedIndicator}>
                        <Text style={styles.selectedIndicatorText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
              
              <Text style={styles.sectionLabel}>Priority</Text>
              <View style={styles.priorityGrid}>
                {priorities.map((priority) => (
                  <TouchableOpacity
                    key={priority.id}
                    style={[
                      styles.priorityButton,
                      formPriority === priority.id && styles.priorityButtonSelected,
                      { borderColor: priority.color }
                    ]}
                    onPress={() => setFormPriority(priority.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.priorityLabel, { color: priority.color }]}>
                      {priority.label}
                    </Text>
                    {formPriority === priority.id && (
                      <View style={styles.selectedIndicator}>
                        <Text style={styles.selectedIndicatorText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.formButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddForm(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.addButton, !title.trim() && styles.addButtonDisabled]}
                  onPress={addPrayer}
                  disabled={!title.trim() || loading}
                >
                  <View style={styles.addButtonGradient}>
                    <Plus size={20} color="white" style={{ marginRight: 8 }} />
                    <Text style={styles.addButtonText}>
                      {loading ? 'Adding...' : 'Add Prayer'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Prayers List */}
        <View style={styles.prayersSection}>
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>
              {selectedStatus === 'all' ? 'All Prayers' : `${selectedStatus.charAt(0).toUpperCase() + selectedStatus.slice(1)} Prayers`}
            </Text>
            <Text style={styles.prayerCount}>
              {filteredPrayers.length} of {prayers.length} prayer{filteredPrayers.length !== 1 ? 's' : ''}
            </Text>
          </View>
          
          {filteredPrayers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                {searchQuery.trim() ? 'No prayers found' : 'No prayers yet'}
              </Text>
              <Text style={styles.emptyStateSubtext}>
                {searchQuery.trim() ? 'Try adjusting your search or filters' : 'Start by adding your first prayer'}
              </Text>
              {!searchQuery.trim() && (
                <TouchableOpacity
                  style={styles.emptyButton}
                  onPress={() => setShowAddForm(true)}
                >
                  <Text style={styles.emptyButtonText}>Add Prayer</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.prayersList}>
              {filteredPrayers.map((prayer) => (
                <View key={prayer.id} style={styles.prayerCard}>
                  <View style={styles.prayerGradient}>
                    <View style={styles.prayerHeader}>
                      <View style={styles.prayerInfo}>
                        <View style={styles.prayerTitleRow}>
                          {getStatusIcon(prayer.status)}
                          <Text style={styles.prayerTitle}>{prayer.title}</Text>
                        </View>
                        <View style={styles.prayerMeta}>
                          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(prayer.category) }]}>
                            <Text style={styles.categoryBadgeText}>
                              {categories.find(cat => cat.id === prayer.category)?.label}
                            </Text>
                          </View>
                          <View style={[styles.priorityBadge, { borderColor: getPriorityColor(prayer.priority) }]}>
                            <Text style={[styles.priorityBadgeText, { color: getPriorityColor(prayer.priority) }]}>
                              {priorities.find(pri => pri.id === prayer.priority)?.label}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.prayerActions}>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => updatePrayerStatus(prayer.id, prayer.status === 'active' ? 'paused' : 'active')}
                        >
                          {prayer.status === 'active' ? <Clock size={16} color="#F59E0B" /> : <Heart size={16} color="#EF4444" />}
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => updatePrayerStatus(prayer.id, 'answered')}
                        >
                          <CheckCircle size={16} color="#10B981" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => deletePrayer(prayer.id)}
                        >
                          <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    {prayer.description && (
                      <Text style={styles.prayerDescription} numberOfLines={2}>
                        {prayer.description}
                      </Text>
                    )}
                    
                    <View style={styles.prayerFooter}>
                      <Text style={styles.prayerDate}>
                        {new Date(prayer.created_at).toLocaleDateString()}
                      </Text>
                      {prayer.answered_at && (
                        <Text style={styles.answeredDate}>
                          Answered: {new Date(prayer.answered_at).toLocaleDateString()}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
        
        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',

  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  headerAddButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerAddButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  mainScrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
    justifyContent: 'center',
  },
  statCard: {
    width: (screenWidth - 72) / 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 80,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  filtersContainer: {
    marginTop: 24,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  filtersSection: {
    marginBottom: 24,
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterOption: {
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectedFilter: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  selectedFilterText: {
    color: 'white',
    fontWeight: '600',
  },
  addFormContainer: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  formScrollView: {
    flex: 1,
  },
  formGradient: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  categoryButton: {
    flex: 1,
    minWidth: (screenWidth - 120) / 3,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryButtonSelected: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  categoryLabelSelected: {
    color: 'white',
    fontWeight: '600',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'white',
  },
  selectedIndicatorText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  priorityGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  priorityButtonSelected: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  priorityLabelSelected: {
    fontWeight: '600',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  addButton: {
    flex: 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonGradient: {
    backgroundColor: '#3B82F6',
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  prayersSection: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  prayerCount: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  prayersList: {
    gap: 12,
  },
  prayerCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  prayerGradient: {
    backgroundColor: 'white',
    padding: 20,
  },
  prayerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  prayerInfo: {
    flex: 1,
  },
  prayerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  prayerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  prayerMeta: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  prayerDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#F9FAFB',
  },
  priorityBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  prayerDate: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  answeredDate: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 4,
  },
  prayerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  prayerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  bottomSpacing: {
    height: 100,
  },
});
