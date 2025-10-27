import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiRequest } from '../../api/client';
import { useCart } from '../../context/CartContext';
import AppShell from '../../components/AppShell';

type MenuItem = { id: number; name: string; description?: string; price_cents: number; is_available: 0 | 1 };

type VendorProfile = { id: number; name: string; description?: string; image_url?: string; is_open: 0 | 1; avg_rating?: number | null; ratings_count?: number };

export default function VendorDetail({ route, navigation }: any) {
  const { vendorId, vendorName } = route.params as { vendorId: number; vendorName: string };
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addItem, items: cartItems, totalCents } = useCart() as any;
  const [profile, setProfile] = useState<VendorProfile | null>(null);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      setError(null);
      const [profileData, data] = await Promise.all([
        apiRequest(`/vendors/${vendorId}/profile`),
        apiRequest(`/vendors/${vendorId}/menu`)
      ]);
      setProfile(profileData as any);
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load menu');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMenu(); }, [vendorId]);
  useFocusEffect(useCallback(() => { fetchMenu(); }, [vendorId]));

  const quantityById = useMemo(() => {
    const map: Record<number, number> = {};
    for (const it of cartItems) map[it.menuItemId] = it.quantity;
    return map;
  }, [cartItems]);

  const inc = (m: MenuItem) => addItem(vendorId, { menuItemId: m.id, name: m.name, unitPriceCents: m.price_cents }, 1);

  const renderItem = ({ item }: { item: MenuItem }) => {
    const qty = quantityById[item.id] || 0;
    return (
      <View style={styles.card}>
        <Text style={styles.itemName}>{item.name}</Text>
        {item.description ? <Text style={styles.itemDesc}>{item.description}</Text> : null}
        <View style={styles.rowBetween}>
          <Text style={styles.price}>${(item.price_cents / 100).toFixed(2)}</Text>
          {item.is_available ? (
            <TouchableOpacity onPress={() => inc(item)} style={styles.addBtn}>
              <Text style={styles.addText}>{qty > 0 ? 'Add more' : 'Add to cart'}</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.unavailable}>Unavailable</Text>
          )}
        </View>
      </View>
    );
  };

  const Empty = () => (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyIcon}>🍽️</Text>
      <Text style={styles.emptyTitle}>No menu items</Text>
      <Text style={styles.emptySub}>This vendor has no items yet. Try refreshing.</Text>
      <TouchableOpacity onPress={fetchMenu} style={styles.refreshBtn}><Text style={styles.refreshText}>Refresh</Text></TouchableOpacity>
    </View>
  );

  return (
    <AppShell title={vendorName} showFooter onAvatarPress={() => navigation.navigate('Profile')} onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={styles.container}>
        {profile && (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            <Text style={{ color: '#6b7280' }}>{profile.avg_rating ? `★ ${profile.avg_rating} (${profile.ratings_count})` : 'No ratings yet'}</Text>
          </View>
        )}
        {error ? (
          <View style={styles.errorWrap}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchMenu} style={styles.refreshBtn}><Text style={styles.refreshText}>Try again</Text></TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(i) => String(i.id)}
            contentContainerStyle={[styles.list, items.length === 0 && { flex: 1 }]}
            renderItem={renderItem}
            ListEmptyComponent={!loading ? <Empty /> : <Text style={styles.loading}>Loading menu…</Text>}
          />
        )}

        {cartItems.length > 0 && (
          <TouchableOpacity style={styles.stickyCart} onPress={() => navigation.navigate('Checkout', { vendorId })}>
            <Text style={styles.stickyCartText}>View Cart • {cartItems.length} items • ${(totalCents() / 100).toFixed(2)}</Text>
          </TouchableOpacity>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  ratingHeader: {
    padding: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F59E0B',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#92400E',
  },
  list: { padding: 20, paddingBottom: 100 },
  card: { 
    padding: 20, 
    borderWidth: 1, 
    borderColor: '#E5E7EB', 
    borderRadius: 16, 
    marginBottom: 16, 
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  itemName: { fontWeight: '800', fontSize: 18, color: '#1F2937', letterSpacing: -0.2 },
  itemDesc: { color: '#6b7280', marginTop: 6, fontSize: 15, lineHeight: 20, fontWeight: '500' },
  rowBetween: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontWeight: '800', fontSize: 18, color: '#059669' },
  addBtn: { 
    backgroundColor: '#3B82F6', 
    borderRadius: 12, 
    paddingVertical: 14, 
    paddingHorizontal: 20,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addText: { color: 'white', fontWeight: '700', fontSize: 15 },
  unavailable: { color: '#EF4444', fontWeight: '600', fontSize: 15 },
  stickyCart: { 
    position: 'absolute', 
    left: 20, 
    right: 20, 
    bottom: 20, 
    backgroundColor: '#10B981', 
    borderRadius: 16, 
    paddingVertical: 18, 
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  stickyCartText: { color: 'white', fontWeight: '800', fontSize: 16 },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', flex: 1, padding: 32 },
  emptyIcon: { fontSize: 64, opacity: 0.6 },
  emptyTitle: { fontWeight: '800', fontSize: 22, marginTop: 16, color: '#1F2937' },
  emptySub: { color: '#6b7280', marginTop: 8, fontSize: 16, textAlign: 'center', lineHeight: 22 },
  refreshBtn: { 
    marginTop: 20, 
    backgroundColor: '#3B82F6', 
    paddingVertical: 14, 
    paddingHorizontal: 24, 
    borderRadius: 12,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  refreshText: { color: 'white', fontWeight: '700', fontSize: 16 },
  loading: { textAlign: 'center', padding: 32, color: '#6b7280', fontSize: 16, fontWeight: '500' },
  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorText: { color: '#EF4444', fontWeight: '700', fontSize: 18, textAlign: 'center' },
});


