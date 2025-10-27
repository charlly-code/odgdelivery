import React, { useState, useEffect } from 'react';
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';

export default function RiderHome({ navigation }: any) {
  const { isVerified, token, user } = useAuth();
  const [online, setOnline] = useState(false);
  const [stats, setStats] = useState({
    totalDeliveries: 0,
    todayDeliveries: 0,
    totalEarnings: 0,
  });

  useEffect(() => {
    if (isVerified && token) {
      fetchStats();
    }
  }, [isVerified, token]);

  const fetchStats = async () => {
    try {
      const data = await apiRequest('/rider/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const toggleOnline = async (value: boolean) => {
    try {
      if (token) {
        await apiRequest('/rider/online', { 
          method: 'POST', 
          headers: { Authorization: `Bearer ${token}` }, 
          body: JSON.stringify({ online: value }) 
        });
        setOnline(value);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update online status');
    }
  };

  // For now, allow riders to proceed without verification
  // if (!isVerified) {
  //   return (
  //     <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
  //       <View style={styles.verificationContainer}>
  //         <View style={styles.verificationIcon}>
  //           <Text style={styles.verificationEmoji}>⏳</Text>
  //         </View>
  //         <Text style={styles.verificationTitle}>Account Pending Verification</Text>
  //         <Text style={styles.verificationText}>
  //           Your rider account is currently under review. You will be notified once it's approved and you can start accepting delivery requests.
  //         </Text>
  //         <TouchableOpacity style={styles.verificationButton}>
  //           <Text style={styles.verificationButtonText}>Check Status</Text>
  //         </TouchableOpacity>
  //       </View>
  //     </ScrollView>
  //   );
  // }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View style={styles.profileSection}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face' }} 
            style={styles.avatar}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.nameText}>{user?.name || 'Rider'}</Text>
          </View>
        </View>
        
        <View style={styles.statusContainer}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Status</Text>
            <Text style={[styles.statusText, { color: online ? '#10B981' : '#6B7280' }]}>
              {online ? 'Online' : 'Offline'}
            </Text>
          </View>
          <Switch
            value={online}
            onValueChange={toggleOnline}
            trackColor={{ false: '#E5E7EB', true: '#10B981' }}
            thumbColor={online ? '#FFFFFF' : '#F3F4F6'}
          />
        </View>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Today's Performance</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.todayDeliveries}</Text>
            <Text style={styles.statLabel}>Deliveries Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalDeliveries}</Text>
            <Text style={styles.statLabel}>Total Deliveries</Text>
          </View>
        </View>
        
        <View style={styles.earningsCard}>
          <View style={styles.earningsInfo}>
            <Text style={styles.earningsLabel}>Total Earnings</Text>
            <Text style={styles.earningsAmount}>${(stats.totalEarnings / 100).toFixed(2)}</Text>
          </View>
          <Text style={styles.earningsEmoji}>💰</Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <Text style={styles.actionsTitle}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('RiderOrders')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.actionEmoji}>📋</Text>
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>View Orders</Text>
            <Text style={styles.actionDescription}>Check available delivery requests</Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('RiderEarnings')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.actionEmoji}>📊</Text>
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Earnings Report</Text>
            <Text style={styles.actionDescription}>View detailed earnings breakdown</Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('RiderProfile')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.actionEmoji}>⚙️</Text>
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Profile & Settings</Text>
            <Text style={styles.actionDescription}>Manage your rider preferences</Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  contentContainer: {
    paddingBottom: 32,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  nameText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
  },
  verificationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  verificationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  verificationEmoji: {
    fontSize: 40,
  },
  verificationTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  verificationText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  verificationButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  verificationButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  earningsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  earningsInfo: {
    flex: 1,
  },
  earningsLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  earningsAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  earningsEmoji: {
    fontSize: 32,
  },
  actionsContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionEmoji: {
    fontSize: 20,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionArrow: {
    fontSize: 20,
    color: '#9CA3AF',
  },
});


