import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import AppShell from '../../components/AppShell';

type OrderItem = { id: number; name: string; quantity: number; unit_price_cents: number };
type Order = { id: number; vendor_id: number; status: string; total_cents: number; created_at: string; items: OrderItem[] };

export default function OrderDetail({ route, navigation }: any) {
  const { token } = useAuth();
  const { orderId } = route.params as { orderId: number };
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [driverRating, setDriverRating] = useState('');
  const [driverComment, setDriverComment] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    try {
      setError(null);
      if (!token) return;
      const res = await apiRequest(`/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
      setOrder(res as Order);
    } catch (e: any) {
      setError(e?.message || 'Failed to load order');
      setOrder(null);
    }
  }

  useEffect(() => { load(); }, [token, orderId]);

  async function submitRating() {
    if (!token) return;
    const r = parseInt(rating, 10);
    if (!r || r < 1 || r > 5) return setMessage('Rating must be 1-5');
    await apiRequest(`/orders/${orderId}/rate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rating: r, comment })
    });
    setMessage('Thanks for your feedback!');
  }

  async function submitDriverRating() {
    if (!token) return;
    const r = parseInt(driverRating, 10);
    if (!r || r < 1 || r > 5) return setMessage('Driver rating must be 1-5');
    await apiRequest(`/orders/${orderId}/rate-driver`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rating: r, comment: driverComment })
    });
    setMessage('Thanks for rating your driver!');
  }

  return (
    <AppShell title={`Order #${orderId}`} showFooter onBackPress={() => navigation.goBack()} showBack onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}>
      <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        {!order && !error && (
          <Text style={styles.centerText}>Loading…</Text>
        )}
        {error && (
          <View style={styles.centerWrap}><Text style={[styles.centerText, { color: '#ef4444' }]}>{error}</Text><TouchableOpacity onPress={load} style={styles.retryBtn}><Text style={styles.retryText}>Retry</Text></TouchableOpacity></View>
        )}
        {order && (
          <View style={{ flex: 1, padding: 16 }}>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2, marginBottom: 12 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', marginBottom: 4, color: '#111827' }}>Order #{order.id}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <View style={{ backgroundColor: '#ffedd5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, marginRight: 8 }}>
                  <Text style={{ color: '#F97316', fontWeight: '700' }}>{order.status}</Text>
                </View>
                <Text style={{ color: '#6B7280' }}>{new Date(order.created_at).toLocaleString()}</Text>
              </View>
              <Text style={{ color: '#111827', fontWeight: '700' }}>Total: ${ (order.total_cents / 100).toFixed(2) }</Text>
            </View>

            <View style={styles.timeline}>
              <Text style={styles.timelineItem}>• Placed: {new Date(order.created_at).toLocaleString()}</Text>
              <Text style={styles.timelineItem}>• {order.status}</Text>
            </View>

            <FlatList
              data={order.items}
              keyExtractor={(i) => String(i.id)}
              renderItem={({ item }) => (
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
                  <Text style={{ fontWeight: '700', color: '#111827' }}>{item.name} ×{item.quantity}</Text>
                  <Text style={{ color: '#6B7280', marginTop: 2 }}>${ ((item.quantity * item.unit_price_cents) / 100).toFixed(2) }</Text>
                </View>
              )}
            />

            <View style={{ marginTop: 16, backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
              <Text style={{ fontWeight: '700', color: '#111827' }}>Rate this order</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                {([1,2,3,4,5] as const).map(n => (
                  <TouchableOpacity key={n} onPress={() => setRating(String(n))} style={{ padding: 6 }}>
                    <Text style={{ fontSize: 24 }}>{parseInt(rating,10) >= n ? '★' : '☆'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput placeholder="Comment (optional)" value={comment} onChangeText={setComment} style={{ borderWidth: 1, borderColor: '#D1D5DB', padding: 12, borderRadius: 12, marginBottom: 8, backgroundColor: '#fff' }} />
              <TouchableOpacity onPress={submitRating} style={{ paddingVertical: 12, paddingHorizontal: 16, backgroundColor: '#F97316', borderRadius: 12, alignItems: 'center', alignSelf: 'flex-start' }}>
                <Text style={{ color: 'white', fontWeight: '700' }}>Submit</Text>
              </TouchableOpacity>
              {!!message && <Text style={{ marginTop: 8 }}>{message}</Text>}
            </View>

            <View style={{ marginTop: 16, backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }}>
              <Text style={{ fontWeight: '700', color: '#111827' }}>Rate your driver</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                {([1,2,3,4,5] as const).map(n => (
                  <TouchableOpacity key={n} onPress={() => setDriverRating(String(n))} style={{ padding: 6 }}>
                    <Text style={{ fontSize: 24 }}>{parseInt(driverRating,10) >= n ? '★' : '☆'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput placeholder="Comment (optional)" value={driverComment} onChangeText={setDriverComment} style={{ borderWidth: 1, borderColor: '#D1D5DB', padding: 12, borderRadius: 12, marginBottom: 8, backgroundColor: '#fff' }} />
              <TouchableOpacity onPress={submitDriverRating} style={{ paddingVertical: 12, paddingHorizontal: 16, backgroundColor: '#10B981', borderRadius: 12, alignItems: 'center', alignSelf: 'flex-start' }}>
                <Text style={{ color: 'white', fontWeight: '700' }}>Submit Driver Rating</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  centerWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  centerText: { textAlign: 'center', padding: 24, color: '#6b7280' },
  retryBtn: { marginTop: 8, backgroundColor: '#0ea5e9', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: 'white', fontWeight: '700' },
  timeline: { paddingVertical: 12 },
  timelineItem: { color: '#374151' },
});


