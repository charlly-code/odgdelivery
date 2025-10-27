import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppShell from '../../components/AppShell';

export default function FAQ({ navigation }: any) {
  return (
    <AppShell title="Help & FAQ" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={styles.container}>
        <Text style={styles.q}>How do I place an order?</Text>
        <Text style={styles.a}>Browse vendors, add to cart, and checkout.</Text>
        <Text style={styles.q}>How do I track my delivery?</Text>
        <Text style={styles.a}>Visit My Orders and select the active order.</Text>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white', padding: 16 },
  q: { fontWeight: '700', marginTop: 12 },
  a: { color: '#6b7280' },
});
