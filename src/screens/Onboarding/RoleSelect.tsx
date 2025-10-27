import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function RoleSelect({ navigation }: any) {
  const { selectRole } = useAuth();
  const insets = useSafeAreaInsets();
  
  const handleRoleSelect = async (role: 'student' | 'rider') => {
    try {
      // If user is authenticated, use the selectRole function
      if (selectRole) {
        await selectRole(role);
      } else {
        // If user is not authenticated, navigate to login with role preference
        // Store the selected role in navigation params for later use
        navigation.navigate('Login', { preferredRole: role });
      }
    } catch (error) {
      console.log('Role selection error:', error);
      // Fallback navigation to login
      navigation.navigate('Login');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.headerTitle}>Welcome to odgdelivery</Text>
        <Text style={styles.headerSubtitle}>Choose how you'd like to get started</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.roleContainer}>
          <TouchableOpacity 
            onPress={() => handleRoleSelect('student')} 
            style={({ pressed }) => [
              styles.roleButton,
              styles.studentButton,
              pressed && styles.roleButtonPressed
            ]}
            activeOpacity={0.8}
          >
            <View style={[styles.roleIconContainer, styles.studentIconContainer]}>
              <Text style={styles.roleIcon}>🍽️</Text>
            </View>
            <Text style={styles.roleTitle}>I'm a Student</Text>
            <Text style={styles.roleDescription}>
              Order delicious meals from your favorite vendors and get them delivered right to your door
            </Text>
            <View style={styles.roleFeatures}>
              <Text style={styles.featureText}>✓ Browse restaurants & menus</Text>
              <Text style={styles.featureText}>✓ Track your orders in real-time</Text>
              <Text style={styles.featureText}>✓ Secure payment options</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => handleRoleSelect('rider')} 
            style={({ pressed }) => [
              styles.roleButton,
              styles.riderButton,
              pressed && styles.roleButtonPressed
            ]}
            activeOpacity={0.8}
          >
            <View style={[styles.roleIconContainer, styles.riderIconContainer]}>
              <Text style={styles.roleIcon}>🚚</Text>
            </View>
            <Text style={styles.roleTitle}>I'm a Rider</Text>
            <Text style={styles.roleDescription}>
              Join our delivery team and earn money by delivering orders to students
            </Text>
            <View style={styles.roleFeatures}>
              <Text style={styles.featureText}>✓ Flexible working hours</Text>
              <Text style={styles.featureText}>✓ Earn per delivery</Text>
              <Text style={styles.featureText}>✓ Real-time order tracking</Text>
            </View>
          </TouchableOpacity>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            You can change your role later in settings
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F97316',
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 18,
    color: '#FED7AA',
    textAlign: 'center',
    lineHeight: 24,
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  roleContainer: {
    gap: 20,
    marginBottom: 32,
  },
  roleButton: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  studentButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  riderButton: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  roleButtonPressed: {
    transform: [{ scale: 0.98 }],
    shadowOpacity: 0.2,
    elevation: 8,
  },
  roleIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    alignSelf: 'center',
  },
  studentIconContainer: {
    backgroundColor: '#FEF3C7',
  },
  riderIconContainer: {
    backgroundColor: '#DBEAFE',
  },
  roleIcon: {
    fontSize: 40,
  },
  roleTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  roleDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  roleFeatures: {
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});


