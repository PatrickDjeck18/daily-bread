import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { DailyActivity } from '@/lib/supabase';
import { useAuth } from './useAuth';

export function useDailyActivity() {
  const { user } = useAuth();
  const [todayActivity, setTodayActivity] = useState<DailyActivity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchTodayActivity();
    } else {
      setTodayActivity(null);
      setLoading(false);
    }
  }, [user]);

  const fetchTodayActivity = async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('daily_activities')
        .select('*')
        .eq('user_id', user.id)
        .eq('activity_date', today)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
        console.error('Error fetching daily activity:', error);
        return;
      }

      if (data) {
        setTodayActivity(data);
      } else {
        // Create today's activity if it doesn't exist
        const { data: newActivity, error: createError } = await supabase
          .from('daily_activities')
          .insert({
            user_id: user.id,
            activity_date: today,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating daily activity:', createError);
          return;
        }

        setTodayActivity(newActivity);
      }
    } catch (error) {
      console.error('Error fetching daily activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTodayActivity = async (updates: Partial<DailyActivity>) => {
    if (!user || !todayActivity) return { error: 'No activity found' };

    try {
      // Calculate activities completed based on updates
      const updatedActivity = { ...todayActivity, ...updates };
      const activitiesCompleted = [
        updatedActivity.bible_reading_minutes >= 15,
        updatedActivity.prayer_minutes >= 10,
        updatedActivity.devotional_completed,
        updatedActivity.mood_rating !== null,
      ].filter(Boolean).length;

      const finalUpdates = {
        ...updates,
        activities_completed: activitiesCompleted,
        goal_percentage: Math.round((activitiesCompleted / 4) * 100),
      };

      const { data, error } = await supabase
        .from('daily_activities')
        .update(finalUpdates)
        .eq('id', todayActivity.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating daily activity:', error);
        return { error };
      }

      setTodayActivity(data);
      return { data, error: null };
    } catch (error) {
      console.error('Error updating daily activity:', error);
      return { error };
    }
  };

  const calculateGoalPercentage = () => {
    if (!todayActivity) return 0;
    
    const goals = {
      bible_reading: todayActivity.bible_reading_minutes >= 15 ? 1 : 0,
      prayer: todayActivity.prayer_minutes >= 10 ? 1 : 0,
      devotional: todayActivity.devotional_completed ? 1 : 0,
      mood: todayActivity.mood_rating ? 1 : 0,
    };

    const completed = Object.values(goals).reduce((sum, goal) => sum + goal, 0);
    return Math.round((completed / 4) * 100);
  };

  return {
    todayActivity,
    loading,
    updateTodayActivity,
    calculateGoalPercentage,
    refetch: fetchTodayActivity,
  };
}