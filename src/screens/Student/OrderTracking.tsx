import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import { getSocket } from '../../realtime/socket';
import AppShell from '../../components/AppShell';

type Order = { id: number; vendor_id: number; status: string; total_cents: number; created_at: string; rider_id?: number };
type StatusHistory = { status: string; created_at: string }[];
type DriverLocation = { latitude: number; longitude: number; created_at: string };

export default function OrderTracking({ navigation }: any) {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusHistory, setStatusHistory] = useState<StatusHistory>([]);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);

  async function load() {
    if (!token) return;
    const res = await apiRequest('/orders', { headers: { Authorization: `Bearer ${token}` } });
    setOrders(res as Order[]);
  }

  async function loadOrderTracking(orderId: number) {
    if (!token) return;
    try {
      const res = await apiRequest(`/orders/${orderId}/tracking`, { headers: { Authorization: `Bearer ${token}` } });
      setSelectedOrder(res.order);
      setStatusHistory(res.statusHistory || []);
      setDriverLocation(res.driverLocation);
    } catch (e) {
      console.warn('Failed to load tracking data:', e);
    }
  }

  useEffect(() => { 
    load(); 
    
    const socket = getSocket();
    socket.on('order-status-changed', (data: { orderId: number; status: string }) => {
      setOrders(prev => prev.map(o => o.id === data.orderId ? { ...o, status: data.status } : o));
      if (selectedOrder?.id === data.orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: data.status } : null);
      }
    });
    
    socket.on('driver-location-updated', (data: { orderId: number; latitude: number; longitude: number; timestamp: string }) => {
      if (selectedOrder?.id === data.orderId) {
        setDriverLocation({
          latitude: data.latitude,
          longitude: data.longitude,
          created_at: data.timestamp
        });
      }
    });

    return () => {
      socket.off('order-status-changed');
      socket.off('driver-location-updated');
    };
  }, [token, selectedOrder?.id]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '#f59e0b';
      case 'confirmed': return '#3b82f6';
      case 'preparing': return '#8b5cf6';
      case 'ready': return '#10b981';
      case 'picked up': return '#06b6d4';
      case 'delivered': return '#059669';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '⏳';
      case 'confirmed': return '✅';
      case 'preparing': return '👨‍🍳';
      case 'ready': return '🍽️';
      case 'picked up': return '🏍️';
      case 'delivered': return '🎉';
      case 'cancelled': return '❌';
      default: return '📋';
    }
  };

  return (
    <AppShell 
      title="Order Tracking" 
      showFooter 
      onBackPress={() => navigation.goBack()} 
      showBack 
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })} 
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })} 
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })} 
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Track Your Orders</Text>
        
        <ScrollView style={styles.ordersList}>
          {orders.map((order) => (
            <TouchableOpacity 
              key={order.id} 
              onPress={() => loadOrderTracking(order.id)} 
              style={[styles.orderCard, selectedOrder?.id === order.id && styles.selectedOrder]}
            >
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>Order #{order.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                  <Text style={styles.statusText}>{getStatusIcon(order.status)} {order.status}</Text>
                </View>
              </View>
              <Text style={styles.orderTotal}>${(order.total_cents / 100).toFixed(2)}</Text>
              <Text style={styles.orderTime}>{new Date(order.created_at).toLocaleString()}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {selectedOrder && (
          <View style={styles.trackingDetails}>
            <Text style={styles.detailsTitle}>Tracking Details</Text>
            
            {driverLocation && (
              <View style={styles.locationCard}>
                <Text style={styles.locationTitle}>📍 Driver Location</Text>
                <Text style={styles.locationText}>
                  Lat: {driverLocation.latitude.toFixed(6)}, Lng: {driverLocation.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationTime}>
                  Updated: {new Date(driverLocation.created_at).toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.statusTimeline}>
              <Text style={styles.timelineTitle}>Status Timeline</Text>
              {statusHistory.map((status, index) => (
                <View key={index} style={styles.timelineItem}>
                  <View style={[styles.timelineDot, { backgroundColor: getStatusColor(status.status) }]} />
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineStatus}>{getStatusIcon(status.status)} {status.status}</Text>
                    <Text style={styles.timelineTime}>{new Date(status.created_at).toLocaleString()}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16, paddingHorizontal: 16, color: '#1f2937' },
  ordersList: { flex: 1, paddingHorizontal: 16 },
  orderCard: { 
    backgroundColor: 'white', 
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    elevation: 3 
  },
  selectedOrder: { borderWidth: 2, borderColor: '#3b82f6' },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderId: { fontSize: 18, fontWeight: '700', color: '#1f2937' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: 'white', fontWeight: '600', fontSize: 12 },
  orderTotal: { fontSize: 16, fontWeight: '600', color: '#059669', marginBottom: 4 },
  orderTime: { fontSize: 14, color: '#6b7280' },
  trackingDetails: { 
    backgroundColor: 'white', 
    margin: 16, 
    borderRadius: 12, 
    padding: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    elevation: 3 
  },
  detailsTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: '#1f2937' },
  locationCard: { backgroundColor: '#f0f9ff', padding: 12, borderRadius: 8, marginBottom: 16 },
  locationTitle: { fontSize: 16, fontWeight: '600', color: '#1e40af', marginBottom: 4 },
  locationText: { fontSize: 14, color: '#1e40af', marginBottom: 2 },
  locationTime: { fontSize: 12, color: '#6b7280' },
  statusTimeline: { marginTop: 8 },
  timelineTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#1f2937' },
  timelineItem: { flexDirection: 'row', marginBottom: 12 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12, marginTop: 4 },
  timelineContent: { flex: 1 },
  timelineStatus: { fontSize: 14, fontWeight: '600', color: '#1f2937', marginBottom: 2 },
  timelineTime: { fontSize: 12, color: '#6b7280' },
});


