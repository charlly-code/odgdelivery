import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

export default function TermsOfUse({ navigation }: any) {
  return (
    <AppShell title="Terms of Use" onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })} onProfile={() => navigation.navigate('Profile')} onNotifications={() => navigation.navigate('Notifications')}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>Welcome to odgdelivery</Text>
        <Text style={styles.p}>These Terms of Use (the “Terms”) govern your access to and use of the odgdelivery app and services. By creating an account or using the app, you agree to these Terms.</Text>
        <Text style={styles.h2}>1. Your Account</Text>
        <Text style={styles.p}>You’re responsible for your account and all activity under it. Keep your credentials secure and notify us of unauthorized use.</Text>
        <Text style={styles.h2}>2. Orders and Payments</Text>
        <Text style={styles.p}>All prices are shown before delivery fees and taxes. Payment is processed securely, and charges may be placed when an order is accepted.</Text>
        <Text style={styles.h2}>3. Cancellations and Refunds</Text>
        <Text style={styles.p}>You may cancel until the vendor starts preparing. Refunds are subject to vendor approval and our policies.</Text>
        <Text style={styles.h2}>4. Acceptable Use</Text>
        <Text style={styles.p}>Do not misuse the service, attempt to disrupt operations, or engage in fraud or harassment.</Text>
        <Text style={styles.h2}>5. Changes</Text>
        <Text style={styles.p}>We may update these Terms. Continued use means you accept the revised terms.</Text>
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


