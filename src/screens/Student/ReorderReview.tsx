import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import AppShell from '../../components/AppShell';

type ReviewItem = { id: number; name: string; quantity: number; unitPriceCents: number; available: boolean };

export default function ReorderReview({ route, navigation }: any) {
  const { token } = useAuth();
  const { orderId } = route.params as { orderId: number };
  const [vendorId, setVendorId] = useState<number | null>(null);
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const od = await apiRequest(`/orders/${orderId}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const vid = (od as any).vendor_id as number;
        setVendorId(vid);
        const menu = await apiRequest(`/vendors/${vid}/menu`);
        const map = new Map<number, any>((menu as any[]).map((m: any) => [m.id, m]));
        const list = (od as any).items.map((i: any) => ({
          id: i.menu_item_id,
          name: i.name,
          quantity: i.quantity,
          unitPriceCents: map.get(i.menu_item_id)?.price_cents ?? i.unit_price_cents,
          available: map.get(i.menu_item_id)?.is_available === 1,
        })) as ReviewItem[];
        setItems(list);
        setError(null);
      } catch (e: any) {
        setError(e?.message || 'Failed to load re-order');
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId, token]);

  const available = items.filter(i => i.available);
  const excluded = items.filter(i => !i.available);
  const total = available.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0);

  async function placeOrder() {
    if (!token || !vendorId) return;
    try {
      const body = { vendorId, items: available.map(i => ({ menuItemId: i.id, quantity: i.quantity, unitPriceCents: i.unitPriceCents })) };
      const res = await apiRequest('/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      navigation.replace('OrderDetail', { orderId: (res as any).orderId });
    } catch (e) {}
  }

  return (
    <AppShell title="Re-order review" showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={{ flex: 1 }}>
        {loading ? (
          <Text style={{ textAlign: 'center', padding: 24, color: '#6b7280' }}>Loading…</Text>
        ) : error ? (
          <Text style={{ textAlign: 'center', padding: 24, color: '#ef4444' }}>{error}</Text>
        ) : (
          <View style={{ flex: 1, padding: 16 }}>
            <Text style={styles.sectionTitle}>Items to reorder</Text>
            <FlatList data={available} keyExtractor={(i) => String(i.id)} renderItem={({ item }) => (
              <View style={styles.row}><Text style={{ flex: 1 }}>{item.name} x{item.quantity}</Text><Text>${((item.quantity * item.unitPriceCents)/100).toFixed(2)}</Text></View>
            )} ListEmptyComponent={<Text style={styles.empty}>No available items.</Text>} />
            {excluded.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Unavailable (excluded)</Text>
                <FlatList data={excluded} keyExtractor={(i) => `x${i.id}`} renderItem={({ item }) => (
                  <View style={styles.row}><Text style={{ flex: 1, color: '#6b7280' }}>{item.name} x{item.quantity}</Text><Text style={{ color: '#6b7280' }}>Unavailable</Text></View>
                )} />
              </>
            )}
            <View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>${(total/100).toFixed(2)}</Text></View>
            <TouchableOpacity disabled={available.length === 0} onPress={placeOrder} style={[styles.cta, available.length === 0 && { backgroundColor: '#9ca3af' }]}>
              <Text style={styles.ctaText}>Place order</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e5e7eb' },
  empty: { textAlign: 'center', padding: 12, color: '#6b7280' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, marginTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#e5e7eb' },
  totalLabel: { fontWeight: '700' },
  totalValue: { fontWeight: '700' },
  cta: { marginTop: 12, backgroundColor: '#10b981', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  ctaText: { color: 'white', fontWeight: '700' },
});


