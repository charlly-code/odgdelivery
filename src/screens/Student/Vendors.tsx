import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, RefreshControl, TextInput, ScrollView } from 'react-native';
import { apiRequest } from '../../api/client';
import AppShell from '../../components/AppShell';

type Vendor = { id: number; name: string; description?: string; image_url?: string; is_open: 0 | 1; category?: string; avg_rating?: number | null; ratings_count?: number };
const CATEGORY_ALL = 'All';

export default function Vendors({ navigation }: any) {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(CATEGORY_ALL);

  const fetchVendors = async () => {
    try {
      const data = await apiRequest('/vendors');
      setVendors(data);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setVendors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVendors(); }, []);

  const onRefresh = async () => { setRefreshing(true); await fetchVendors(); setRefreshing(false); };

  const categories = useMemo(() => {
    const cats = Array.from(new Set(vendors.map(v => v.category).filter(Boolean))) as string[];
    return [CATEGORY_ALL, ...cats];
  }, [vendors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter(v => {
      const passCat = category === CATEGORY_ALL || (v.category || '').toLowerCase() === category.toLowerCase();
      const passQuery = !q || v.name.toLowerCase().includes(q) || (v.description || '').toLowerCase().includes(q);
      return passCat && passQuery;
    });
  }, [vendors, query, category]);

  const renderVendor = ({ item }: { item: Vendor }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('VendorDetail', { vendorId: item.id, vendorName: item.name })} 
      style={styles.vendorCard}
    >
      <View style={styles.vendorImageContainer}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.vendorImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>🍽️</Text>
          </View>
        )}
        <View style={[styles.statusBadge, { backgroundColor: item.is_open ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.statusText}>{item.is_open ? 'Open' : 'Closed'}</Text>
        </View>
      </View>
      
      <View style={styles.vendorInfo}>
        <Text style={styles.vendorName}>{item.name}</Text>
        <View style={styles.badgesRow}>
          <View style={[styles.badge, styles.badgeGold]}>
            <Text style={styles.badgeGoldText}>{item.avg_rating ? `⭐ ${item.avg_rating?.toFixed?.(1)} (${item.ratings_count ?? 0})` : '✨ New'}</Text>
          </View>
          <View style={styles.badgeChip}><Text style={styles.badgeChipText}>⏱️ 25–35 min</Text></View>
          <View style={styles.badgeChip}><Text style={styles.badgeChipText}>🚚 ₦300</Text></View>
        </View>
        <Text style={styles.vendorDescription} numberOfLines={2}>
          {item.description || 'Delicious food awaits you!'}
        </Text>
        <View style={styles.vendorFooter}>
          <Text style={styles.viewMenuText}>View Menu →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <AppShell title="Vendors" showFooter onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined} showBack={navigation.canGoBack()} onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Vendors' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('Profile')}>
        <View style={styles.loadingContainer}><Text style={styles.loadingText}>Loading vendors...</Text></View>
      </AppShell>
    );
  }

  return (
    <AppShell title="Vendors" showFooter onAvatarPress={() => navigation.navigate('Profile')} onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined} showBack={navigation.canGoBack()} onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Vendors' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('Profile')}>
      <View style={styles.container}>
        <View style={styles.headerBox}>
          <Text style={styles.title}>Restaurants & Vendors</Text>
          <Text style={styles.subtitle}>Choose from our partner restaurants</Text>
          <View style={styles.searchRow}>
            <TextInput value={query} onChangeText={setQuery} placeholder="Search vendors or meals" placeholderTextColor="#9CA3AF" style={styles.searchInput} returnKeyType="search" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {categories.map(cat => (
              <TouchableOpacity key={cat} onPress={() => setCategory(cat)} style={[styles.chip, category === cat && styles.chipActive]}>
                <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <FlatList data={filtered} keyExtractor={(v) => String(v.id)} renderItem={renderVendor} contentContainerStyle={styles.listContainer} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} showsVerticalScrollIndicator={false} ListEmptyComponent={<Text style={styles.emptyText}>No vendors found.</Text>} />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBox: { 
    backgroundColor: '#FFFFFF', 
    paddingHorizontal: 24, 
    paddingVertical: 24, 
    borderBottomWidth: 1, 
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#1F2937', marginBottom: 6, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#6B7280', fontWeight: '500' },
  searchRow: { marginTop: 20 },
  searchInput: { 
    backgroundColor: '#F1F5F9', 
    borderRadius: 16, 
    paddingHorizontal: 20, 
    paddingVertical: 16, 
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '500',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  chipsRow: { gap: 12, paddingVertical: 16 },
  chip: { 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 24, 
    backgroundColor: '#F1F5F9', 
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: { 
    backgroundColor: '#F97316',
    borderColor: '#EA580C',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  chipText: { color: '#64748B', fontWeight: '700', fontSize: 14 },
  chipTextActive: { color: 'white', fontWeight: '800' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  loadingText: { fontSize: 18, color: '#6B7280', fontWeight: '600' },
  listContainer: { padding: 20 },
  vendorCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    marginBottom: 20, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 12, 
    elevation: 6, 
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  vendorImageContainer: { position: 'relative', height: 180 },
  vendorImage: { width: '100%', height: '100%' },
  placeholderImage: { 
    width: '100%', 
    height: '100%', 
    backgroundColor: '#F1F5F9', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  placeholderText: { fontSize: 56, opacity: 0.6 },
  statusBadge: { 
    position: 'absolute', 
    top: 16, 
    right: 16, 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  vendorInfo: { padding: 20 },
  vendorName: { fontSize: 22, fontWeight: '800', color: '#1F2937', marginBottom: 8, letterSpacing: -0.3 },
  badgesRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  badgeGold: { backgroundColor: '#FEF3C7' },
  badgeGoldText: { color: '#92400E', fontWeight: '700' },
  badgeChip: { backgroundColor: '#F3F4F6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  badgeChipText: { color: '#374151', fontWeight: '700' },
  vendorDescription: { fontSize: 15, color: '#6B7280', lineHeight: 22, marginBottom: 16, fontWeight: '500' },
  vendorFooter: { flexDirection: 'row', justifyContent: 'flex-end' },
  viewMenuText: { fontSize: 16, color: '#F97316', fontWeight: '700' },
  emptyText: { textAlign: 'center', color: '#6b7280', padding: 32, fontSize: 16, fontWeight: '500' },
});


