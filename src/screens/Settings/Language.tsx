import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import AppShell from '../../components/AppShell';
import { useLanguage } from '../../context/LanguageContext';

const LANGS = [
  { code: 'en' as const, label: 'English', region: 'US' },
  { code: 'fr' as const, label: 'Français', region: 'FR' },
  { code: 'es' as const, label: 'Español', region: 'ES' },
  { code: 'ar' as const, label: 'العربية', region: 'EG' },
];

export default function Language({ navigation }: any) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <AppShell title={t('language')} onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })} onProfile={() => navigation.navigate('Profile')} onNotifications={() => navigation.navigate('Notifications')}>
      <ScrollView contentContainerStyle={styles.container}>
        {LANGS.map(l => (
          <Pressable key={l.code} onPress={() => setLanguage(l.code)} style={styles.row}>
            <View style={styles.badge}><Text style={styles.badgeText}>{l.code.toUpperCase()}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{l.label}</Text>
              <Text style={styles.sub}>{t('region')}: {l.region}</Text>
            </View>
            <Text style={[styles.check, language === l.code && styles.checkActive]}>{language === l.code ? '●' : '○'}</Text>
          </Pressable>
        ))}
        <View style={styles.note}>
          <Text style={styles.noteTitle}>{t('coming_soon')}</Text>
          <Text style={styles.noteBody}>{t('lang_note')}</Text>
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, gap: 12, shadowColor: '#000000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
  badgeText: { fontWeight: '700', color: '#111827' },
  title: { fontWeight: '700' },
  sub: { color: '#6B7280', fontSize: 12 },
  check: { fontSize: 18, color: '#9CA3AF' },
  checkActive: { color: '#F97316' },
  note: { backgroundColor: '#FFF7ED', padding: 16, borderRadius: 12, marginTop: 12 },
  noteTitle: { fontWeight: '700', color: '#C2410C' },
  noteBody: { color: '#9A3412' },
});


