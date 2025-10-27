import React from 'react';
import { View, Text, StyleSheet, Switch, Pressable, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

export default function Settings({ navigation }: any) {
  const [push, setPush] = React.useState(true);
  const [email, setEmail] = React.useState(false);

  return (
    <AppShell title="Settings" onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })} onProfile={() => navigation.navigate('Profile')} onNotifications={() => navigation.navigate('Notifications')}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Push Notifications</Text>
            <Switch value={push} onValueChange={setPush} trackColor={{ false: '#E5E7EB', true: '#F97316' }} />
          </View>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Email Updates</Text>
            <Switch value={email} onValueChange={setEmail} trackColor={{ false: '#E5E7EB', true: '#F97316' }} />
          </View>
          <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Notifications')}><Text style={styles.linkRowTitle}>Notification preferences</Text><Text style={styles.chev}>›</Text></Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account</Text>
          <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Addresses')}><Text style={styles.linkRowTitle}>Manage addresses</Text><Text style={styles.chev}>›</Text></Pressable>
          <Pressable style={styles.linkRow}><Text style={styles.linkRowTitle}>Change password</Text><Text style={styles.chev}>›</Text></Pressable>
          <Pressable style={[styles.linkRow, { marginTop: 6 }]} onPress={() => navigation.navigate('Payments')}><Text style={styles.linkRowTitle}>Payment methods</Text><Text style={styles.chev}>›</Text></Pressable>
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, shadowColor: '#000000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  cardTitle: { fontWeight: '800', fontSize: 16, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  rowTitle: { fontWeight: '600' },
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F9FAFB', paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12, marginTop: 8 },
  linkRowTitle: { fontWeight: '600', color: '#111827' },
  chev: { fontSize: 20, color: '#6B7280' },
});


