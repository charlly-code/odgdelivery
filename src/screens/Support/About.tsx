import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';

export default function About({ navigation }: any) {
  return (
    <AppShell
      title="About odgdelivery"
      onBackPress={() => navigation.goBack()}
      showBack
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image
            style={styles.heroImg}
            source={{ uri: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1600&auto=format&fit=crop' }}
          />
          <View style={styles.heroOverlay} />
          <Text style={styles.heroTitle}>Fast. Fresh. Delivered.</Text>
          <Text style={styles.heroSub}>odgdelivery connects you with nearby kitchens and riders you can trust.</Text>
        </View>

        <View style={styles.cards}>
          <View style={styles.card}>
            <Text style={styles.cardIcon}>🚀</Text>
            <Text style={styles.cardTitle}>1M+ Deliveries</Text>
            <Text style={styles.cardSub}>Everyday convenience powered by reliable logistics.</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardIcon}>🛡️</Text>
            <Text style={styles.cardTitle}>Secure Payments</Text>
            <Text style={styles.cardSub}>Industry‑grade encryption and dispute protection.</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardIcon}>🌍</Text>
            <Text style={styles.cardTitle}>Diverse Kitchens</Text>
            <Text style={styles.cardSub}>From local favorites to global flavors around you.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.sectionBody}>
            We make great food and essentials accessible within minutes. odgdelivery partners with vetted vendors and an on‑time
            rider network to bring you a delightful delivery experience.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <Text style={styles.sectionBody}>support@odgdelivery.app</Text>
          <Text style={styles.sectionBody}>+234 800 000 0000</Text>
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 24,
    gap: 16,
  },
  hero: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  heroImg: { height: 180, borderRadius: 16 },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.35)'
  },
  heroTitle: {
    position: 'absolute',
    left: 16,
    bottom: 44,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800'
  },
  heroSub: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    color: '#FFFFFF',
    opacity: 0.95
  },
  cards: { flexDirection: 'row', gap: 12 },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardIcon: { fontSize: 20, marginBottom: 8 },
  cardTitle: { fontWeight: '700', fontSize: 16 },
  cardSub: { color: '#6B7280', marginTop: 4 },
  section: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, gap: 8, shadowColor: '#000000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  sectionTitle: { fontWeight: '700', fontSize: 16 },
  sectionBody: { color: '#374151' },
});


