import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

export default function PrivacyPolicy({ navigation }: any) {
  return (
    <AppShell title="Privacy Policy" onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })} onProfile={() => navigation.navigate('Profile')} onNotifications={() => navigation.navigate('Notifications')}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>We respect your privacy</Text>
        <Text style={styles.p}>This notice explains what data we collect, why we collect it, and how we use it.</Text>
        <Text style={styles.h2}>What we collect</Text>
        <Text style={styles.p}>Name, contact info, order details, device data, and location (for delivery tracking).</Text>
        <Text style={styles.h2}>How we use it</Text>
        <Text style={styles.p}>To provide services, improve recommendations, prevent fraud, and comply with the law.</Text>
        <Text style={styles.h2}>Your choices</Text>
        <Text style={styles.p}>Manage notifications and permissions in Settings. You may request data export or deletion by contacting support@odgdelivery.app.</Text>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 24 },
  h1: { fontSize: 20, fontWeight: '800' },
  h2: { fontSize: 16, fontWeight: '700', marginTop: 8 },
  p: { color: '#374151' },
});


