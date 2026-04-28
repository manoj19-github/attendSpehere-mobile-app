import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Shadows, BorderRadius, Spacing } from '../constants/colors';

import { getCurrentPosition } from '../utils/location.utils';
  // ✅ ADDED IMPORT

import AttendanceTimeline from '../components/AttendanceTimeline';
import OfficeMapBanner from '../components/OfficeMapBanner';
import OfflineBanner from '../components/OfflineBanner';
import StatusIndicator from '../components/StatusIndicator';
import WorkingHoursTimer from '../components/WorkingHoursTimer';
import apiClient from '../service/client';
import { useAttendanceStore } from '../store/useAttendanceStore';
import { useAuthStore } from '../store/useAuthStore';
import { useLocationStore } from '../store/useLocationStore';
import { useOfflineStore } from '../store/useOfflineStore';
import { backgroundLocationService } from '../service/backgroundLocationService';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const user = useAuthStore((state) => state.user);
  
  // ✅ FIXED: Use correct store properties
  const { status, firstCheckinDone, isTracking } = useLocationStore();
  
  const { todayAttendance, setTodayAttendance } = useAttendanceStore();
  const isOnline = useOfflineStore((state) => state.isOnline);

  useEffect(() => {
    loadDashboardData();
    startBackgroundService();
  }, []);

  const startBackgroundService = async () => {
    try {
      // Only start if not already running
      if (!backgroundLocationService.isServiceRunning()) {
        await backgroundLocationService.start();
      }
    } catch (error) {
      console.error('Failed to start background service:', error);
    }
  };

  const loadDashboardData = async () => {
    try {
      const response = await apiClient.get('/attendance/today');
      if (response.data?.data) {
        setTodayAttendance(response.data.data);
        
        // ✅ Update firstCheckinDone based on today's data
        const hasCheckin = response.data.data.events?.some(
          (e: any) => e.event_type === 'checkin'
        );
        if (hasCheckin) {
          useLocationStore.getState().setFirstCheckinDone(true);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleManualCheckin = async () => {
    try {
      setLoading(true);
      const position = await getCurrentPosition();
      const response = await apiClient.post('/location/checkin', {
        lat: position.latitude,
        lng: position.longitude,
      });
      
      if (response.data?.success) {
        Alert.alert('Success', 'Check-in successful!');
        useLocationStore.getState().setFirstCheckinDone(true);  // ✅ MARK AS DONE
        await loadDashboardData();
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIXED: Correct condition for showing checkin button
  const showCheckinButton = !firstCheckinDone && status === 'in_office_area';

  if (loading && !todayAttendance) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <OfflineBanner />
      
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {user?.fullName?.split(' ')[0] || 'User'} 👋
            </Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Status Indicator */}
        <StatusIndicator />

        {/* Manual Checkin Button */}
        {showCheckinButton && (
          <TouchableOpacity style={styles.checkinBtn} onPress={handleManualCheckin}>
            <Text style={styles.checkinBtnText}>✋ Tap to Check In</Text>
            <Text style={styles.checkinSubtext}>First check-in of the day required</Text>
          </TouchableOpacity>
        )}

        {/* Office Map Banner */}
        <OfficeMapBanner distance={0} />

        {/* Working Hours Timer */}
        <WorkingHoursTimer />

        {/* Attendance Timeline */}
        <AttendanceTimeline events={todayAttendance?.events || []} />

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('AttendanceHistory')}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>History</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('FullMap')}
          >
            <Text style={styles.actionIcon}>🗺️</Text>
            <Text style={styles.actionText}>Full Map</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,  // ✅ Use Colors.background instead of gray50
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,  // ✅ Updated
  },
  date: {
    fontSize: 14,
    color: Colors.textMuted,  // ✅ Updated
    marginTop: 4,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,  // ✅ Updated
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
  },
  settingsIcon: {
    fontSize: 20,
  },
  checkinBtn: {
    backgroundColor: Colors.primary,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  checkinBtnText: {
    color: Colors.textInverse,  // ✅ Updated
    fontSize: 18,
    fontWeight: '800',
  },
  checkinSubtext: {
    color: Colors.primaryLighter,  // ✅ Updated
    fontSize: 12,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.surface,  // ✅ Updated
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,  // ✅ Updated
  },
});