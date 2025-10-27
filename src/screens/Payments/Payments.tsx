import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import AppShell from '../../components/AppShell';

const METHODS = ['Card', 'Wallet', 'Paystack', 'Flutterwave'];

export default function Payments({ navigation }: any) {
  const [method, setMethod] = useState<string>('Card');
  return (
    <AppShell title="Payment Methods" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={styles.container}>
        {METHODS.map(m => (
          <Pressable key={m} onPress={() => setMethod(m)} style={[styles.row, method === m && styles.rowActive]}>
            <Text style={[styles.label, method === m && styles.labelActive]}>{m}</Text>
          </Pressable>
        ))}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white', padding: 16 },
  row: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 10 },
  rowActive: { borderColor: '#0ea5e9', backgroundColor: '#f0f9ff' },
  label: { fontWeight: '700' },
  labelActive: { color: '#0ea5e9' },
});
