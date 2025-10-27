import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import AppShell from '../../components/AppShell';

interface Order {
  id: number;
  vendor_id: number;
  vendor_name?: string;
  status: string;
  total_cents: number;
  created_at: string;
}

export default function MyOrders({ navigation }: any) {
  const { token } = useAuth();
  const [tab, setTab] = useState<'Active' | 'Past'>('Active');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const fetchOrders = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const data = await apiRequest('/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(data as Order[]);
    } catch (e) {
      console.error('Failed to fetch orders:', e);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const data = useMemo(() => {
    const activeStatuses = ['pending', 'confirmed', 'preparing', 'picked_up'];
    if (tab === 'Active') {
      return orders.filter(o => activeStatuses.includes(o.status));
    }
    return orders.filter(o => !activeStatuses.includes(o.status));
  }, [orders, tab]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  };

  const formatStatus = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'pending': 'Pending',
      'confirmed': 'Confirmed',
      'preparing': 'Preparing',
      'picked_up': 'On the way',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap: { [key: string]: string } = {
      'pending': '#dbeafe',
      'confirmed': '#dbeafe',
      'preparing': '#dbeafe',
      'picked_up': '#dbeafe',
      'delivered': '#dcfce7',
      'cancelled': '#fee2e2'
    };
    return colorMap[status] || '#f3f4f6';
  };

  const getStatusTextColor = (status: string) => {
    const colorMap: { [key: string]: string } = {
      'pending': '#1e40af',
      'confirmed': '#1e40af',
      'preparing': '#1e40af',
      'picked_up': '#1e40af',
      'delivered': '#166534',
      'cancelled': '#991b1b'
    };
    return colorMap[status] || '#6b7280';
  };

  async function reOrder(orderId: number) {
    try {
      if (!token) return;
      // Fetch order items then recreate order with same items
      const od = await apiRequest(`/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
      const vendorId = (od as any).vendor_id as number;
      // Fetch current menu to check availability
      const menu = await apiRequest(`/vendors/${vendorId}/menu`);
      const byId = new Map<number, any>((menu as any[]).map((m: any) => [m.id, m]));
      const sourceItems = (od as any).items as Array<{ menu_item_id: number; quantity: number; unit_price_cents: number }>;
      const filtered = sourceItems
        .map(i => ({ menuItemId: i.menu_item_id, quantity: i.quantity, unitPriceCents: byId.get(i.menu_item_id)?.price_cents ?? i.unit_price_cents, available: byId.get(i.menu_item_id)?.is_available === 1 }))
        .filter(i => i.available)
        .map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity, unitPriceCents: i.unitPriceCents }));
      if (filtered.length === 0) return;
      const body = { vendorId, items: filtered };
      const res = await apiRequest('/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      navigation.navigate('OrderDetail', { orderId: (res as any).orderId });
    } catch (e) { console.warn(e); }
  }

  return (
    <AppShell
      title="My Orders"
      showFooter={false}
      onAvatarPress={() => navigation.navigate('Profile')}
      onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      showBack={navigation.canGoBack()}
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
    >
      <View style={styles.container}>
        <View style={styles.tabs}>
          {(['Active', 'Past'] as const).map(t => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#F97316" />
            <Text style={{ marginTop: 12, color: '#6b7280' }}>Loading orders...</Text>
          </View>
        ) : error ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ color: '#ef4444', marginBottom: 12 }}>{error}</Text>
            <Pressable onPress={fetchOrders} style={{ backgroundColor: '#F97316', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 }}>
              <Text style={{ color: 'white', fontWeight: '700' }}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={i => String(i.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable style={styles.row} onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vendor}>{item.vendor_name || `Vendor #${item.vendor_id}`}</Text>
                  <Text style={styles.time}>{formatTime(item.created_at)}</Text>
                </View>
                <Text style={styles.amount}>₦{(item.total_cents / 100).toFixed(2)}</Text>
                <View style={[styles.chip, { backgroundColor: getStatusColor(item.status) }]}>
                  <Text style={[styles.chipText, { color: getStatusTextColor(item.status) }]}>
                    {formatStatus(item.status)}
                  </Text>
                </View>
                {item.status === 'delivered' && (
                  <TouchableOpacity 
                    onPress={() => reOrder(item.id)} 
                    style={{ marginLeft: 8, backgroundColor: '#10b981', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
                  >
                    <Text style={{ color: 'white', fontWeight: '700' }}>Re-order</Text>
                  </TouchableOpacity>
                )}
              </Pressable>
            )}
            ListEmptyComponent={<Text style={styles.empty}>No {tab === 'Active' ? 'active' : 'past'} orders yet.</Text>}
            refreshing={loading}
            onRefresh={fetchOrders}
          />
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  tabs: { 
    flexDirection: 'row', 
    padding: 20, 
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: { 
    flex: 1, 
    paddingVertical: 16, 
    borderRadius: 16, 
    backgroundColor: '#F1F5F9', 
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tabActive: { 
    backgroundColor: '#3B82F6',
    borderColor: '#2563EB',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabText: { fontWeight: '700', color: '#64748B', fontSize: 16 },
  tabTextActive: { color: 'white', fontWeight: '800' },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    paddingVertical: 20, 
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth, 
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  vendor: { fontWeight: '800', fontSize: 18, color: '#1F2937' },
  time: { color: '#6b7280', marginTop: 4, fontSize: 14, fontWeight: '500' },
  amount: { fontWeight: '800', fontSize: 18, color: '#059669' },
  chip: { 
    marginLeft: 'auto', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chipText: { color: '#1e40af', fontWeight: '700', fontSize: 12 },
  empty: { textAlign: 'center', padding: 40, color: '#6b7280', fontSize: 16, fontWeight: '500' },
  reorderButton: {
    marginLeft: 12,
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  reorderButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
});


